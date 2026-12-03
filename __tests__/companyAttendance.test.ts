import { test, after } from "node:test";
import { strict as assert } from "node:assert";

// Mismo arreglo que scope.test.ts: apuntar a la base de tests ANTES del require().
{
  const base =
    process.env.DATABASE_URL ??
    "postgresql://biometric:biometric@localhost:55432/biometric?schema=public";
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ?? base.replace(/(\/\/[^/]+\/)[^/?]+/, "$1biometric_test");
}

const db = require("../lib/db") as typeof import("../lib/db");
const ca = require("../lib/companyAttendance") as typeof import("../lib/companyAttendance");
const { prisma } = db;

const P = `CATT_${Date.now()}_`;
// Cédulas únicas por corrida para no chocar con otros datos de la base de tests.
const SEED = String(Date.now() % 1_000_000).padStart(6, "0");
const ced = (n: number) => `8${n}${SEED}`;
const created = { groups: [] as number[], companies: [] as number[], employees: [] as number[], devices: [] as string[] };

async function group(shared: boolean) {
  const g = await prisma.company_group.create({ data: { name: P + "G", shared_employees: shared } });
  created.groups.push(g.id);
  return g.id;
}

async function company(name: string, groupId: number | null = null) {
  const c = await prisma.client_company.create({
    data: { name: P + name, tax_id: "J-00000000-0", group_id: groupId, sites: { create: { name: name + " Principal" } } },
    include: { sites: true },
  });
  created.companies.push(c.id);
  return { id: c.id, siteId: c.sites[0].id };
}

async function device(name: string, siteId: number | null) {
  const id = P + name;
  await prisma.devices.create({ data: { dev_id: id, site_id: siteId } });
  created.devices.push(id);
  return id;
}

async function employee(cedula: string) {
  const e = await prisma.employee.create({ data: { national_id: `V-${cedula}`, first_name: "Test", last_name: P } });
  created.employees.push(e.id);
  return e.id;
}

async function contract(employeeId: number, companyId: number, start: string, end: string | null = null) {
  await prisma.employment.create({
    data: {
      employee_id: employeeId,
      company_id: companyId,
      start_date: new Date(`${start}T00:00:00Z`),
      end_date: end ? new Date(`${end}T00:00:00Z`) : null,
      status: end ? "inactive" : "active",
    },
  });
}

async function mark(devId: string, userId: string, ioTime: string) {
  await db.runAsync(`INSERT INTO attendance_logs (dev_id, user_id, io_time) VALUES (?, ?, ?)`, [devId, userId, ioTime]);
}

after(async () => {
  await prisma.attendance_logs.deleteMany({ where: { dev_id: { in: created.devices } } });
  await prisma.employment.deleteMany({ where: { employee_id: { in: created.employees } } });
  await prisma.employee.deleteMany({ where: { id: { in: created.employees } } });
  await prisma.devices.deleteMany({ where: { dev_id: { in: created.devices } } });
  await prisma.client_company.deleteMany({ where: { id: { in: created.companies } } });
  await prisma.company_group.deleteMany({ where: { id: { in: created.groups } } });
  await prisma.$disconnect();
  await db.closeDb();
});

