// Equipo casi lleno: aviso en la ficha y en Inicio, y "Recortar huellas" en Usuarios
// (solo administradores). La cadena contra el equipo la cubre __tests__/changeUserId.test.ts.
// Siembra con e2e/seed-asistencia.ts (solo Docker).
import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";

test("Equipo casi lleno: avisa y ofrece recortar huellas", async ({ page }) => {
  const s: { devId: string } = JSON.parse(
    execSync("npx tsx --env-file=.env e2e/seed-asistencia.ts --huellas-de-mas", { encoding: "utf8" }).trim().split("\n").pop()!
  );

  await page.goto(`/admin/dispositivos/${s.devId}`);
  await expect(page.getByText("Equipo casi lleno:")).toBeVisible();
  await expect(page.getByText("950 de 1000 huellas.")).toBeVisible();

  await page.goto(`/admin/dispositivos/${s.devId}/usuarios`);
  await expect(page.getByText("950 de 1000 huellas (casi lleno)")).toBeVisible();
  await page.getByRole("button", { name: "Recortar huellas" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText(/1 usuario\(s\) tienen más de 2 huellas/)).toBeVisible();
  await expect(dialog.getByText(/fuera del horario de trabajo/)).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("recortar.png"), fullPage: true });
  await page.keyboard.press("Escape");

  await page.goto("/admin");
  await expect(page.getByText(/casi lleno.? de huellas/).first()).toBeVisible();
});
