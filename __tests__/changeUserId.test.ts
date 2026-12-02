// "Cambiar ID" (lib/operations/changeUserId): borrar el viejo primero, crear el nuevo
// con las huellas de la copia, restaurar si falla, reanudar si se corta, y las
// marcaciones del ID viejo pasan a la persona.
import { test, after } from "node:test";
import { strict as assert } from "node:assert";

{
  const base =
    process.env.DATABASE_URL ??
    "postgresql://biometric:biometric@localhost:55432/biometric?schema=public";
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ?? base.replace(/(\/\/[^/]+\/)[^/?]+/, "$1biometric_test");
}

const db = require("../lib/db") as typeof import("../lib/db");
const ops = require("../lib/operations") as typeof import("../lib/operations");
const advance = require("../lib/operations/advance") as typeof import("../lib/operations/advance");
const { prisma } = db;

const P = `CUID_${Date.now()}_`;
const SEED = String(Date.now() % 1_000_000).padStart(6, "0");
let seq = 0;
const created = { companies: [] as number[], employees: [] as number[], devices: [] as string[] };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

after(async () => {
  await sleep(1500); // recálculo y sincronización que la operación lanza en segundo plano
  const devs = created.devices;
  await prisma.attendance_logs.deleteMany({ where: { dev_id: { in: devs } } });
  await db.runAsync(`DELETE FROM commands WHERE dev_id = ANY(?::text[])`, [devs]);
  await db.runAsync(`DELETE FROM operations WHERE dev_id = ANY(?::text[])`, [devs]);
  await db.runAsync(`DELETE FROM enroll_data WHERE dev_id = ANY(?::text[])`, [devs]);
  await db.runAsync(`DELETE FROM users WHERE dev_id = ANY(?::text[])`, [devs]);
  await prisma.devices.deleteMany({ where: { dev_id: { in: devs } } });
  await prisma.employment.deleteMany({ where: { employee_id: { in: created.employees } } });
  await prisma.employee.deleteMany({ where: { id: { in: created.employees } } });
  await prisma.client_company.deleteMany({ where: { id: { in: created.companies } } });
  await prisma.$disconnect();
});

/** Un equipo con sede, una persona con contrato (en su alcance) y un usuario "viejo" con 2 huellas. */
async function setup(opts: { firmware?: string } = {}) {
  const n = ++seq;
  const c = await prisma.client_company.create({
    data: { name: `${P}${n}`, tax_id: "J-00000000-0", sites: { create: { name: "S" } } },
    include: { sites: true },
  });
  created.companies.push(c.id);
  const devId = `${P}D${n}`;
  await prisma.devices.create({ data: { dev_id: devId, site_id: c.sites[0].id, last_seen_at: BigInt(Date.now()), firmware: opts.firmware ?? "WS535BW1_BSCS_v1.5.31" } });
  created.devices.push(devId);
  const cedula = `5${n}${SEED}`;
  const e = await prisma.employee.create({ data: { national_id: `V-${cedula}`, first_name: "Juan", last_name: P } });
  created.employees.push(e.id);
  await prisma.employment.create({ data: { employee_id: e.id, company_id: c.id, start_date: new Date("2026-01-01T00:00:00Z") } });
  const oldId = `9${n}${SEED.slice(0, 3)}`;
  await db.runAsync(`INSERT INTO users (dev_id, user_id, user_name, user_privilege) VALUES (?, ?, 'Juan', 'USER')`, [devId, oldId]);
  for (const slot of [0, 1]) {
    await db.runAsync(`INSERT INTO enroll_data (dev_id, user_id, backup_number, data) VALUES (?, ?, ?, ?)`, [devId, oldId, slot, template(slot)]);
  }
  await prisma.attendance_logs.create({ data: { dev_id: devId, user_id: oldId, io_time: "20260310080000" } });
  await prisma.attendance_logs.create({ data: { dev_id: devId, user_id: oldId, io_time: "20260310170000" } });
  return { devId, employeeId: e.id, cedula, oldId };
}

function template(slot: number): Buffer {
  const b = Buffer.alloc(612, slot + 1);
  return b;
}

async function lastCommand(opId: number) {
  return (await ops.getOperationCommands(opId)).at(-1)!;
}