test("companyAttendance: por contrato, dentro de su período, en todo el alcance del grupo", async () => {
  const g = await group(true);
  const A = await company("A", g);
  const B = await company("B", g);
  const devA = await device("devA", A.siteId);
  const devB = await device("devB", B.siteId);

  const ana = ced(1); // contrato con A desde el 10/09, sin fin
  const beto = ced(2); // contrato con A del 01/09 al 15/09 (baja)
  const caro = ced(3); // contrato solo con B
  await contract(await employee(ana), A.id, "2026-09-10");
  await contract(await employee(beto), A.id, "2026-09-01", "2026-09-15");
  await contract(await employee(caro), B.id, "2026-09-01");

  await mark(devA, ana, "20260909080000"); // antes del inicio → fuera
  await mark(devA, ana, "20260910080000"); // primer día → dentro
  await mark(devB, ana, "20260911080000"); // en la otra empresa del grupo → dentro (R3)
  await mark(devA, beto, "20260915170000"); // último día → dentro
  await mark(devA, beto, "20260916080000"); // después de la baja → fuera
  await mark(devA, caro, "20260911090000"); // sin contrato con A → fuera de A
  await mark(devA, "999", "20260911100000"); // ID sin empleado → nunca

  const rowsA = await ca.companyAttendance(A.id, { order: "asc" });
  assert.deepEqual(
    rowsA.map((r) => `${r.user_id}@${r.io_time}`),
    [`${ana}@20260910080000`, `${ana}@20260911080000`, `${beto}@20260915170000`]
  );
  assert.equal(rowsA[1].site_name, "B Principal", "la sede es donde marcó");

  const rowsB = await ca.companyAttendance(B.id, { order: "asc" });
  assert.deepEqual(rowsB.map((r) => r.user_id), [caro], "B solo ve a quien tiene contrato con B");

  // Filtros: sede y rango.
  const onlyB = await ca.companyAttendance(A.id, { siteId: B.siteId });
  assert.deepEqual(onlyB.map((r) => r.io_time), ["20260911080000"]);
  const range = await ca.companyAttendance(A.id, { from: "2026-09-11", to: "2026-09-15", order: "asc" });
  assert.deepEqual(range.map((r) => r.io_time), ["20260911080000", "20260915170000"]);

  // Orden por defecto: más reciente primero; y el límite.
  const desc = await ca.companyAttendance(A.id, { limit: 1 });
  assert.equal(desc[0].io_time, "20260915170000");

  // Sedes para el filtro: las propias y las del grupo que comparte.
  const sites = await ca.companyAttendanceSites(A.id);
  assert.deepEqual(sites.map((s) => s.id).sort(), [A.siteId, B.siteId].sort());
});

test("companyAttendance: una sola persona y la empresa donde marcó (Reunión 4, H-01/H-03)", async () => {
  const g = await group(true);
  const A = await company("PA", g);
  const B = await company("PB", g);
  const devA = await device("pdevA", A.siteId);
  const devB = await device("pdevB", B.siteId);
  const dani = ced(41);
  const eva = ced(42);
  const daniId = await employee(dani);
  await contract(daniId, A.id, "2026-09-01");
  await contract(await employee(eva), A.id, "2026-09-01");

  await mark(devA, dani, "20260910080000");
  await mark(devB, dani, "20260911080000"); // en la otra empresa del grupo
  await mark(devA, dani, "20260911080100"); // repetida (< 3 min) → no sale
  await mark(devA, eva, "20260910081500");
  await mark(devA, "777", "20260910090000"); // ID sin empleado

  const only = await ca.companyAttendanceView(A.id, { employeeId: daniId, order: "asc" });
  assert.deepEqual(only.map((r) => r.io_time), ["20260910080000", "20260911080000"], "solo Dani, sin repetidas ni IDs sueltos");
  assert.deepEqual(
    only.map((r) => [r.site_company_id, r.site_company_name]),
    [
      [A.id, P + "PA"],
      [B.id, P + "PB"],
    ],
    "cada marcación trae la empresa del equipo donde se hizo"
  );
  assert.equal(await ca.companyAttendanceHiddenCount(A.id, { employeeId: daniId }), 1, "la repetida es de Dani");
  assert.equal((await ca.companyAttendance(A.id, { employeeId: daniId })).length, 2, "el export filtra igual");
  assert.equal((await ca.companyAttendanceView(A.id, {})).length, 4, "sin filtro: Dani (2), Eva y el ID suelto");

  const people = await ca.companyAttendancePeople(A.id);
  assert.deepEqual(people.map((p) => p.hint).sort(), [`V-${dani}`, `V-${eva}`].sort());
});

test("companyAttendance: si el grupo no comparte empleados, solo cuentan los equipos propios", async () => {
  const g = await group(false);
  const A = await company("NA", g);
  const B = await company("NB", g);
  const devA = await device("ndevA", A.siteId);
  const devB = await device("ndevB", B.siteId);
  const dani = ced(4);
  await contract(await employee(dani), A.id, "2026-09-01");
  await mark(devA, dani, "20260910080000");
  await mark(devB, dani, "20260910170000");

  const rows = await ca.companyAttendance(A.id);
  assert.deepEqual(rows.map((r) => r.io_time), ["20260910080000"]);
  assert.deepEqual((await ca.companyAttendanceSites(A.id)).map((s) => s.id), [A.siteId]);
});

