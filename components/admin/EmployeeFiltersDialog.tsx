"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { FiltersDialog } from "@/components/ui/FiltersDialog";
import { Combobox } from "@/components/ui/Combobox";
import { EMPLOYEE_STATUSES, EMPLOYEE_STATUS_LABEL } from "@/lib/employeeStatus";
import { FIELD_INPUT as INPUT_CLASS, FIELD_LABEL as LABEL } from "@/components/ui/fieldStyles";
import { startNavigationProgress } from "@/components/admin/NavigationProgress";

/**
 * Los filtros de Empleados desordenaban la barra superior — se agrupan
 * en el ícono de embudo estándar (components/ui/FiltersDialog), en vez de
 * una fila de <select> sueltos. Controlado por URL, no un <form method=get>.
 */
export function EmployeeFiltersDialog({
  groups,
  companies,
}: {
  groups: { id: number; name: string }[];
  companies: { id: number; name: string; tax_id?: string | null }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const q = searchParams.get("q") ?? "";
  const grupo = searchParams.get("grupo") ?? "";
  const empresa = searchParams.get("empresa") ?? "";
  const estado = searchParams.get("estado") ?? "";
  const estatus = searchParams.get("estatus") ?? "";
  const activeCount = [q, grupo, empresa, estado, estatus].filter(Boolean).length;

  function update(patch: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    startNavigationProgress(`${pathname}?${params.toString()}`);
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <FiltersDialog activeCount={activeCount} onClear={() => {
        startNavigationProgress(pathname);
        startTransition(() => router.push(pathname));
      }}>
      <label className={LABEL}>
        Buscar
        <input
          className={INPUT_CLASS}
          defaultValue={q}
          placeholder="nombre o documento"
          disabled={isPending}
          onChange={(e) => update({ q: e.target.value })}
        />
      </label>
      <label className={LABEL}>
        Grupo
        <select
          className={INPUT_CLASS}
          value={grupo}
          disabled={isPending}
          onChange={(e) => update({ grupo: e.target.value })}
        >
          <option value="">todos</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      <div className={LABEL}>
        Empresa
        <Combobox
          ariaLabel="Empresa"
          options={companies.map((c) => ({ value: String(c.id), label: c.name, hint: c.tax_id ?? undefined }))}
          emptyLabel="todas"
          value={empresa}
          disabled={isPending}
          onChange={(v) => update({ empresa: v })}
          placeholder="Buscar empresa o RIF…"
        />
      </div>
      <label className={LABEL}>
        Estado
        <select
          className={INPUT_CLASS}
          value={estado}
          disabled={isPending}
          onChange={(e) => update({ estado: e.target.value })}
        >
          <option value="">todos</option>
          <option value="activo">Con contrato activo</option>
          <option value="pool">Pool (sin vínculo)</option>
        </select>
      </label>
      <label className={LABEL}>
        Estatus
        <select
          className={INPUT_CLASS}
          value={estatus}
          disabled={isPending}
          onChange={(e) => update({ estatus: e.target.value })}
        >
          <option value="">todos</option>
          {EMPLOYEE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {EMPLOYEE_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </label>
    </FiltersDialog>
  );
}