async function step(devId: string, opId: number, r: { ok?: boolean; rc?: string; json?: Record<string, unknown> | null; bins?: Buffer[] } = {}) {
  const cmd = await lastCommand(opId);
  await advance.advanceOperationForCommand({
    opId, devId, transId: cmd.trans_id, cmdCode: cmd.cmd_code,
    ok: r.ok ?? true, returnCode: r.rc ?? (r.ok === false ? "Error" : "OK"),
    resultJson: (r.json ?? {}) as Record<string, any>, binaries: r.bins ?? [],
  });
}

const status = (users: number, fp: number) => ({ json: { total_user_count: String(users), fp_count: String(fp) } });
const userInfo = (id: string, extra: Array<{ backup_number: number }> = []) => ({
  json: {
    user_id: id, user_name: "Juan", user_privilege: "USER",
    enroll_data_array: [{ backup_number: 0, enroll_data: "BIN_1" }, { backup_number: 1, enroll_data: "BIN_2" }, ...extra.map((e, i) => ({ ...e, enroll_data: `BIN_${i + 3}` }))],
  },
  bins: [template(0), template(1), ...extra.map(() => Buffer.alloc(5704, 7))],
});
function idList(ids: string[]) {
  const buf = Buffer.alloc(ids.length * 8);
  ids.forEach((id, i) => buf.writeUInt32LE(Number(id), i * 8));
  return { json: { user_id_count: ids.length, one_user_id_size: 8, user_id_array: "BIN_1" }, bins: [buf] };
}
const codes = async (opId: number) => (await ops.getOperationCommands(opId)).map((c) => c.cmd_code);

test("cambia el ID: borra el viejo, crea el nuevo con sus huellas (ID embebido corregido) y le asigna las marcaciones", async () => {
  const s = await setup();
  const { id } = await ops.startChangeUserId(s.devId, { oldUserId: s.oldId, employeeId: s.employeeId, marksFrom: null, actorId: null });
  await step(s.devId, id, status(5, 8));
  await step(s.devId, id, userInfo(s.oldId));
  await step(s.devId, id, idList([s.oldId]));
  await step(s.devId, id); // DELETE_USER
  await step(s.devId, id, status(4, 6));
  await step(s.devId, id); // SET_USER_INFO
  await step(s.devId, id, status(5, 6));
  const fp0 = await lastCommand(id);
  assert.equal(fp0.cmd_code, "SET_ENROLL_DATA");
  assert.deepEqual(JSON.parse(fp0.cmd_param ?? "{}"), { user_id: s.cedula, backup_number: 0, enroll_data: "BIN_1" });
  const bin = await db.getAsync<{ cmd_binary: Buffer }>(`SELECT cmd_binary FROM commands WHERE trans_id = ?`, [fp0.trans_id]);
  assert.equal(bin!.cmd_binary.readUInt32LE(608), Number(s.cedula), "el ID embebido en la huella es el nuevo");
  await step(s.devId, id);
  await step(s.devId, id);
  await step(s.devId, id, status(5, 8));

  const op = await ops.getOperation(id);
  assert.equal(op?.stage, "done", op?.result_note ?? op?.error_note ?? "");
  assert.match(op?.result_note ?? "", new RegExp(`ID ${s.oldId} → ${s.cedula}, con 2 huellas\\. 2 marcaciones`));
  assert.deepEqual(await codes(id), [
    "GET_DEVICE_STATUS", "GET_USER_INFO", "GET_USER_ID_LIST", "DELETE_USER", "GET_DEVICE_STATUS",
    "SET_USER_INFO", "GET_DEVICE_STATUS", "SET_ENROLL_DATA", "SET_ENROLL_DATA", "GET_DEVICE_STATUS",
  ]);
  const marks = await prisma.attendance_logs.findMany({ where: { dev_id: s.devId, user_id: s.oldId } });
  assert.deepEqual(marks.map((m) => m.employee_id), [s.employeeId, s.employeeId], "las marcaciones pasan a la persona, con su ID original");
  assert.ok(await prisma.device_user_alias.findFirst({ where: { dev_id: s.devId, user_id: s.oldId, employee_id: s.employeeId } }));
  assert.equal(await prisma.users.count({ where: { dev_id: s.devId, user_id: s.oldId } }), 0, "el ID viejo sale de la caché");

  // Una marcación vieja que llega después con el ID viejo también es de la persona.
  const persist = require("../lib/operations/persist") as typeof import("../lib/operations/persist");
  const alias = require("../lib/operations/deviceUserAlias") as typeof import("../lib/operations/deviceUserAlias");
  await persist.insertAttendanceLogs(s.devId, [{ user_id: s.oldId, verify_mode: "1", io_mode: 0, io_time: "20260311080000" }]);
  await alias.resolveLogOwners(s.devId);
  assert.equal((await prisma.attendance_logs.findFirst({ where: { dev_id: s.devId, io_time: "20260311080000" } }))?.employee_id, s.employeeId);
});

