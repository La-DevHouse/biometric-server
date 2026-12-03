// Inicio → "Requiere atención" lleva al caso exacto (Reunión 4): cada equipo o empresa
// afectada es su propio enlace y abre la vista ya filtrada en ese caso.
// Siembra con e2e/seed-asistencia.ts (solo Docker).
import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";
import { closeToastIfAny } from "./helpers";

test("Requiere atención: cada aviso lleva al caso exacto", async ({ page }) => {
  const s: { companyId: number; companyName: string; devId: string; attention: { strayId: string } } = JSON.parse(
    execSync("npx tsx --env-file=.env e2e/seed-asistencia.ts --atencion", { encoding: "utf8" }).trim().split("\n").pop()!
  );
  const deviceName = `Equipo E2E ${s.devId.slice(3)}`;
  const card = page.locator("section, div").filter({ has: page.getByRole("heading", { name: "Requiere atención" }) }).last();

  // ID sin empleado: abre Usuarios del equipo con solo ese ID.
  await page.goto("/admin");
  await card.getByRole("link", { name: `${deviceName} (ID ${s.attention.strayId})` }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/dispositivos/${s.devId}/usuarios\?ids=${s.attention.strayId}`));
  await expect(page.getByText(`Mostrando 1 de`)).toBeVisible();
  await expect(page.getByText("Suelto X").first()).toBeVisible();
  await expect(page.getByText("Puntual E2E").first()).toBeHidden();

  // Baja frenada: abre el equipo en el recuadro para aprobarla o rechazarla.
  await page.goto("/admin");
  await card.getByRole("link", { name: deviceName, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/dispositivos/${s.devId}#bajas$`));
  const hold = page.locator("#bajas");
  await expect(hold.getByText("Bajas frenadas:")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("bajas.png") });
  await hold.getByRole("button", { name: "Rechazar" }).click();
  await expect(hold).toBeHidden();
  await closeToastIfAny(page);

  // Sin horario: Empleados de la empresa con solo los contratos sin horario.
  await page.goto(`/admin/empresas/${s.companyId}/empleados?horario=sin`);
  await expect(page.getByText("2 personas con contrato vigente sin horario")).toBeVisible();
  await expect(page.getByLabel("Horario")).toHaveValue("sin");
});
