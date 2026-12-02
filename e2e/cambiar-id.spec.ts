// Cambiar ID desde Equipo → Usuarios (solo administradores, lib/operations/changeUserId):
// el diálogo y el arranque de la operación. La cadena contra el equipo la cubren las
// pruebas de __tests__/changeUserId.test.ts. Siembra con e2e/seed-asistencia.ts (solo Docker).
import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";

interface Seed {
  devId: string;
  oldUser: { userId: string; candidate: { id: number; name: string; cedula: string } };
}

test("Cambiar ID: elegir la persona, ver sus marcaciones y lanzar la operación", async ({ page }) => {
  const s: Seed = JSON.parse(execSync("npx tsx --env-file=.env e2e/seed-asistencia.ts --id-viejo", { encoding: "utf8" }).trim().split("\n").pop()!);
  const { userId, candidate } = s.oldUser;

  await page.goto(`/admin/dispositivos/${s.devId}/usuarios`);
  await page.getByRole("button", { name: `Cambiar ID ${userId}…` }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("tiene 2 marcaciones sin persona")).toBeVisible();
  const go = dialog.getByRole("button", { name: "Cambiar ID" });
  await expect(go).toBeDisabled();

  const person = dialog.getByRole("combobox", { name: "Persona" });
  await person.fill(candidate.cedula);
  await page.getByRole("option", { name: new RegExp(candidate.cedula) }).click();
  await expect(dialog.getByText(`Nuevo ID en el equipo: ${candidate.cedula}`)).toBeVisible();
  await dialog.getByRole("checkbox").check();
  await expect(go).toBeEnabled();
  await page.screenshot({ path: test.info().outputPath("cambiar-id.png"), fullPage: true });
  await go.click();

  // Queda en cola (en Docker no hay equipo que la ejecute) y se ve en "Procesando".
  const tracker = page.getByText(/^Procesando · \d+/);
  await expect(tracker).toBeVisible({ timeout: 15_000 });
  const expand = page.getByRole("button", { name: "Expandir" });
  if (await expand.isVisible()) await expand.click(); // el panel recuerda si quedó contraído
  await expect(page.getByText(`Cambiar ID ${userId} → ${candidate.cedula}`).first()).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("procesando.png"), fullPage: true });
});