test("se detiene SIN borrar: rostro o tarjeta, lectura incompleta, o el ID nuevo ya existe", async () => {
  const face = await setup();
  let { id } = await ops.startChangeUserId(face.devId, { oldUserId: face.oldId, employeeId: face.employeeId, marksFrom: null, actorId: null });
  await step(face.devId, id, status(5, 8));
  await step(face.devId, id, userInfo(face.oldId, [{ backup_number: 12 }]));
  assert.match((await ops.getOperation(id))?.error_note ?? "", /rostro, contraseña o tarjeta.*No se cambió nada/);
  assert.equal((await codes(id)).includes("DELETE_USER"), false);

  const short = await setup();
  ({ id } = await ops.startChangeUserId(short.devId, { oldUserId: short.oldId, employeeId: short.employeeId, marksFrom: null, actorId: null }));
  await step(short.devId, id, status(5, 8));
  await step(short.devId, id, { json: { user_id: short.oldId, user_name: "Juan", enroll_data_array: [{ backup_number: 0, enroll_data: "BIN_1" }] }, bins: [template(0)] });
  assert.match((await ops.getOperation(id))?.error_note ?? "", /trajo 1 huella\(s\) y el servidor conocía 2/);

  const taken = await setup();
  ({ id } = await ops.startChangeUserId(taken.devId, { oldUserId: taken.oldId, employeeId: taken.employeeId, marksFrom: null, actorId: null }));
  await step(taken.devId, id, status(5, 8));
  await step(taken.devId, id, userInfo(taken.oldId));
  await step(taken.devId, id, idList([taken.oldId, taken.cedula]));
  assert.match((await ops.getOperation(id))?.error_note ?? "", new RegExp(`El ID ${taken.cedula} ya existe`));
  assert.equal((await codes(id)).includes("DELETE_USER"), false);
});

test("si el equipo no borró el viejo, no crea nada", async () => {
  const s = await setup();
  const { id } = await ops.startChangeUserId(s.devId, { oldUserId: s.oldId, employeeId: s.employeeId, marksFrom: null, actorId: null });
  await step(s.devId, id, status(5, 8));
  await step(s.devId, id, userInfo(s.oldId));
  await step(s.devId, id, idList([s.oldId]));
  await step(s.devId, id);
  await step(s.devId, id, status(5, 8));
  assert.match((await ops.getOperation(id))?.error_note ?? "", /no borró.*No se cambió nada/);
  assert.equal((await codes(id)).includes("SET_USER_INFO"), false);
});

test("si no se puede crear el ID nuevo, restaura el viejo desde la copia (y no toca las marcaciones)", async () => {
  const s = await setup();
  const { id } = await ops.startChangeUserId(s.devId, { oldUserId: s.oldId, employeeId: s.employeeId, marksFrom: null, actorId: null });
  await step(s.devId, id, status(5, 8));
  await step(s.devId, id, userInfo(s.oldId));
  await step(s.devId, id, idList([s.oldId]));
  await step(s.devId, id);
  await step(s.devId, id, status(4, 6));
  await step(s.devId, id); // SET_USER_INFO nuevo
  await step(s.devId, id, status(4, 6)); // no lo creó
  const restore = await lastCommand(id);
  assert.equal(restore.cmd_code, "SET_USER_INFO");
  assert.equal(JSON.parse(restore.cmd_param ?? "{}").user_id, s.oldId);
  await step(s.devId, id);
  await step(s.devId, id, status(5, 6));
  const fp = await lastCommand(id);
  assert.equal(JSON.parse(fp.cmd_param ?? "{}").user_id, s.oldId);
  await step(s.devId, id);
  await step(s.devId, id);
  await step(s.devId, id, status(5, 8));
  const op = await ops.getOperation(id);
  assert.equal(op?.stage, "error");
  assert.match(op?.error_note ?? "", new RegExp(`se restauró el ID ${s.oldId} con 2 huellas`));
  assert.equal(await prisma.attendance_logs.count({ where: { dev_id: s.devId, user_id: s.oldId, employee_id: { not: null } } }), 0);
});