test("companyAttendance: repetidas a menos de 3 min de la anterior (cualquier equipo) no se muestran ni exportan", async () => {
  const A = await company("DD");
  const dev1 = await device("dd1", A.siteId);
  const dev2 = await device("dd2", A.siteId);
  const eva = ced(5);
  const eId = await employee(eva);
  await contract(eId, A.id, "2026-09-01");

  await mark(dev1, eva, "20260910080000"); // entrada
  await mark(dev1, eva, "20260910080130"); // la repite 1:30 después → fuera
  await mark(dev2, eva, "20260910080130"); // misma hora en el otro equipo de la sede → fuera
  await mark(dev1, eva, "20260910080400"); // 2:30 después de la anterior: ráfaga encadenada → fuera
  await mark(dev2, eva, "20260910170000"); // salida → dentro
  await mark(dev2, eva, "20260910170300"); // justo 3:00 después → dentro (la ventana es "menos de")

  const rows = await ca.companyAttendance(A.id, { order: "asc" });
  assert.deepEqual(
    rows.map((r) => r.io_time),
    ["20260910080000", "20260910170000", "20260910170300"]
  );
  assert.equal(await ca.companyAttendanceHiddenCount(A.id), 3);

  // Con el límite de la vista (más reciente primero) la ventana se aplica antes de cortar.
  const top = await ca.companyAttendance(A.id, { limit: 2 });
  assert.deepEqual(top.map((r) => r.io_time), ["20260910170300", "20260910170000"]);

  // ATTENDANCE_DEDUP_SECONDS=0 la apaga.
  const prev = process.env.ATTENDANCE_DEDUP_SECONDS;
  process.env.ATTENDANCE_DEDUP_SECONDS = "0";
  try {
    assert.equal((await ca.companyAttendance(A.id)).length, 6);
  } finally {
    if (prev === undefined) delete process.env.ATTENDANCE_DEDUP_SECONDS;
    else process.env.ATTENDANCE_DEDUP_SECONDS = prev;
  }
});

test("companyAttendance: dos personas con los mismos dígitos de cédula no duplican la marcación", async () => {
  const A = await company("CC");
  const dev = await device("cc1", A.siteId);
  const digits = ced(6);
  const v = await employee(digits); // V-<digits>
  const e = await prisma.employee.create({ data: { national_id: `E-${digits}`, first_name: "Otra", last_name: P } });
  created.employees.push(e.id);
  await contract(v, A.id, "2026-09-01");
  await contract(e.id, A.id, "2026-09-01");
  await mark(dev, digits, "20260910080000");

  const rows = await ca.companyAttendance(A.id);
  assert.equal(rows.length, 1);
});

test("IDs de equipo sin empleado: se detectan y, asignados solo para esa consulta, salen como de esa persona", async () => {
  const A = await company("AL");
  const dev = await device("al1", A.siteId);
  const fer = ced(7);
  const ferId = await employee(fer);
  await contract(ferId, A.id, "2026-09-01");

  await mark(dev, fer, "20260910080000"); // con cédula → normal
  await mark(dev, "4471", "20260910080100"); // ID viejo, no es cédula de nadie
  await mark(dev, "4471", "20260910170000");
  await mark(dev, "4471", "20260801080000"); // fuera del rango pedido

  const range = { from: "2026-09-01", to: "2026-09-30" };
  const unmatched = await ca.companyUnmatchedDeviceUsers(A.id, range);
  assert.deepEqual(
    unmatched.map((u) => ({ dev: u.dev_id, id: u.user_id, n: u.marks, first: u.first_io_time, last: u.last_io_time })),
    [{ dev, id: "4471", n: 2, first: "20260910080100", last: "20260910170000" }]
  );
  assert.deepEqual((await ca.companyAttendance(A.id, { ...range, order: "asc" })).map((r) => r.user_id), [fer]);

  // Asignado a Fer en esta consulta: sus marcaciones salen como de Fer (la de 1 min
  // después de la suya propia cuenta para la ventana de repetidas).
  const assign = [{ dev_id: dev, user_id: "4471", employee_id: ferId }];
  const rows = await ca.companyAttendance(A.id, { ...range, order: "asc", assign });
  assert.deepEqual(
    rows.map((r) => `${r.employee_id}@${r.io_time}`),
    [`${ferId}@20260910080000`, `${ferId}@20260910170000`]
  );
  assert.equal(await ca.companyAttendanceHiddenCount(A.id, { ...range, assign }), 1);

  // No se guarda nada: sin la asignación, todo vuelve a como estaba.
  assert.deepEqual((await ca.companyAttendance(A.id, { ...range, order: "asc" })).map((r) => r.user_id), [fer]);
  assert.equal((await ca.companyUnmatchedDeviceUsers(A.id, range)).length, 1);
});

