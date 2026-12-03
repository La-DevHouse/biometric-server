"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { FIELD_INPUT } from "@/components/ui/fieldStyles";
import { startNavigationProgress } from "@/components/admin/NavigationProgress";

/** "Mostrar 50 por página": cambia ?por= y vuelve a la primera página. */
export function PageSizeSelect({ size, sizes }: { size: number; sizes: readonly number[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm text-text/75 whitespace-nowrap">
      Mostrar
      <select
        className={`${FIELD_INPUT} w-auto! pr-8`}
        value={size}
        disabled={isPending}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("por", e.target.value);
          params.delete("pagina");
          const href = `${pathname}?${params.toString()}`;
          startNavigationProgress(href);
          startTransition(() => router.replace(href, { scroll: false }));
        }}
      >
        {sizes.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      por página
    </label>
  );
}