test("si el equipo se desconecta después de borrar, se reanuda desde la copia", async () => {
  const s = await setup();
  const { id } = await ops.startChangeUserId(s.devId, { oldUserId: s.oldId, employeeId: s.employeeId, marksFrom: "2026-03-10", actorId: null });
  await step(s.devId, id, status(5, 8));
  await step(s.devId, id, userInfo(s.oldId));
  await step(s.devId, id, idList([s.oldId]));
  await step(s.devId, id);
  await step(s.devId, id, status(4, 6)); // borrado; queda enviado SET_USER_INFO
  await db.runAsync(`UPDATE devices SET last_seen_at = ? WHERE dev_id = ?`, [Date.now() - 6 * 60 * 1000, s.devId]);
  await db.runAsync(`UPDATE operations SET updated_at = updated_at - 11 * 60 * 1000 WHERE id = ?`, [id]);
  await advance.sweepStaleOperations();
  assert.match((await ops.getOperation(id))?.error_note ?? "", /Reanudar/);
  await assert.rejects(
    ops.startChangeUserId(s.devId, { oldUserId: s.oldId, employeeId: s.employeeId, marksFrom: null, actorId: null }),
    /se cortó a mitad de camino/
  );

  await db.runAsync(`UPDATE devices SET last_seen_at = ? WHERE dev_id = ?`, [Date.now(), s.devId]);
  const { id: resumed } = await ops.startChangeUserId(s.devId, { oldUserId: s.oldId, employeeId: 0, marksFrom: null, actorId: null, resume: true });
  await step(s.devId, resumed, status(4, 6));
  await step(s.devId, resumed, { ok: false, rc: "ERROR_NO_USER", json: null }); // ni el viejo ni el nuevo: hay que crearlo
  assert.equal((await lastCommand(resumed)).cmd_code, "SET_USER_INFO");
  await step(s.devId, resumed);
  await step(s.devId, resumed, status(5, 6));
  await step(s.devId, resumed);
  await step(s.devId, resumed);
  await step(s.devId, resumed, status(5, 8));
  const op = await ops.getOperation(resumed);
  assert.ok(op?.stage === "done" || op?.stage === "mismatch", op?.error_note ?? "");
  assert.equal(await prisma.attendance_logs.count({ where: { dev_id: s.devId, user_id: s.oldId, employee_id: s.employeeId } }), 2);
});

