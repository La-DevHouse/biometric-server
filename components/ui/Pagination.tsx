import Link from "next/link";
import { cx } from "@/lib/cx";
import { pageWindow } from "@/lib/employeeList";
import { Icon } from "./icons";
import { PageSizeSelect } from "./PageSizeSelect";

const nf = new Intl.NumberFormat("es-VE");

/** Arma la URL de la lista con los parámetros actuales y la página pedida. */
export function listHref(pathname: string, query: Record<string, string | undefined>, patch: Record<string, string | null>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...query, ...patch })) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

const CELL =
  "inline-flex h-(--control-h) min-w-(--control-h) items-center justify-center px-2 border font-mono text-xs no-underline";

/**
 * Pie de una lista paginada por URL (?pagina=&por=): "1–50 de 1.234",
 * anterior / números / siguiente y cuántas filas por página. Enlaces reales:
 * cada página se puede abrir en otra pestaña y el "atrás" del navegador funciona.
 */
export function Pagination({
  pathname,
  query,
  page,
  pageCount,
  start,
  end,
  total,
  size,
  sizes,
  noun = "registros",
}: {
  pathname: string;
  /** Parámetros actuales de la URL (filtros, orden…); se conservan al cambiar de página. */
  query: Record<string, string | undefined>;
  page: number;
  pageCount: number;
  start: number;
  end: number;
  total: number;
  size: number;
  sizes: readonly number[];
  noun?: string;
}) {
  const href = (p: number) => listHref(pathname, query, { pagina: p > 1 ? String(p) : null });

  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-text/75">
        {total === 0 ? (
          `0 ${noun}`
        ) : (
          <>
            <span className="font-medium text-text">
              {nf.format(start + 1)}–{nf.format(end)}
            </span>{" "}
            de <span className="font-medium text-text">{nf.format(total)}</span> {noun}
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {pageCount > 1 && (
          <ul className="m-0 flex list-none items-center gap-1 p-0">
            <li>
              <PageLink href={page > 1 ? href(page - 1) : null} label="Página anterior">
                {Icon.chevronLeft}
              </PageLink>
            </li>
            {pageWindow(page, pageCount).map((p, i) =>
              p === null ? (
                <li key={`gap-${i}`} aria-hidden className="px-1 font-mono text-xs text-neutral-700 max-sm:hidden">
                  …
                </li>
              ) : (
                <li key={p} className={cx(p !== page && Math.abs(p - page) > 1 && "max-sm:hidden")}>
                  {p === page ? (
                    <span aria-current="page" className={cx(CELL, "bg-text text-white border-text")}>
                      {p}
                    </span>
                  ) : (
                    <PageLink href={href(p)} label={`Página ${p}`}>
                      {p}
                    </PageLink>
                  )}
                </li>
              )
            )}
            <li>
              <PageLink href={page < pageCount ? href(page + 1) : null} label="Página siguiente">
                {Icon.chevronRight}
              </PageLink>
            </li>
          </ul>
        )}
        <PageSizeSelect size={size} sizes={sizes} />
      </div>
    </nav>
  );
}

function PageLink({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
  if (!href) {
    return (
      <span aria-disabled className={cx(CELL, "border-neutral-300 text-neutral-500 bg-surface cursor-not-allowed")} aria-label={label}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-label={label}
      className={cx(CELL, "border-neutral-500 bg-surface text-text hover:border-text hover:bg-neutral-100")}
    >
      {children}
    </Link>
  );
}
