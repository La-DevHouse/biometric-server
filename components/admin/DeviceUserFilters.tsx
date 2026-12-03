"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { FIELD_INPUT as INPUT_CLASS } from "@/components/ui/fieldStyles";
import { startNavigationProgress } from "@/components/admin/NavigationProgress";

/**
 * Búsqueda de Equipo → Usuarios (Reunión 4, H-21): por nombre o ID, a la vista, y
 * "sin empleado" para depurar a los que ya no trabajan. Controlado por URL (?q=&ver=),
 * así al borrar uno la lista vuelve filtrada igual.
 */
export function DeviceUserFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function update(name: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(name, value);
    else params.delete(name);
    const qs = params.toString();
    {
      const href = qs ? `${pathname}?${qs}` : pathname;
      startNavigationProgress(href);
      startTransition(() => router.replace(href));
    }
  }

  return (
    <div className="flex flex-1 flex-wrap items-center gap-2">
      <input
        type="search"
        aria-label="Buscar usuarios del equipo"
        className={`${INPUT_CLASS} w-full max-w-xs`}
        defaultValue={searchParams.get("q") ?? ""}
        placeholder="Buscar nombre o ID…"
        onChange={(e) => {
          const v = e.target.value.trim();
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => update("q", v), 300);
        }}
      />
      <select
        aria-label="Mostrar"
        className={`${INPUT_CLASS} max-w-56`}
        value={searchParams.get("ver") ?? ""}
        disabled={isPending}
        onChange={(e) => update("ver", e.target.value)}
      >
        <option value="">Todos</option>
        <option value="sin-empleado">Solo sin empleado</option>
        <option value="con-empleado">Solo con empleado</option>
      </select>
    </div>
  );
}