test("recortar huellas: deja 2 por usuario (prefiere las enroladas ahí), salta administradores y sigue en cadena", async () => {
  const s = await setup();
  // El usuario viejo del setup tiene 2 huellas: no entra. Dos más con 4 y 3, y un admin con 5.
  const add = async (userId: string, privilege: string, slots: number[], physical: number[] = []) => {
    await db.runAsync(`INSERT INTO users (dev_id, user_id, user_name, user_privilege) VALUES (?, ?, 'U', ?)`, [s.devId, userId, privilege]);
    for (const slot of slots) {
      await db.runAsync(`INSERT INTO enroll_data (dev_id, user_id, backup_number, data) VALUES (?, ?, ?, ?)`, [s.devId, userId, slot, template(slot)]);
      const fp = await prisma.employee_fingerprint.create({ data: { employee_id: s.employeeId, template: template(slot) } });
      await prisma.device_fingerprint_slot.create({
        data: { dev_id: s.devId, device_user_id: userId, backup_number: slot, fingerprint_id: fp.id, origin: physical.includes(slot) ? "physical" : "propagated" },
      });
    }
  };
  const A = `61${SEED}`, B = `62${SEED}`, ADMIN = `63${SEED}`;
  await add(A, "USER", [0, 1, 2, 3], [3]);
  await add(B, "USER", [0, 1, 2]);
  await add(ADMIN, "MANAGER", [0, 1, 2, 3, 4]);
  const info = (id: string, slots: number[], privilege = "USER") => ({
    json: { user_id: id, user_name: "U", user_privilege: privilege, enroll_data_array: slots.map((b, i) => ({ backup_number: b, enroll_data: `BIN_${i + 1}` })) },
    bins: slots.map((b) => template(b)),
  });

  const r = await ops.startTrimFingerprints(s.devId, null);
  assert.equal(r.users, 2, "el admin no entra");
  assert.equal(r.extra, 3);
  // A: 4 → 2 (conserva el 3, físico, y el 0).
  await step(s.devId, r.id, status(10, 20));
  await step(s.devId, r.id, info(A, [0, 1, 2, 3]));
  assert.equal((await lastCommand(r.id)).cmd_code, "DELETE_USER");
  await step(s.devId, r.id);
  await step(s.devId, r.id, status(9, 16));
  const create = await lastCommand(r.id);
  assert.deepEqual(JSON.parse(create.cmd_param ?? "{}"), { user_id: A, user_name: "U", user_privilege: "USER" }, "mismo ID");
  await step(s.devId, r.id);
  await step(s.devId, r.id, status(10, 16));
  const pushed = (await ops.getOperationCommands(r.id)).filter((c) => c.cmd_code === "SET_ENROLL_DATA").map((c) => JSON.parse(c.cmd_param ?? "{}").backup_number);
  assert.deepEqual(pushed, [0]);
  await step(s.devId, r.id);
  assert.deepEqual(
    (await ops.getOperationCommands(r.id)).filter((c) => c.cmd_code === "SET_ENROLL_DATA").map((c) => JSON.parse(c.cmd_param ?? "{}").backup_number),
    [0, 3]
  );
  await step(s.devId, r.id);
  await step(s.devId, r.id, status(10, 18));
  const opA = await ops.getOperation(r.id);
  assert.equal(opA?.stage, "done", opA?.error_note ?? "");
  assert.match(opA?.result_note ?? "", new RegExp(`ID ${A}: de 4 a 2 huella`));
  const slotsA = await prisma.device_fingerprint_slot.findMany({ where: { dev_id: s.devId, device_user_id: A }, orderBy: { backup_number: "asc" } });
  assert.deepEqual(slotsA.map((x) => [x.backup_number, x.origin]), [[0, "propagated"], [3, "physical"]]);
  assert.equal(await prisma.enroll_data.count({ where: { dev_id: s.devId, user_id: A } }), 2);

  // B arranca solo, después de A. En el equipo resulta ser administrador: se salta y la cadena termina.
  const next = await prisma.operations.findFirst({ where: { dev_id: s.devId, user_id: B }, orderBy: { id: "desc" } });
  assert.ok(next, "la cadena siguió con B");
  assert.match(next!.label, /Recortar huellas 2\/2/);
  await step(s.devId, next!.id, status(10, 18));
  await step(s.devId, next!.id, info(B, [0, 1, 2], "MANAGER"));
  const opB = await ops.getOperation(next!.id);
  assert.equal(opB?.stage, "done");
  assert.match(opB?.result_note ?? "", /sin cambios.*administrador.*Recorte terminado: 1 usuario\(s\) recortado\(s\), 1 sin cambios, 2 huella\(s\) liberada\(s\)/);
  assert.equal((await ops.getOperationCommands(next!.id)).some((c) => c.cmd_code === "DELETE_USER"), false);
});

test("validaciones antes de empezar: facial, persona fuera del alcance, ID que es la cédula de alguien", async () => {
  const facial = await setup({ firmware: "WS545CW_FP3FC5_BSCS_V2.0.33" });
  await assert.rejects(ops.startChangeUserId(facial.devId, { oldUserId: facial.oldId, employeeId: facial.employeeId, marksFrom: null, actorId: null }), /equipo facial/);

  const s = await setup();
  const outsider = await prisma.employee.create({ data: { national_id: `V-8${++seq}${SEED}`, first_name: "Otra", last_name: P } });
  created.employees.push(outsider.id);
  await assert.rejects(ops.startChangeUserId(s.devId, { oldUserId: s.oldId, employeeId: outsider.id, marksFrom: null, actorId: null }), /no tiene contrato vigente/);
  await assert.rejects(ops.startChangeUserId(s.devId, { oldUserId: s.cedula, employeeId: s.employeeId, marksFrom: null, actorId: null }), /ya tiene la cédula|es la cédula de un empleado/);
});
