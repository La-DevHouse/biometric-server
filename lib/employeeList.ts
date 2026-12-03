/**
 * Lista de Empleados (/admin/empleados): orden por columna y paginación.
 *
 * El orden se hace en memoria con un Intl.Collator en español y no con
 * ORDER BY de Postgres: la base compara con la intercalación "C" (mayúsculas
 * antes que minúsculas: "ADAM ROMERO" quedaba antes de "Abreu"), las cédulas
 * son texto ("V-9999999" quedaba después de "V-12345678") y columnas como
 * "Empresa" o "Huella" salen de relaciones. Se trae solo lo necesario para
 * ordenar de todas las personas filtradas (unos pocos miles como mucho), se
 * corta la página y recién ahí se cargan los datos completos de esas filas.
 */

export const EMPLOYEE_SORT_KEYS = ["persona", "documento", "empresa", "huella", "contrato", "estatus"] as const;
export type EmployeeSortKey = (typeof EMPLOYEE_SORT_KEYS)[number];
export type SortDir = "asc" | "desc";

export const PAGE_SIZES = [25, 50, 100, 200] as const;
export const DEFAULT_PAGE_SIZE = 50;

export type EmployeeListParams = { sort: EmployeeSortKey; dir: SortDir; page: number; size: number };

/** Lee ?orden=&dir=&pagina=&por= tolerando valores inválidos (vuelve al valor por defecto). */
export function parseEmployeeListParams(sp: {
  orden?: string;
  dir?: string;
  pagina?: string;
  por?: string;
}): EmployeeListParams {
  const sort = (EMPLOYEE_SORT_KEYS as readonly string[]).includes(sp.orden ?? "")
    ? (sp.orden as EmployeeSortKey)
    : "persona";
  const dir: SortDir = sp.dir === "desc" ? "desc" : "asc";
  const sizeNum = Number(sp.por);
  const size = (PAGE_SIZES as readonly number[]).includes(sizeNum) ? sizeNum : DEFAULT_PAGE_SIZE;
  const pageNum = Math.floor(Number(sp.pagina));
  const page = Number.isFinite(pageNum) && pageNum >= 1 ? pageNum : 1;
  return { sort, dir, page, size };
}

export type EmployeeSortRow = {
  id: number;
  first_name: string;
  last_name: string;
  national_id: string;
  status: string;
  /** Empresas con contrato activo (ya filtradas por alcance de la cuenta). */
  companies?: string[];
  fingerprints?: number;
};

const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

// Orden de los estatus de persona: el más "normal" primero.
const STATUS_RANK: Record<string, number> = { active: 0, vacation: 1, inactive: 2 };

function compareBy(sort: EmployeeSortKey, a: EmployeeSortRow, b: EmployeeSortRow): number {
  switch (sort) {
    case "documento":
      return collator.compare(a.national_id, b.national_id);
    case "empresa": {
      // Sin contrato activo ("—") al final en ascendente.
      const ea = (a.companies ?? []).slice().sort(collator.compare).join(", ");
      const eb = (b.companies ?? []).slice().sort(collator.compare).join(", ");
      if (!ea !== !eb) return ea ? -1 : 1;
      return collator.compare(ea, eb);
    }
    case "huella":
      // Ascendente: primero los que tienen huella ("Sí" antes que "No").
      return Number((b.fingerprints ?? 0) > 0) - Number((a.fingerprints ?? 0) > 0);
    case "contrato":
      // Ascendente: primero "Vigente", después "Pool".
      return Number((b.companies?.length ?? 0) > 0) - Number((a.companies?.length ?? 0) > 0);
    case "estatus":
      return (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9);
    case "persona":
      return 0;
  }
}

function byName(a: EmployeeSortRow, b: EmployeeSortRow): number {
  return collator.compare(a.last_name, b.last_name) || collator.compare(a.first_name, b.first_name) || a.id - b.id;
}

/**
 * Ordena por la columna pedida; los empates siempre por nombre ascendente,
 * así el orden es estable entre páginas.
 */
export function sortEmployees<T extends EmployeeSortRow>(rows: T[], sort: EmployeeSortKey, dir: SortDir): T[] {
  const sign = dir === "desc" ? -1 : 1;
  return rows.slice().sort((a, b) => {
    if (sort === "persona") return sign * byName(a, b);
    return sign * compareBy(sort, a, b) || byName(a, b);
  });
}

/** Ajusta la página al rango válido y devuelve el corte [start, end). */
export function paginate(total: number, page: number, size: number) {
  const pageCount = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * size;
  return { page: current, pageCount, start, end: Math.min(start + size, total) };
}

/**
 * Números de página a mostrar: siempre la primera, la última y dos vecinas de
 * la actual; `null` donde hay un salto ("…").
 */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  const keep = new Set([1, pageCount, page - 2, page - 1, page, page + 1, page + 2]);
  const out: (number | null)[] = [];
  let prev = 0;
  for (let p = 1; p <= pageCount; p++) {
    if (!keep.has(p)) continue;
    if (p - prev === 2) out.push(p - 1);
    else if (p - prev > 2) out.push(null);
    out.push(p);
    prev = p;
  }
  return out;
}
