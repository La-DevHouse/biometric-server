// Regla de copias por persona y equipo (lib/fingerprintQuota) y su uso con datos
// reales (lib/fingerprints copyPlanForDevice): 2 por persona, 10 % de reserva,
// sin reintentar por 24 h una copia que el equipo no aceptó.
import { test, after } from "node:test";
import { strict as assert } from "node:assert";

{
  const base =
    process.env.DATABASE_URL ??
    "postgresql://biometric:biometric@localhost:55432/biometric?schema=public";
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ?? base.replace(/(\/\/[^/]+\/)[^/?]+/, "$1biometric_test");
}

const q = require("../lib/fingerprintQuota") as typeof import("../lib/fingerprintQuota");
const db = require("../lib/db") as typeof import("../lib/db");
const fpLib = require("../lib/fingerprints") as typeof import("../lib/fingerprints");
const { prisma } = db;

const person = (employeeId: number, have: number, candidates: Array<[number, string | null]>, presentSources: Array<string | null> = []) => ({
  employeeId,
  have,
  presentSources,
  candidates: candidates.map(([id, source]) => ({ id, source })),
});

test("una huella a quien no tiene ninguna, la segunda solo con reserva libre", () => {
  const r = q.allocateCopies([person(1, 0, [[10, "A"], [11, "B"]]), person(2, 0, [[20, "A"]])], 100, 1000);
  assert.deepEqual(r.copies.get(1), [10, 11]);
  assert.deepEqual(r.copies.get(2), [20]);
  assert.equal(r.fpAfter, 103);
});

test("quien ya tiene 2 en el equipo no recibe nada; con 1, recibe la segunda", () => {
  const r = q.allocateCopies([person(1, 2, [[10, "A"]]), person(2, 1, [[20, "A"], [21, "B"]], ["A"])], 100, 1000);
  assert.equal(r.copies.has(1), false);
  assert.deepEqual(r.copies.get(2), [21], "la segunda, de otra sede que la que ya tiene");
});

test("equipo en la reserva: solo primeras copias; lleno: ninguna, y avisa quién quedó sin huella", () => {
  const people = [person(1, 0, [[10, "A"], [11, "B"]]), person(2, 1, [[20, "A"]]), person(3, 0, [[30, "A"]])];
  const reserve = q.allocateCopies(people, 950, 1000);
  assert.deepEqual(reserve.copies.get(1), [10]);
  assert.equal(reserve.copies.has(2), false, "sin segunda copia por encima del 90 %");
  assert.deepEqual(reserve.copies.get(3), [30]);

  const full = q.allocateCopies(people, 1000, 1000);
  assert.equal(full.copies.size, 0);
  assert.deepEqual(full.leftWithout, [1, 3]);

  const almost = q.allocateCopies(people, 999, 1000);
  assert.deepEqual([...almost.copies.keys()], [1], "la última plaza es para el primero");
  assert.deepEqual(almost.leftWithout, [3]);
});

test("recorte: conserva las enroladas en el equipo y después las de slot más bajo", () => {
  assert.deepEqual(q.slotsToKeep([{ slot: 0, physical: false }, { slot: 3, physical: true }, { slot: 5, physical: true }, { slot: 1, physical: false }]), [3, 5]);
  assert.deepEqual(q.slotsToKeep([{ slot: 4, physical: false }, { slot: 2, physical: false }, { slot: 7, physical: false }]), [2, 4]);
  assert.equal(q.reserveLine(1000), 900);
});

// --- con base de datos ---

const P = `QUOTA_${Date.now()}_`;
const devs: string[] = [];
const employees: number[] = [];
after(async () => {
  await prisma.fingerprint_copy_failure.deleteMany({ where: { dev_id: { in: devs } } });
  await prisma.device_fingerprint_slot.deleteMany({ where: { dev_id: { in: devs } } });
  await prisma.employee.deleteMany({ where: { id: { in: employees } } });
  await prisma.devices.deleteMany({ where: { dev_id: { in: devs } } });
  await prisma.$disconnect();
});

test("copyPlanForDevice: cuenta lo que ya hay en el equipo, respeta el lleno y no reintenta por 24 h", async () => {
  const devId = `${P}D`;
  await prisma.devices.create({ data: { dev_id: devId, stat_fp_count: 500 } });
  devs.push(devId);
  const mk = async (n: number, fingerprints: number) => {
    const e = await prisma.employee.create({ data: { national_id: `V-6${n}${String(Date.now()).slice(-6)}`, first_name: "Q", last_name: P } });
    employees.push(e.id);
    const ids: number[] = [];
    for (let i = 0; i < fingerprints; i++) {
      ids.push((await prisma.employee_fingerprint.create({ data: { employee_id: e.id, template: Buffer.alloc(612, i), source_dev_id: null } })).id);
    }
    return { employeeId: e.id, cedula: e.national_id.replace(/\D/g, ""), ids };
  };
  const a = await mk(1, 6); // 6 huellas guardadas, ninguna en el equipo
  const b = await mk(2, 3); // ya tiene 2 en el equipo
  for (const [slot, id] of b.ids.slice(0, 2).entries()) {
    await prisma.device_fingerprint_slot.create({ data: { dev_id: devId, device_user_id: b.cedula, backup_number: slot, fingerprint_id: id, origin: "propagated" } });
  }

  let plan = await fpLib.copyPlanForDevice(devId, [a, b]);
  assert.equal(plan.copies.get(a.employeeId)?.length, 2, "2, no 6");
  assert.equal(plan.copies.has(b.employeeId), false);

  // La primera elegida falla: durante 24 h se elige otra.
  const first = plan.copies.get(a.employeeId)![0];
  await fpLib.recordCopyFailures(devId, [{ userId: a.cedula, fingerprintId: first, reason: "prueba" }]);
  plan = await fpLib.copyPlanForDevice(devId, [a, b]);
  assert.equal(plan.copies.get(a.employeeId)?.includes(first), false);

  // Equipo lleno: nada, y queda anotado quién no tiene huella ahí.
  plan = await fpLib.copyPlanForDevice(devId, [a, b], 1000);
  assert.equal(plan.copies.size, 0);
  assert.deepEqual(plan.leftWithout, [a.employeeId]);
});
