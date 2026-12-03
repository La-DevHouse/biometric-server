"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { FIELD_INPUT } from "@/components/ui/fieldStyles";
import { startNavigationProgress } from "@/components/admin/NavigationProgress";

/**
 * En el teléfono la lista son tarjetas, sin encabezados para hacer clic: el
 * orden (?orden=&dir=) se elige aquí. Solo se ve por debajo de md.
 */
export function MobileSortSelect({
  sort,
  dir,
  options,
}: {
  sort: string;
  dir: "asc" | "desc";
  /** value = "<orden>.<dir>", p. ej. "persona.asc". */
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm text-text/75 md:hidden">
      Ordenar
      <select
        className={FIELD_INPUT}
        value={`${sort}.${dir}`}
        disabled={isPending}
        onChange={(e) => {
          const [orden, d] = e.target.value.split(".");
          const params = new URLSearchParams(searchParams.toString());
          params.set("orden", orden);
          params.set("dir", d);
          params.delete("pagina");
          const href = `${pathname}?${params.toString()}`;
          startNavigationProgress(href);
          startTransition(() => router.replace(href));
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
