import Link from "next/link";
import { Suspense } from "react";
import { DeviceUserFilters } from "@/components/admin/DeviceUserFilters";
import { requirePage } from "@/lib/access";
import { allAsync, initDb, prisma } from "@/lib/db";
import { Table, Th, Td, Tr } from "@/components/ui/Table";
import { MobileList, MobileRow } from "@/components/ui/MobileRow";
import { Tag } from "@/components/ui/Tag";
import { Icon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/EmptyState";
import { OpButton } from "@/components/admin/OpButton";
import { DeviceTabs } from "@/components/admin/DeviceTabs";
import { RenameUserDialog } from "@/components/admin/RenameUserDialog";
import { ChangePrivilegeDialog } from "@/components/admin/ChangePrivilegeDialog";
import { DeleteUserDialog } from "@/components/admin/DeleteUserDialog";
import { ViewBiometricsDialog } from "@/components/admin/ViewBiometricsDialog";
import { resumeChangeUserIdAction, syncUsersAction, trimFingerprintsAction } from "@/app/admin/actions";
import { deviceCapacity, PER_PERSON, reserveLine } from "@/lib/fingerprintQuota";
import { ChangeUserIdDialog, type ChangeUserIdCandidate } from "@/components/admin/ChangeUserIdDialog";
import { unassignedMarks } from "@/lib/operations/deviceUserAlias";
import { needsResume } from "@/lib/operations/changeUserId";
import { deviceSyncState } from "@/lib/sync/reconcile";
import { PRIVILEGE_SCREEN_LABEL } from "@/lib/operations";
import { cx } from "@/lib/cx";
import { desiredFingerprintIdsMany } from "@/lib/fingerprints";

export const dynamic = "force-dynamic";

interface UserRow {
  user_id: string;
  user_name: string | null;
  user_privilege: string | null;
  bio_count: number;
}

function PrivilegeTag({ privilege }: { privilege: string | null }) {
  if (!privilege) return <span className="text-text/70">—</span>;
  const label = PRIVILEGE_SCREEN_LABEL[privilege] ?? privilege;
  return <Tag variant={privilege === "MANAGER" ? "accent" : "neutral"}>{label}</Tag>;
}

/**
 * Equipo → Usuarios (docs/11 E6): los usuarios del equipo según su última
 * lectura, con su empleado vinculado por cédula, cuántas huellas tiene en el
 * equipo y su estado (como en Empresa → Empleados), las acciones de la vieja "Usuarios de equipo" y lo pendiente que
 * mostraba la vieja "Enrolamiento" (qué falta, qué sobra, qué no se toca).
 */
/** Minúsculas y sin acentos, para buscar "Peña" con "pena". */
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function DeviceUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ devId: string }>;
  searchParams: Promise<{ q?: string; ver?: string; ids?: string }>;
}) {
  await initDb();
  const { devId } = await params;
  const sp = await searchParams;
  const access = await requirePage({ device: devId });

  const [users, slots, state] = await Promise.all([
    allAsync<UserRow>(
      `SELECT u.user_id, u.user_name, u.user_privilege, COUNT(e.id)::int AS bio_count
         FROM users u
         LEFT JOIN enroll_data e ON e.dev_id = u.dev_id AND e.user_id = u.user_id AND e.backup_number BETWEEN 0 AND 9
        WHERE u.dev_id = ?
        GROUP BY u.id
        ORDER BY NULLIF(regexp_replace(u.user_id, '\\D', '', 'g'), '')::bigint NULLS LAST, u.user_id`,
      [devId]
    ),
    prisma.device_fingerprint_slot.findMany({ where: { dev_id: devId }, select: { device_user_id: true, fingerprint_id: true } }),
    deviceSyncState(devId),
  ]);
  const employees = await prisma.employee.findMany({
    where: { id: { in: [...state.employeeByUser.values()] } },
    select: { id: true, first_name: true, last_name: true },
  });
  const empName = new Map(employees.map((e) => [e.id, `${e.last_name}, ${e.first_name}`]));
  // Quién está en el alcance: si se lo borra a mano, el reconciliador lo vuelve a crear.
  const inScope = new Set(state.inScope.map((e) => e.cedula));
  // Huellas y estado como en Empresa → Empleados, pero en ESTE equipo: cuántas
  // tiene acá, y si están todas las que la persona debería tener (sus copias
  // canónicas, hasta 10).
  const desired = await desiredFingerprintIdsMany([...new Set(state.employeeByUser.values())]);
  // Meta: hasta 2 huellas por persona en cada equipo (lib/fingerprintQuota), no todas.
  const fpStatus = (u: UserRow): { label: string; variant: "accent" | "neutral"; title?: string } | null => {
    const eid = state.employeeByUser.get(u.user_id);
    if (!eid) return null; // sin empleado: no se sincroniza
    const want = desired.get(eid)?.ids ?? [];
    if (want.length === 0) {
      return u.bio_count > 0
        ? { label: "Por asignar", variant: "neutral", title: "Tiene huella en el equipo; se asigna a la persona en la próxima sincronización." }
        : { label: "Sin huella", variant: "neutral", title: "La persona no tiene huellas registradas todavía." };
    }
    const goal = Math.min(PER_PERSON, want.length);
    const here = Math.max(u.bio_count, slots.filter((s) => s.device_user_id === u.user_id).length);
    if (here > PER_PERSON) return { label: `${here} huellas (meta: ${PER_PERSON})`, variant: "neutral", title: "Tiene más de las necesarias: “Recortar huellas” le deja 2." };
    return here >= goal
      ? { label: "Al día", variant: "accent" }
      : { label: `Faltan huellas (${here} de ${goal})`, variant: "neutral", title: "La sincronización copia las que faltan, si el equipo tiene espacio." };
  };
  // Capacidad y recorte (solo administradores).
  const capacity = deviceCapacity();
  const deviceRow = await prisma.devices.findUnique({ where: { dev_id: devId }, select: { stat_fp_count: true } });
  const fpTotal = deviceRow?.stat_fp_count ?? null;
  const overGoal = users.filter((u) => u.bio_count > PER_PERSON && (u.user_privilege ?? "USER") === "USER");
  const extra = overGoal.reduce((s, u) => s + u.bio_count - PER_PERSON, 0);
  const statusCell = (u: UserRow) => {
    const st = fpStatus(u);
    if (!st) return <span className="text-text/60">—</span>;
    return (
      <span title={st.title}>
        <Tag variant={st.variant}>{st.label}</Tag>
      </span>
    );
  };
  const p = state.plan;

  // Cambiar ID (solo administradores): para los IDs que no son la cédula de nadie. Se
  // puede elegir a quien esté en el alcance del equipo y todavía no esté con su cédula.
  const unknownRows = access.isAdmin ? users.filter((u) => !state.employeeByUser.has(u.user_id)) : [];
  const present = new Set(users.map((u) => u.user_id));
  const candidates: ChangeUserIdCandidate[] = state.inScope
    .filter((e) => !present.has(e.cedula))
    .map((e) => ({ employeeId: e.employeeId, name: e.name, cedula: e.cedula }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  const marksByUser = new Map(
    await Promise.all(unknownRows.map(async (u) => [u.user_id, await unassignedMarks(devId, u.user_id)] as const))
  );
  // Cambios de ID que se cortaron después de borrar el ID viejo: se reanudan desde su copia.
  const pendingResumes = access.isAdmin
    ? (
        await prisma.operations.findMany({
          where: { dev_id: devId, kind: "CHANGE_USER_ID" },
          orderBy: { id: "desc" },
          select: { user_id: true, stage: true, plan_json: true, label: true },
        })
      ).filter((o, i, all) => all.findIndex((x) => x.user_id === o.user_id) === i && needsResume(o.stage, o.plan_json ? JSON.parse(o.plan_json) : null))
    : [];

  const actions = (u: UserRow) => (
    <>
      {access.canEdit && <RenameUserDialog devId={devId} userId={u.user_id} currentName={u.user_name || ""} />}
      {access.canEdit && <ChangePrivilegeDialog devId={devId} userId={u.user_id} currentPrivilege={u.user_privilege} />}
      <ViewBiometricsDialog devId={devId} userId={u.user_id} />
      {/* Borrar un usuario del equipo borra sus huellas: solo administradores (docs/18). */}
      {access.isAdmin && marksByUser.has(u.user_id) && (
        <ChangeUserIdDialog
          devId={devId}
          userId={u.user_id}
          userName={u.user_name || ""}
          fingerprints={u.bio_count}
          marks={marksByUser.get(u.user_id)!}
          candidates={candidates}
        />
      )}
      {access.canEditFingerprints && (
        <DeleteUserDialog inScope={inScope.has(u.user_id)} devId={devId} userId={u.user_id} userName={u.user_name || ""} />
      )}
    </>
  );
  // Búsqueda y "sin empleado" (Reunión 4, H-21): solo filtran la tabla; los conteos y
  // los pendientes de arriba siguen siendo de todo el equipo.
  const q = norm((sp.q ?? "").trim());
  const ver = sp.ver === "sin-empleado" || sp.ver === "con-empleado" ? sp.ver : null;
  // ?ids=: IDs exactos, para llegar desde un aviso de Inicio a los casos puntuales.
  const onlyIds = sp.ids ? new Set(sp.ids.split(",").map((x) => x.trim()).filter(Boolean)) : null;
  const shown = users.filter((u) => {
    if (onlyIds && !onlyIds.has(u.user_id)) return false;
    const eid = state.employeeByUser.get(u.user_id);
    if (ver === "sin-empleado" && eid) return false;
    if (ver === "con-empleado" && !eid) return false;
    if (!q) return true;
    return [u.user_id, u.user_name ?? "", eid ? (empName.get(eid) ?? "") : ""].some((s) => norm(s).includes(q));
  });
  const filtered = q !== "" || ver !== null || onlyIds !== null;

  const employeeCell = (userId: string) => {
    const eid = state.employeeByUser.get(userId);
    return eid ? (
      <Link href={`/admin/empleados/${eid}`} className="text-accent no-underline hover:underline">
        {empName.get(eid)}
      </Link>
    ) : (
      <Tag variant="neutral">sin empleado</Tag>
    );
  };

  return (
    <div className="flex max-w-[1100px] flex-col gap-5">
      <DeviceTabs devId={devId} active="usuarios" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm text-text/75">
          {users.length} usuario(s) según la última lectura
          {fpTotal != null && (
            <>
              {" · "}
              <span className={fpTotal >= reserveLine(capacity) ? "font-semibold text-accent2" : undefined}>
                {fpTotal} de {capacity} huellas{fpTotal >= capacity ? " (lleno)" : fpTotal >= reserveLine(capacity) ? " (casi lleno)" : ""}
              </span>
            </>
          )}
          . Las altas y bajas las hace el reconciliador por cédula.
        </p>
        {access.isAdmin && overGoal.length > 0 && (
          <OpButton
            action={trimFingerprintsAction}
            hidden={{ dev_id: devId }}
            title="Recortar huellas"
            variant="icon"
            description={
              <>
                {overGoal.length} usuario(s) tienen más de {PER_PERSON} huellas en este equipo. A cada uno le deja{" "}
                {PER_PERSON} (prefiere las enroladas aquí) y libera unas <strong>{extra}</strong>. Los administradores del
                equipo no se tocan. Va de a un usuario: mientras se le recortan, unos segundos, no puede marcar. Conviene
                hacerlo fuera del horario de trabajo. El avance se ve en «Procesando».
              </>
            }
          >
            {Icon.trash}
          </OpButton>
        )}
        {access.canEdit && (
        <OpButton
          action={syncUsersAction}
          hidden={{ dev_id: devId }}
          title="Releer usuarios del equipo"
          description="Vuelve a leer la lista completa de usuarios del equipo (incluidos los que no tienen huella). No cambia nada en el equipo."
          variant="icon"
        >
          {Icon.sync}
        </OpButton>
        )}
      </div>

      {pendingResumes.map((o) => (
        <div key={o.user_id} className="flex flex-wrap items-center justify-between gap-3 border border-accent2 p-3 text-sm">
          <p className="m-0">
            <strong>Cambio de ID sin terminar:</strong> {o.label}. Se cortó después de borrar el ID viejo; su copia quedó
            guardada en el servidor.
          </p>
          <OpButton
            action={resumeChangeUserIdAction}
            hidden={{ dev_id: devId, user_id: o.user_id ?? "" }}
            title="Reanudar"
            description="Termina el cambio desde la copia guardada: crea el usuario y le copia las huellas que falten. El equipo tiene que estar en línea."
          >
            Reanudar
          </OpButton>
        </div>
      ))}

      {state.frozen ? (
        <p className="m-0 text-sm text-text/70">
          Sin sede activa: el equipo está congelado, no se agrega ni se quita a nadie.
        </p>
      ) : (
        p && (
          <div className="grid gap-3 md:grid-cols-2">
            <Bucket title="Faltan en el equipo (se agregan)">{p.add.map((e) => `${e.name} (${e.cedula})`)}</Bucket>
            <Bucket title="Con huellas incompletas (se completan)">
              {p.complete.map((e) => `${e.name} (${e.cedula}) — faltan ${e.missingFingerprints}`)}
            </Bucket>
            <Bucket title="Fuera del alcance (se quitan)" tone="warn">
              {[...p.remove, ...p.held].map((r) => `${empName.get(r.employeeId) ?? r.userId} (${r.userId})`)}
            </Bucket>
            <Bucket title="Admins fuera del alcance (nunca se tocan)">
              {p.protectedUsers.map((u) => {
                const eid = state.employeeByUser.get(u);
                return `${eid ? empName.get(eid) : u} (${u}) — ${state.deviceUsers.get(u) ?? "privilegio desconocido"}`;
              })}
            </Bucket>
            <Bucket
              title="IDs que no son la cédula de ningún empleado (no se tocan)"
              hint="Si es alguien con un ID viejo (no su cédula), un administrador puede pasarlo a su cédula con “Cambiar ID” en la tabla de abajo: conserva sus huellas y le asigna sus marcaciones."
            >
              {p.unknownUsers.map((u) => `${u} — ${users.find((x) => x.user_id === u)?.user_name ?? "?"}`)}
            </Bucket>
          </div>
        )
      )}

      {users.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Suspense fallback={<div className="h-(--control-h) flex-1" />}>
            <DeviceUserFilters />
          </Suspense>
          {filtered && (
            <p className="m-0 text-sm text-text/75">
              Mostrando {shown.length} de {users.length}
              {onlyIds && (
                <>
                  {" "}· los ID {[...onlyIds].join(", ")} ·{" "}
                  <Link href={`/admin/dispositivos/${encodeURIComponent(devId)}/usuarios`} className="text-accent no-underline hover:underline">
                    Ver todos
                  </Link>
                </>
              )}
            </p>
          )}
        </div>
      )}

      {users.length === 0 ? (
        <EmptyState
          title="Sin usuarios leídos"
          description="Todavía no hay lectura de este equipo. Use “Actualizar” arriba o “Releer usuarios”."
        />
      ) : shown.length === 0 ? (
        <EmptyState title="Ningún usuario con esa búsqueda" description="Pruebe con otro nombre o ID, o muestre todos." />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <thead>
                <tr>
                  <Th>ID</Th>
                  <Th>Nombre en equipo</Th>
                  <Th>Privilegio</Th>
                  <Th>Empleado</Th>
                  <Th>Huellas</Th>
                  <Th>Estado</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {shown.map((u) => (
                  <Tr key={u.user_id}>
                    <Td className="font-mono">{u.user_id}</Td>
                    <Td>{u.user_name || <span className="text-text/70">Sin nombre</span>}</Td>
                    <Td>
                      <PrivilegeTag privilege={u.user_privilege} />
                    </Td>
                    <Td>{employeeCell(u.user_id)}</Td>
                    <Td>{u.bio_count}</Td>
                    <Td>{statusCell(u)}</Td>
                    <Td actions>
                      <div className="flex flex-nowrap justify-end gap-[6px]">{actions(u)}</div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </div>
          <MobileList>
            {shown.map((u) => (
              <MobileRow
                key={u.user_id}
                title={u.user_name || "Sin nombre"}
                tags={<PrivilegeTag privilege={u.user_privilege} />}
                fields={[
                  { label: "ID", value: u.user_id },
                  { label: "Empleado", value: employeeCell(u.user_id) },
                  { label: "Huellas", value: u.bio_count },
                  { label: "Estado", value: statusCell(u) },
                ]}
                actions={actions(u)}
              />
            ))}
          </MobileList>
          <p className="m-0 max-w-lg text-xs text-text/70">
            Nombre y privilegio se editan por separado: cada uno usa su propio comando seguro. No existe la edición libre
            de &quot;toda la ficha&quot; porque reconstruye al usuario en el equipo y borra temporalmente sus huellas.
          </p>
        </>
      )}
    </div>
  );
}

/** Un grupo de pendientes; vacío = no se muestra (lo normal es que todo esté al día). */
function Bucket({
  title,
  hint,
  tone,
  children,
}: {
  title: string;
  hint?: string;
  tone?: "warn";
  children: string[];
}) {
  if (children.length === 0) return null;
  return (
    <div className={cx("flex flex-col gap-1 border p-3 text-sm", tone === "warn" ? "border-accent2" : "border-divider")}>
      <p className="m-0 text-xs font-semibold uppercase tracking-wide text-text/70">
        {title} · {children.length}
      </p>
      <ul className="m-0 pl-4">
        {children.slice(0, 50).map((c) => (
          <li key={c}>{c}</li>
        ))}
        {children.length > 50 && <li>… y {children.length - 50} más.</li>}
      </ul>
      {hint && <p className="m-0 text-xs text-text/60">{hint}</p>}
    </div>
  );
}
