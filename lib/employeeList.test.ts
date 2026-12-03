import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  pageWindow,
  paginate,
  parseEmployeeListParams,
  sortEmployees,
  type EmployeeSortRow,
} from "./employeeList";

const row = (id: number, last: string, first: string, extra: Partial<EmployeeSortRow> = {}): EmployeeSortRow => ({
  id,
  last_name: last,
  first_name: first,
  national_id: `V-${id}`,
  status: "active",
  ...extra,
});

test("parámetros: valores por defecto y valores inválidos", () => {
  assert.deepEqual(parseEmployeeListParams({}), { sort: "persona", dir: "asc", page: 1, size: 50 });
  assert.deepEqual(parseEmployeeListParams({ orden: "x", dir: "y", pagina: "-3", por: "37" }), {
    sort: "persona",
    dir: "asc",
    page: 1,
    size: 50,
  });
  assert.deepEqual(parseEmployeeListParams({ orden: "huella", dir: "desc", pagina: "4", por: "100" }), {
    sort: "huella",
    dir: "desc",
    page: 4,
    size: 100,
  });
});

test("persona: sin distinguir mayúsculas ni acentos", () => {
  const rows = [row(1, "Abreu", "Ana"), row(2, "ADAM ROMERO", "JHON"), row(3, "Ávila", "Luis"), row(4, "abad", "Pedro")];
  assert.deepEqual(sortEmployees(rows, "persona", "asc").map((r) => r.id), [4, 1, 2, 3]);
  assert.deepEqual(sortEmployees(rows, "persona", "desc").map((r) => r.id), [3, 2, 1, 4]);
});

test("documento: orden numérico, no de texto", () => {
  const rows = [
    row(1, "A", "A", { national_id: "V-12345678" }),
    row(2, "B", "B", { national_id: "V-9999999" }),
    row(3, "C", "C", { national_id: "E-100" }),
  ];
  assert.deepEqual(sortEmployees(rows, "documento", "asc").map((r) => r.id), [3, 2, 1]);
});

test("empresa: sin contrato al final; empates por nombre", () => {
  const rows = [
    row(1, "Zeta", "A", { companies: ["TIENDAS"] }),
    row(2, "Alfa", "A", { companies: [] }),
    row(3, "Beta", "A", { companies: ["FARMALYDO"] }),
    row(4, "Alfa", "B", { companies: ["TIENDAS"] }),
  ];
  assert.deepEqual(sortEmployees(rows, "empresa", "asc").map((r) => r.id), [3, 4, 1, 2]);
});

test("huella, contrato y estatus", () => {
  const rows = [
    row(1, "A", "A", { fingerprints: 0, companies: [], status: "inactive" }),
    row(2, "B", "B", { fingerprints: 2, companies: ["X"], status: "vacation" }),
    row(3, "C", "C", { fingerprints: 1, companies: ["X"], status: "active" }),
  ];
  assert.deepEqual(sortEmployees(rows, "huella", "asc").map((r) => r.id), [2, 3, 1]);
  // Empates (2 y 3 tienen huella) siempre por nombre ascendente.
  assert.deepEqual(sortEmployees(rows, "huella", "desc").map((r) => r.id), [1, 2, 3]);
  assert.deepEqual(sortEmployees(rows, "contrato", "asc").map((r) => r.id), [2, 3, 1]);
  assert.deepEqual(sortEmployees(rows, "estatus", "asc").map((r) => r.id), [3, 2, 1]);
});

test("paginate ajusta la página al rango", () => {
  assert.deepEqual(paginate(120, 1, 50), { page: 1, pageCount: 3, start: 0, end: 50 });
  assert.deepEqual(paginate(120, 3, 50), { page: 3, pageCount: 3, start: 100, end: 120 });
  assert.deepEqual(paginate(120, 9, 50), { page: 3, pageCount: 3, start: 100, end: 120 });
  assert.deepEqual(paginate(0, 2, 50), { page: 1, pageCount: 1, start: 0, end: 0 });
});

test("pageWindow: primera, última, vecinas y saltos", () => {
  assert.deepEqual(pageWindow(1, 1), [1]);
  assert.deepEqual(pageWindow(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageWindow(10, 20), [1, null, 8, 9, 10, 11, 12, null, 20]);
  // Un hueco de una sola página se muestra como número, no como "…".
  assert.deepEqual(pageWindow(5, 20), [1, 2, 3, 4, 5, 6, 7, null, 20]);
});
