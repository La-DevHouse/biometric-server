"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FIELD_INPUT } from "@/components/ui/fieldStyles";
import { Icon } from "@/components/ui/icons";
import { startNavigationProgress } from "@/components/admin/NavigationProgress";

/**
 * Buscador a la vista sobre una lista (antes en Empleados estaba escondido en
 * el diálogo de filtros). Controlado por URL (?q=), con un pequeño debounce, y
 * vuelve a la primera página: si no, una búsqueda desde la página 5 podía
 * quedar en una página que ya no existe.
 */
export function ListSearch({ placeholder, ariaLabel }: { placeholder: string; ariaLabel: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const q = searchParams.get("q") ?? "";
  const [value, setValue] = useState(q);
  // Lo último que este campo escribió en la URL. Si ?q= cambia por otra vía
  // ("Limpiar filtros", atrás del navegador), el campo toma el valor nuevo.
  const pushed = useRef(q);

  useEffect(() => {
    if (q !== pushed.current) {
      pushed.current = q;
      setValue(q);
    }
  }, [q]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function apply(value: string) {
    pushed.current = value;
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("q", value);
    else params.delete("q");
    params.delete("pagina");
    const qs = params.toString();
    const href = qs ? `${pathname}?${qs}` : pathname;
    startNavigationProgress(href);
    router.replace(href, { scroll: false });
  }

  return (
    <div className="relative w-full md:max-w-md">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[17px] text-neutral-700">
        {Icon.search}
      </span>
      <input
        type="search"
        aria-label={ariaLabel}
        className={`${FIELD_INPUT} pl-10!`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          setValue(e.target.value);
          const v = e.target.value.trim();
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => apply(v), 300);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            setValue("");
            if (timer.current) clearTimeout(timer.current);
            apply("");
          }
        }}
      />
    </div>
  );
}
