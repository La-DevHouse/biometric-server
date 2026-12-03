import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { UrlFilters } from "@/components/admin/UrlFilters";
import { prisma } from "@/lib/db";
import { requirePage } from "@/lib/access";
import { Table, Th, Td, Tr } from "@/components/ui/Table";
import { MobileList, MobileRow } from "@/components/ui/MobileRow";
import { Tag } from "@/components/ui/Tag";
import { EmptyState } from "@/components/ui/EmptyState";
import { CompanyTabs } from "@/components/admin/CompanyTabs";
import { ResyncEnrollmentsButton } from "@/components/admin/ResyncEnrollmentsButton";
import { ImportEmployeesButton } from "@/components/admin/ImportEmployeesButton";
import { activeEmploymentWhere, devicesInCompanyScope } from "@/lib/scope";
import { cedulaDigits } from "@/lib/fingerprints";
import { PER_PERSON } from "@/lib/fingerprintQuota";
import { withReturn } from "@/lib/returnTo";
import { AssignScheduleDialog, type SchedulePerson } from "@/components/admin/AssignScheduleDialog";
import { DEFAULT_TZ, dateKeyInTz } from "@/lib/time";

export const dynamic = "force-dynamic";

interface Row {
  employeeId: number;
  name: string;
  nationalId: string;
  position: string | null;
  schedule: string | null;
  site: string | null; // sede del contrato (informativa)
  fingerprints: number; // copias canónicas activas
  onDevices: number; // equipos del alcance donde está vinculada
  complete: number; // de esos, donde tiene todas sus huellas (hasta 10)
}

/**
 * Empresa > Empleados (docs/10 §6): quién tiene contrato vigente con esta empresa
 * y cómo está en los equipos de su alcance (los de sus sedes, y los de su grupo si
 * comparte empleados). El estado de cada equipo lo mantiene el reconciliador.
 */
