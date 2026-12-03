import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAccess } from "@/lib/access";
import { Table, SortTh, Td, Tr, RowLink } from "@/components/ui/Table";
import { Pagination, listHref } from "@/components/ui/Pagination";
import { Icon } from "@/components/ui/icons";
import { ListSearch } from "@/components/admin/ListSearch";
import { MobileSortSelect } from "@/components/admin/MobileSortSelect";
import {
  PAGE_SIZES,
  paginate,
  parseEmployeeListParams,
  sortEmployees,
  type EmployeeSortKey,
} from "@/lib/employeeList";
import { MobileList, MobileRow } from "@/components/ui/MobileRow";
import { Tag } from "@/components/ui/Tag";
import { EmptyState } from "@/components/ui/EmptyState";
import { EmployeeFormDialog } from "@/components/admin/EmployeeFormDialog";
import { EmployeeFiltersDialog } from "@/components/admin/EmployeeFiltersDialog";
import { EMPLOYEE_STATUS_LABEL, EMPLOYEE_STATUS_TAG, isEmployeeStatus } from "@/lib/employeeStatus";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  grupo?: string;
  empresa?: string;
  estado?: string;
  estatus?: string;
  orden?: string;
  dir?: string;
  pagina?: string;
  por?: string;
}>;

export default async function EmpleadosPage({ searchParams }: { searchParams: SearchParams }) {
  const access = await requireAccess();
  const sp = await searchParams;
  // Cuenta limitada (docs/18): solo personas con contrato (vigente o no) en sus empresas,
  // y de cada una solo esos contratos.
  const ids = access.companyIds;
  const inScope = ids === null ? {} : { company_id: { in: ids } };
  const q = (sp.q ?? "").trim();
  const grupoId = sp.grupo ? Number(sp.grupo) : null;
  const empresaId = sp.empresa ? Number(sp.empresa) : null;
  const estado = sp.estado === "pool" ? "pool" : sp.estado === "activo" ? "activo" : null;
  const estatus = isEmployeeStatus(sp.estatus) ? sp.estatus : null;

  const where: Prisma.employeeWhereInput = {};
  const and: Prisma.employeeWhereInput[] = [];
  if (q) {
    and.push({
      OR: [
        { first_name: { contains: q, mode: "insensitive" } },
        { last_name: { contains: q, mode: "insensitive" } },
        { national_id: { contains: q.toUpperCase() } },
      ],
    });
  }
  if (ids !== null) and.push({ employments: { some: inScope } });
  if (estado === "pool") and.push({ employments: { none: { status: "active", ...inScope } } });
  if (estado === "activo") and.push({ employments: { some: { status: "active", ...inScope } } });
  // Grupo: contrato activo en cualquier empresa del grupo (docs/09 §3.12).
  // Sin filtro por sede: el contrato no la tiene (docs/10 R4, conflicto O7).
  if (grupoId)
    and.push({ employments: { some: { status: "active", company: { group_id: grupoId } } } });
  if (empresaId)
    and.push({ employments: { some: { status: "active", company_id: empresaId } } });
  if (estatus) and.push({ status: estatus });
  if (and.length) where.AND = and;

  const list = parseEmployeeListParams(sp);
  const needCompanies = list.sort === "empresa" || list.sort === "contrato";
  const activeEmployments = { where: { status: "active" as const, ...inScope } };
  // Solo lo necesario para ordenar, de todas las personas filtradas
  // (lib/employeeList.ts explica por qué el orden no va en SQL).
  const sortSelect: Prisma.employeeSelect = {
    id: true,
    first_name: true,
    last_name: true,
    national_id: true,
    status: true,
  };
  if (needCompanies)
    sortSelect.employments = { ...activeEmployments, select: { company: { select: { name: true } } } };
  if (list.sort === "huella") sortSelect._count = { select: { fingerprints: true } };

  const [candidates, companies, groups] = await Promise.all([
    // El select se arma según la columna de orden; Prisma no puede inferir su forma.
    prisma.employee.findMany({ where, select: sortSelect }) as unknown as Promise<SortCandidate[]>,
    prisma.client_company.findMany({
      where: { status: "active", ...(ids === null ? {} : { id: { in: ids } }) },
      select: { id: true, name: true, tax_id: true },
      orderBy: { name: "asc" },
    }),
    prisma.company_group.findMany({
      where: { status: "active", ...(ids === null ? {} : { companies: { some: { id: { in: ids } } } }) },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const sorted = sortEmployees(
    candidates.map((c) => ({
      ...c,
      companies: c.employments?.map((em) => em.company.name),
      fingerprints: c._count?.fingerprints,
    })),
    list.sort,
    list.dir
  );
  const total = sorted.length;
  const pg = paginate(total, list.page, list.size);
  const pageIds = sorted.slice(pg.start, pg.end).map((e) => e.id);

  const pageRows = pageIds.length
    ? await prisma.employee.findMany({
        where: { id: { in: pageIds } },
        include: {
          employments: { ...activeEmployments, include: { company: { select: { name: true } } } },
          _count: { select: { fingerprints: true } },
        },
      })
    : [];
  const byId = new Map(pageRows.map((e) => [e.id, e]));
  const employees = pageIds.map((id) => byId.get(id)).filter((e) => e !== undefined);

  // Parámetros actuales de la URL: se conservan al ordenar y al paginar.
  const query: Record<string, string | undefined> = {
    q: q || undefined,
    grupo: sp.grupo,
    empresa: sp.empresa,
    estado: sp.estado,
    estatus: sp.estatus,
    orden: sp.orden,
    dir: sp.dir,
    por: sp.por,
  };
  const PATH = "/admin/empleados";
  const sortHref = (key: EmployeeSortKey) => {
    const dir = list.sort === key && list.dir === "asc" ? "desc" : "asc";
    const isDefault = key === "persona" && dir === "asc";
    return listHref(PATH, query, { orden: isDefault ? null : key, dir: dir === "desc" ? "desc" : null, pagina: null });
  };
  const sortTh = (key: EmployeeSortKey, label: string, className?: string) => (
    <SortTh href={sortHref(key)} active={list.sort === key} dir={list.dir} className={className}>
      {label}
    </SortTh>
  );

  // Filtros aplicados, a la vista y con su "×" para quitarlos uno por uno.
  const chips: { label: string; param: string }[] = [];
  if (grupoId) chips.push({ param: "grupo", label: `Grupo: ${groups.find((g) => g.id === grupoId)?.name ?? grupoId}` });
  if (empresaId)
    chips.push({ param: "empresa", label: `Empresa: ${companies.find((c) => c.id === empresaId)?.name ?? empresaId}` });
  if (estado) chips.push({ param: "estado", label: estado === "pool" ? "Pool (sin vínculo)" : "Con contrato activo" });
  if (estatus) chips.push({ param: "estatus", label: `Estatus: ${EMPLOYEE_STATUS_LABEL[estatus]}` });
  const filtered = Boolean(q) || chips.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <ListSearch placeholder="Buscar por nombre, apellido o cédula…" ariaLabel="Buscar empleados" />
        <div className="flex items-center gap-2 max-md:justify-between">
          <MobileSortSelect sort={list.sort} dir={list.dir} options={MOBILE_SORT_OPTIONS} />
          <div className="flex items-center gap-2">
            <EmployeeFiltersDialog groups={groups} companies={companies} />
            {access.canEdit && <EmployeeFormDialog contractCompanies={ids === null ? undefined : companies} />}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="m-0 text-sm text-text/75">
          <span className="font-semibold text-text">{nf.format(total)}</span>{" "}
          {total === 1 ? "persona" : "personas"}
          {filtered && (total === 1 ? " coincide" : " coinciden")}
        </p>
        {chips.map((c) => (
          <Link
            key={c.param}
            href={listHref(PATH, query, { [c.param]: null, pagina: null })}
            scroll={false}
            aria-label={`Quitar filtro ${c.label}`}
            className="inline-flex items-center gap-1.5 border border-accent-300 bg-accent-100 px-2 py-[3px] text-xs text-accent-800 no-underline hover:border-accent hover:bg-accent-200"
          >
            {c.label}
            <span className="text-[11px]">{Icon.close}</span>
          </Link>
        ))}
      </div>

      {employees.length === 0 ? (
        <EmptyState
          title="Sin resultados"
          description={
            q
              ? `No hay personas que coincidan con «${q}». Revise la búsqueda o los filtros.`
              : "Ajuste los filtros o registre una persona nueva."
          }
        />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <thead>
                <tr>
                  {sortTh("persona", "Persona")}
                  {sortTh("documento", "Documento")}
                  {sortTh("empresa", "Empresa(s) con contrato activo")}
                  {sortTh("huella", "Huella")}
                  {sortTh("contrato", "Contrato")}
                  {sortTh("estatus", "Estatus")}
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <Tr key={e.id} clickable>
                    <Td className="font-medium">
                      <RowLink href={`/admin/empleados/${e.id}`}>
                        {e.last_name}, {e.first_name}
                      </RowLink>
                    </Td>
                    <Td className="font-mono text-xs whitespace-nowrap">{e.national_id}</Td>
                    <Td className="text-xs">
                      {e.employments.length ? (
                        e.employments.map((em) => em.company.name).join(", ")
                      ) : (
                        <span className="text-text/60">—</span>
                      )}
                    </Td>
                    <Td>
                      {e._count.fingerprints > 0 ? (
                        <Tag variant="accent">Sí</Tag>
                      ) : (
                        <Tag variant="neutral">No</Tag>
                      )}
                    </Td>
                    <Td>
                      {e.employments.length ? (
                        <Tag variant="accent">Vigente</Tag>
                      ) : (
                        <Tag variant="neutral">Pool</Tag>
                      )}
                    </Td>
                    <Td>
                      <Tag variant={EMPLOYEE_STATUS_TAG[e.status]}>{EMPLOYEE_STATUS_LABEL[e.status]}</Tag>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </div>
          <MobileList>
            {employees.map((e) => (
              <MobileRow
                key={e.id}
                href={`/admin/empleados/${e.id}`}
                title={`${e.last_name}, ${e.first_name}`}
                tags={
                  <>
                    {e.employments.length ? (
                      <Tag variant="accent">Vigente</Tag>
                    ) : (
                      <Tag variant="neutral">Pool</Tag>
                    )}
                    <Tag variant={EMPLOYEE_STATUS_TAG[e.status]}>{EMPLOYEE_STATUS_LABEL[e.status]}</Tag>
                    {e._count.fingerprints > 0 && <Tag variant="accent2">Huella</Tag>}
                  </>
                }
                fields={[
                  { label: "Documento", value: e.national_id },
                  {
                    label: "Empresa(s)",
                    value: e.employments.length ? e.employments.map((em) => em.company.name).join(", ") : "—",
                  },
                ]}
              />
            ))}
          </MobileList>
        </>
      )}

      {total > 0 && (
        <Pagination
          pathname={PATH}
          query={query}
          page={pg.page}
          pageCount={pg.pageCount}
          start={pg.start}
          end={pg.end}
          total={total}
          size={list.size}
          sizes={PAGE_SIZES}
          noun={total === 1 ? "persona" : "personas"}
        />
      )}
    </div>
  );
}

const nf = new Intl.NumberFormat("es-VE");

type SortCandidate = {
  id: number;
  first_name: string;
  last_name: string;
  national_id: string;
  status: string;
  employments?: { company: { name: string } }[];
  _count?: { fingerprints: number };
};

const MOBILE_SORT_OPTIONS = [
  { value: "persona.asc", label: "Nombre (A → Z)" },
  { value: "persona.desc", label: "Nombre (Z → A)" },
  { value: "documento.asc", label: "Cédula (menor a mayor)" },
  { value: "documento.desc", label: "Cédula (mayor a menor)" },
  { value: "empresa.asc", label: "Empresa (A → Z)" },
  { value: "empresa.desc", label: "Empresa (Z → A)" },
  { value: "huella.asc", label: "Con huella primero" },
  { value: "huella.desc", label: "Sin huella primero" },
  { value: "contrato.asc", label: "Vigentes primero" },
  { value: "contrato.desc", label: "Pool primero" },
  { value: "estatus.asc", label: "Activos primero" },
  { value: "estatus.desc", label: "Desactivados primero" },
];