test("vista: incluye las marcaciones de IDs sin empleado (con su ID); el export no", async () => {
  const A = await company("VW");
  const dev = await device("vw1", A.siteId);
  const gil = ced(8);
  const gilId = await employee(gil);
  await contract(gilId, A.id, "2026-09-01");
  await db.runAsync(`INSERT INTO users (dev_id, user_id, user_name) VALUES (?, ?, ?)`, [dev, "31056872", "jhon adam"]);

  await mark(dev, gil, "20260910080000");
  await mark(dev, "31056872", "20260910090000");
  await mark(dev, "31056872", "20260910090100"); // repetida del mismo ID → oculta
  await mark(dev, "5", "20260910090030"); // otro ID: no es repetida de 31056872

  const view = await ca.companyAttendanceView(A.id, { order: "asc" });
  assert.deepEqual(
    view.map((r) => ({ id: r.user_id, emp: r.employee_id, name: r.device_user_name ?? r.last_name })),
    [
      { id: gil, emp: gilId, name: P },
      { id: "31056872", emp: null, name: "jhon adam" },
      { id: "5", emp: null, name: null },
    ]
  );
  assert.equal(await ca.companyAttendanceHiddenCount(A.id, { withUnmatched: true }), 1);
  assert.deepEqual((await ca.companyAttendance(A.id)).map((r) => r.user_id), [gil], "el export solo lleva empleados");
  await db.runAsync(`DELETE FROM users WHERE dev_id = ?`, [dev]);
});

test("historial de sede: mover un equipo de empresa no se lleva sus marcaciones viejas", async () => {
  const A = await company("HA");
  const B = await company("HB");
  const dev = P + "hist1";
  // Sin sede al principio (como un equipo recién conectado): marca igual.
  await prisma.devices.create({ data: { dev_id: dev } });
  created.devices.push(dev);
  const ines = ced(9);
  const iId = await employee(ines);
  await contract(iId, A.id, "2026-01-01"); // contrato con las dos empresas
  await contract(iId, B.id, "2026-01-01");

  await mark(dev, ines, "20260905080000"); // marcó mientras estaba "pendiente de asignar"
  await prisma.devices.update({ where: { dev_id: dev }, data: { site_id: A.siteId } }); // primera sede: desde siempre
  await mark(dev, ines, "20260910080000");

  const a1 = await ca.companyAttendance(A.id, { order: "asc" });
  assert.deepEqual(a1.map((r) => r.io_time), ["20260905080000", "20260910080000"], "la primera empresa se queda lo de antes");

  // Se mueve a B "ahora": lo de antes queda en A, lo nuevo va a B.
  await prisma.devices.update({ where: { dev_id: dev }, data: { site_id: B.siteId } });
  await mark(dev, ines, "20300101080000"); // después del movimiento
  assert.deepEqual((await ca.companyAttendance(A.id, { order: "asc" })).map((r) => r.io_time), ["20260905080000", "20260910080000"]);
  assert.deepEqual((await ca.companyAttendance(B.id, { order: "asc" })).map((r) => r.io_time), ["20300101080000"]);
  assert.equal((await ca.companyAttendance(B.id))[0].site_name, "HB Principal", "la sede es la de ese momento");

  // Re-guardar la misma sede no abre otro período.
  await prisma.devices.update({ where: { dev_id: dev }, data: { site_id: B.siteId } });
  assert.equal(await prisma.device_site_assignment.count({ where: { dev_id: dev } }), 2);

  // Sin sede: lo que marque no es de nadie.
  await prisma.devices.update({ where: { dev_id: dev }, data: { site_id: null } });
  await mark(dev, ines, "20310101080000");
  assert.ok(!(await ca.companyAttendance(B.id)).some((r) => r.io_time === "20310101080000"));
});