export default async function EmpresaEmpleadosPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sede?: string; horario?: string }>;
}) {
  const id = Number((await params).id);
  if (!Number.isFinite(id)) notFound();
  const access = await requirePage({ company: id });

  const company = await prisma.client_company.findUnique({
    where: { id },
    select: { id: true, name: true, status: true, sites: { select: { id: true, name: true, status: true }, orderBy: { name: "asc" } } },
  });
  if (!company) notFound();
  // Sede del contrato (informativa): solo se muestra y se filtra si la empresa tiene varias.
  const multiSite = company.sites.filter((s) => s.status === "active").length > 1;
  const sp = await searchParams;
  const sede = sp.sede ?? "";
  const siteFilter = !multiSite || !sede ? {} : sede === "ninguna" ? { site_id: null } : { site_id: Number(sede) };
  // ?horario=sin: los contratos vigentes sin horario (aviso de Inicio). "Asignar horario"
  // abre entonces solo con ellos.
  const withoutSchedule = sp.horario === "sin";
  const scheduleFilter = withoutSchedule ? { schedule_group_id: null } : {};

  const [contracts, scopeDevices] = await Promise.all([
    prisma.employment.findMany({
      where: { company_id: id, ...activeEmploymentWhere(), ...siteFilter, ...scheduleFilter },
      include: {
        employee: { select: { id: true, first_name: true, last_name: true, national_id: true } },
        position: { select: { name: true } },
        schedule_group: { select: { name: true } },
        site: { select: { name: true } },
      },
      orderBy: [{ employee: { last_name: "asc" } }, { employee: { first_name: "asc" } }],
    }),
    devicesInCompanyScope(id),
  ]);

  const employeeIds = [...new Set(contracts.map((c) => c.employee_id))];
  const [fps, links, slots] = await Promise.all([
    prisma.employee_fingerprint.findMany({
      where: { employee_id: { in: employeeIds }, status: "active" },
      orderBy: [{ captured_at: "asc" }, { id: "asc" }],
      select: { id: true, employee_id: true },
    }),
    prisma.employee_device_enrollment.findMany({
      where: { employee_id: { in: employeeIds }, status: "active", dev_id: { in: scopeDevices } },
      select: { employee_id: true, dev_id: true, device_user_id: true },
    }),
    prisma.device_fingerprint_slot.findMany({
      where: { dev_id: { in: scopeDevices }, fingerprint_id: { not: null } },
      select: { dev_id: true, device_user_id: true, fingerprint_id: true },
    }),
  ]);

  // Meta por equipo: hasta 2 huellas por persona (lib/fingerprintQuota), no todas las que tiene.
  const slotsPerUser = new Map<string, number>();
  for (const s of slots) slotsPerUser.set(`${s.dev_id}|${s.device_user_id}`, (slotsPerUser.get(`${s.dev_id}|${s.device_user_id}`) ?? 0) + 1);

  const seen = new Set<number>();
  const rows: Row[] = [];
  for (const c of contracts) {
    if (seen.has(c.employee_id)) continue;
    seen.add(c.employee_id);
    const goal = Math.min(PER_PERSON, fps.filter((f) => f.employee_id === c.employee_id).length);
    const myLinks = links.filter((l) => l.employee_id === c.employee_id);
    const complete = myLinks.filter((l) => (slotsPerUser.get(`${l.dev_id}|${l.device_user_id}`) ?? 0) >= goal).length;
    const desired = { length: goal };
    rows.push({
      employeeId: c.employee_id,
      name: `${c.employee.last_name}, ${c.employee.first_name}`,
      nationalId: c.employee.national_id,
      position: c.position?.name ?? null,
      schedule: c.schedule_group?.name ?? null,
      site: c.site?.name ?? null,
      fingerprints: fps.filter((f) => f.employee_id === c.employee_id).length,
      onDevices: myLinks.length,
      complete: desired.length === 0 ? 0 : complete,
    });
  }

  // Asignar horario a varios (docs/16): un contrato vigente por persona.
  const schedules = await prisma.schedule_group.findMany({
    where: { company_id: id, status: "active" },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
  const schedulePeople: SchedulePerson[] = [];
  const seenForSchedule = new Set<number>();
  for (const c of contracts) {
    if (seenForSchedule.has(c.employee_id)) continue;
    seenForSchedule.add(c.employee_id);
    schedulePeople.push({
      employmentId: c.id,
      name: `${c.employee.last_name}, ${c.employee.first_name}`,
      nationalId: c.employee.national_id,
      scheduleId: c.schedule_group_id,
      scheduleName: c.schedule_group?.name ?? null,
    });
  }

  const total = scopeDevices.length;
  const status = (r: Row) =>
    r.fingerprints === 0
      ? { label: "Sin huella", variant: "neutral" as const }
      : r.onDevices < total
        ? { label: `Falta en ${total - r.onDevices} equipo(s)`, variant: "neutral" as const }
        : r.complete < total
          ? { label: "Huellas incompletas", variant: "neutral" as const }
          : { label: "Al día", variant: "accent" as const };

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <CompanyTabs
        companyId={company.id}
        companyName={company.name}
        active="empleados"
        actions={
          access.canEdit ? (
          <>
            <ImportEmployeesButton companyId={company.id} />
            {schedulePeople.length > 0 && (
              <AssignScheduleDialog
                companyId={company.id}
                people={schedulePeople}
                schedules={schedules}
                today={dateKeyInTz(new Date(), DEFAULT_TZ)}
              />
            )}
            <ResyncEnrollmentsButton companyId={company.id} />
          </>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 text-sm text-text/75">
          {rows.length} {rows.length === 1 ? "persona" : "personas"} con contrato vigente{withoutSchedule ? " sin horario" : ""} · {total} equipo(s) en su
          alcance{" "}
          <span className="text-text/60">(sedes de la empresa, y de su grupo si comparte empleados)</span>
        </p>
        <Suspense fallback={<div className="h-(--control-h) w-(--control-h)" />}>
          <UrlFilters
            fields={[
              ...(multiSite
                ? [
                    {
                      name: "sede",
                      label: "Sede",
                      type: "select" as const,
                      emptyLabel: "— todas —",
                      options: [
                        ...company.sites.map((s) => ({ value: String(s.id), label: s.status === "active" ? s.name : `${s.name} (inactiva)` })),
                        { value: "ninguna", label: "Sin sede asignada" },
                      ],
                    },
                  ]
                : []),
              {
                name: "horario",
                label: "Horario",
                type: "select" as const,
                emptyLabel: "— todos —",
                options: [{ value: "sin", label: "Sin horario" }],
              },
            ]}
          />
        </Suspense>
      </div>

      {rows.length === 0 ? (
        withoutSchedule ? (
          <EmptyState title="Todos tienen horario" description="Ningún contrato vigente está sin horario con este filtro." />
        ) : (
          <EmptyState
            title="Sin contratos vigentes"
            description="Cuando alguien tenga un contrato con esta empresa, va a aparecer aquí y se enrola solo en los equipos de su alcance."
          />
        )
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <thead>
                <tr>
                  <Th>Persona</Th>
                  <Th>Cédula</Th>
                  {multiSite && <Th>Sede</Th>}
                  <Th>Cargo / Horario</Th>
                  <Th>Huellas</Th>
                  <Th>Equipos</Th>
                  <Th>Estado</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const st = status(r);
                  return (
                    <Tr key={r.employeeId}>
                      <Td>
                        <Link href={withReturn(`/admin/empleados/${r.employeeId}`, `/admin/empresas/${id}/empleados`)} className="text-accent no-underline hover:underline">
                          {r.name}
                        </Link>
                      </Td>
                      <Td className="font-mono text-xs">{r.nationalId}</Td>
                      {multiSite && (
                        <Td className="text-xs">{r.site ?? <span className="text-accent2">Falta elegir</span>}</Td>
                      )}
                      <Td className="text-xs">
                        {r.position ?? "—"}
                        {r.schedule && <span className="text-text/60"> · {r.schedule}</span>}
                      </Td>
                      <Td>{r.fingerprints}</Td>
                      <Td className="text-xs">
                        en {r.onDevices} de {total}
                        {r.fingerprints > 0 && <span className="text-text/60"> · completas en {r.complete}</span>}
                      </Td>
                      <Td>
                        <Tag variant={st.variant}>{st.label}</Tag>
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
          <MobileList>
            {rows.map((r) => {
              const st = status(r);
              return (
                <MobileRow
                  key={r.employeeId}
                  href={withReturn(`/admin/empleados/${r.employeeId}`, `/admin/empresas/${id}/empleados`)}
                  title={r.name}
                  tags={<Tag variant={st.variant}>{st.label}</Tag>}
                  fields={[
                    { label: "Cédula", value: r.nationalId },
                    ...(multiSite ? [{ label: "Sede", value: r.site ?? "Falta elegir" }] : []),
                    { label: "Huellas", value: r.fingerprints },
                    { label: "Equipos", value: `en ${r.onDevices} de ${total}` },
                  ]}
                />
              );
            })}
          </MobileList>
        </>
      )}
      <p className="m-0 text-xs text-text/60">
        El ID de cada persona en los equipos es su cédula sin prefijo (
        {rows[0] ? cedulaDigits(rows[0].nationalId) : "ej. 12345678"}). Los equipos se actualizan solos cada 30 min y ante
        cada cambio de contrato.
      </p>
    </div>
  );
}
