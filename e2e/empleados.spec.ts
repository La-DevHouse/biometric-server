import { test, expect } from "@playwright/test";
import { closeToastIfAny, uniqueSuffix } from "./helpers";

test.describe("Empleados — registro y búsqueda", () => {
  test("registra una persona y la encuentra por búsqueda", async ({ page }) => {
    const suffix = uniqueSuffix().replace(/[^0-9]/g, "").padStart(8, "0").slice(0, 8);
    const firstName = "E2E";
    const lastName = `Persona ${suffix}`;

    await page.goto("/admin/empleados");
    const dialog = page.locator("dialog[open]");

    await page.getByRole("button", { name: "Registrar persona" }).click();
    await dialog.locator('select[name="doc_prefix"]').selectOption("V");
    await dialog.locator('input[name="doc_number"]').fill(suffix);
    await dialog.getByLabel("Nombre *").fill(firstName);
    await dialog.getByLabel("Apellido *").fill(lastName);
    await dialog.getByRole("button", { name: "Registrar" }).click();
    await expect(page.getByText(`${firstName} ${lastName} registrado/a.`)).toBeVisible();
    await closeToastIfAny(page);
    await expect(dialog).not.toBeVisible();

    // Aparece en la tabla sin filtrar.
    await expect(page.locator("tr", { hasText: lastName })).toBeVisible();

    // Y el buscador sobre la lista la encuentra por documento (se guarda como
    // "V-12345678", con guion — lib/documento.ts `joinDoc`). Filtra en vivo por
    // URL, sin botón que apretar.
    await page.getByLabel("Buscar empleados").fill(`V-${suffix}`);
    await expect(page).toHaveURL(/[?&]q=V-/);
    await expect(page.getByText(/1\s+persona coincide/)).toBeVisible();
    await expect(page.locator("tr", { hasText: lastName })).toBeVisible();
    await expect(page.locator("tr", { hasText: lastName })).toContainText(`V-${suffix}`);

    // Sin empleo activo todavía => Pool.
    await expect(page.locator("tr", { hasText: lastName })).toContainText("Pool");

    // Sin contrato vigente: el administrador la puede eliminar, escribiendo el documento.
    await page.locator("tr", { hasText: lastName }).locator("a").first().click();
    await page.getByRole("button", { name: "Eliminar empleado…" }).click();
    const del = page.getByRole("dialog");
    await expect(del.getByText("Se borra definitivamente")).toBeVisible();
    const go = del.getByRole("button", { name: "Eliminar definitivamente" });
    await expect(go).toBeDisabled();
    await del.getByLabel("Documento de la persona").fill(`V-${suffix}`);
    await expect(go).toBeEnabled();
    await page.screenshot({ path: test.info().outputPath("eliminar-empleado.png"), fullPage: true });
    await go.click();
    await expect(page.getByText(`${firstName} ${lastName} fue eliminado/a.`)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/empleados$/);
    await page.goto(`/admin/empleados?q=${encodeURIComponent(`V-${suffix}`)}`);
    await expect(page.locator("tr", { hasText: lastName })).toHaveCount(0);
  });

  test("ordena por columna y pagina de 50 en 50", async ({ page }) => {
    await page.goto("/admin/empleados");
    const total = Number(
      ((await page.locator("p", { hasText: /personas?$/ }).first().locator("span").first().textContent()) ?? "0").replace(/\D/g, "")
    );
    const rows = page.locator("tbody tr");
    await expect(rows).toHaveCount(Math.min(total, 50));

    // Clic en "Documento": ascendente; otro clic: descendente.
    const docHeader = page.getByRole("columnheader", { name: /Documento/ });
    await docHeader.getByRole("link").click();
    await expect(page).toHaveURL(/orden=documento/);
    await expect(docHeader).toHaveAttribute("aria-sort", "ascending");
    const firstAsc = await rows.first().locator("td").nth(1).textContent();
    await docHeader.getByRole("link").click();
    await expect(page).toHaveURL(/dir=desc/);
    await expect(docHeader).toHaveAttribute("aria-sort", "descending");
    await expect(rows.first().locator("td").nth(1)).not.toHaveText(firstAsc ?? "");

    if (total > 50) {
      const nav = page.getByRole("navigation", { name: "Paginación" });
      await expect(nav).toContainText(`1–50 de`);
      await nav.getByRole("link", { name: "Página siguiente" }).click();
      await expect(page).toHaveURL(/pagina=2/);
      // El orden se conserva al cambiar de página.
      await expect(page).toHaveURL(/orden=documento/);
      await expect(nav).toContainText(`51–`);

      // Cambiar el tamaño vuelve a la primera página.
      await nav.getByRole("combobox").selectOption("25");
      await expect(page).toHaveURL(/por=25/);
      await expect(page).not.toHaveURL(/pagina=/);
      await expect(rows).toHaveCount(25);
    }
    await page.screenshot({ path: test.info().outputPath("empleados-orden-paginacion.png"), fullPage: true });
  });

  test("con contrato vigente no se puede eliminar", async ({ page }) => {
    const { execSync } = await import("node:child_process");
    const seed = JSON.parse(execSync("npx tsx --env-file=.env e2e/seed-asistencia.ts", { encoding: "utf8" }).trim().split("\n").pop()!);
    await page.goto(`/admin/empleados/${seed.ana.id}`);
    await page.getByRole("button", { name: "Eliminar empleado…" }).click();
    const del = page.getByRole("dialog");
    await expect(del.getByText(/No se puede eliminar/)).toBeVisible();
    await expect(del.getByText(seed.companyName)).toBeVisible();
    await expect(del.getByRole("button", { name: "Eliminar definitivamente" })).toHaveCount(0);
    await page.screenshot({ path: test.info().outputPath("eliminar-bloqueado.png"), fullPage: true });
  });
});
