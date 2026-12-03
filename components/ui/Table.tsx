import Link from "next/link";
import { cx } from "@/lib/cx";
import type { ReactNode, TableHTMLAttributes } from "react";
import { Icon } from "./icons";

export function Table({
  className,
  children,
  ...rest
}: TableHTMLAttributes<HTMLTableElement> & { children: ReactNode }) {
  // El wrapper con scroll horizontal es lo que evita que una tabla ancha
  // (muchas columnas) rompa el layout en pantallas de teléfono — el <table>
  // no se achica, se desplaza dentro de su propia caja. bg-surface + borde
  // propio: la tabla es su propia caja "flotando" sobre bg, como el resto
  // del sistema nuevo.
  return (
    <div className="w-full overflow-x-auto bg-surface border border-neutral-400">
      <table className={cx("w-full min-w-[560px] border-collapse text-sm", className)} {...rest}>
        {children}
      </table>
    </div>
  );
}

export function Th({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <th
      className={cx(
        "text-left font-mono text-2xs font-normal tracking-[0.12em] uppercase text-neutral-700 whitespace-nowrap",
        "px-[14px] py-[9px] bg-chrome border-b border-neutral-400",
        className
      )}
    >
      {children}
    </th>
  );
}

/**
 * Encabezado que ordena la lista al hacer clic. Es un enlace (el orden vive en
 * la URL, ?orden=&dir=): se puede abrir en otra pestaña y volver atrás. Quien
 * lo usa arma el `href` (activo ascendente → descendente; si no, ascendente).
 */
export function SortTh({
  href,
  active,
  dir,
  className,
  children,
}: {
  href: string;
  active: boolean;
  dir: "asc" | "desc";
  className?: string;
  children: ReactNode;
}) {
  const label = active
    ? dir === "asc"
      ? "orden ascendente; clic para invertir"
      : "orden descendente; clic para invertir"
    : "clic para ordenar";
  return (
    <th
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
      className={cx(
        "text-left font-mono text-2xs font-normal tracking-[0.12em] uppercase whitespace-nowrap p-0",
        "bg-chrome border-b border-neutral-400",
        active ? "text-text" : "text-neutral-700",
        className
      )}
    >
      <Link
        href={href}
        scroll={false}
        title={label}
        className={cx(
          "group/sort flex items-center gap-1.5 px-[14px] py-[9px] no-underline text-inherit",
          "hover:bg-neutral-200 hover:text-text focus-visible:outline-2 focus-visible:outline-accent focus-visible:-outline-offset-2"
        )}
      >
        {children}
        <span
          className={cx(
            "text-[13px]",
            active ? "text-accent" : "text-neutral-500 opacity-0 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100"
          )}
        >
          {active ? (dir === "asc" ? Icon.sortAsc : Icon.sortDesc) : Icon.sortable}
        </span>
      </Link>
    </th>
  );
}

/**
 * `actions`: la celda contiene botones propios (editar, desactivar…) — se pone
 * por encima del link estirado de la fila (ver RowLink) para que un clic en
 * un ícono haga su acción y no navegue al detalle. `w-px whitespace-nowrap`:
 * la columna mide lo que sus botones y nunca los parte en dos filas (con los
 * íconos de 40px, el ancho repartido por la tabla no alcanzaba).
 */
export function Td({
  className,
  children,
  actions,
  colSpan,
}: {
  className?: string;
  children?: ReactNode;
  actions?: boolean;
  colSpan?: number;
}) {
  return (
    <td colSpan={colSpan} className={cx("px-[14px] py-[11px] align-middle border-b border-neutral-200", actions && "relative z-10 w-px whitespace-nowrap", className)}>
      {children}
    </td>
  );
}

/**
 * Fila de tabla. `clickable`: la fila entera navega al detalle — requiere un
 * `<RowLink>` en alguna celda (docs/11 U3). Matches .table tbody tr:hover.
 */
export function Tr({ className, children, clickable }: { className?: string; children: ReactNode; clickable?: boolean }) {
  return (
    <tr className={cx("hover:bg-[#f3f7fb] [&:last-child>td]:border-b-0", clickable && "relative cursor-pointer focus-within:bg-[#f3f7fb]", className)}>
      {children}
    </tr>
  );
}

/**
 * Link real que cubre toda la fila (patrón "stretched link", docs/11 U3): el
 * `::after` absoluto ocupa el `<tr clickable>` entero. Es un `<a>` de verdad —
 * conserva clic medio, Ctrl/⌘+clic y navegación con teclado, a diferencia de
 * un `onClick` en el `<tr>`. Va en la celda principal (normalmente la primera).
 */
export function RowLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cx(
        "text-text no-underline hover:underline focus-visible:outline-none",
        "after:absolute after:inset-0 after:content-['']",
        className
      )}
    >
      {children}
    </Link>
  );
}
