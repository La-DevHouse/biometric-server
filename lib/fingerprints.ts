// Huellas: copia canónica por empleado + registro de procedencia por slot de equipo
// (docs/10-reestructura-dominio-sync.md R9, §4.2). Solo DB — no importa nada de
// lib/operations, así advance.ts puede usarlo sin ciclos.
//
// Hechos de hardware en los que se apoya (docs/05, verificados 2026-09-26):
//   - el slot (backup_number 0–9) es orden de registro de UN equipo, no identidad de dedo;
//   - SET_ENROLL_DATA sobre un slot OCUPADO responde OK y no hace nada → siempre a un slot libre;
//   - SET_ENROLL_DATA NO detecta duplicados → la idempotencia sale de este registro, no del equipo;
//   - GET_USER_INFO trae la forma limpia de 612 B; el user_id va embebido en el offset 608.
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { resolveBinaryRef } from "@/lib/protocol";
import { allocateCopies, deviceCapacity, FAILURE_BACKOFF_MS, type QuotaPerson, type QuotaResult } from "@/lib/fingerprintQuota";

export const MAX_FINGERPRINTS = 10; // slots 0–9 por usuario y equipo (R10)
export const MIN_TEMPLATE_BYTES = 612;

/** Cédula sin prefijo de nacionalidad = device_user_id (docs/09 D4, docs/10 R5). */
export function cedulaDigits(nationalId: string): string {
  return nationalId.replace(/\D/g, "");
}

/** El empleado cuya cédula es este user_id del equipo, o null si no hay ninguno. */
export async function employeeByDeviceUserId(userId: string): Promise<{ id: number } | null> {
  if (!/^\d+$/.test(userId)) return null;
  const rows = await prisma.$queryRaw<{ id: number }[]>(
    Prisma.sql`SELECT id FROM employee WHERE regexp_replace(national_id, '\\D', '', 'g') = ${userId} LIMIT 1`
  );
  return rows[0] ?? null;
}

/** Mapa cédula (solo dígitos) → employee.id, para decidir en lote. */
export async function employeeIdsByCedula(): Promise<Map<string, number>> {
  const rows = await prisma.employee.findMany({ select: { id: true, national_id: true } });
  return new Map(rows.map((r) => [cedulaDigits(r.national_id), r.id]));
}

/** Vincula (dev, user_id=cédula) ↔ empleado si todavía no lo está. Automático por cédula (R5). */
export async function ensureEnrollmentLink(employeeId: number, devId: string, userId: string): Promise<void> {
  const existing = await prisma.employee_device_enrollment.findFirst({
    where: { dev_id: devId, device_user_id: userId, status: "active" },
    select: { employee_id: true },
  });
  if (existing) return;
  await prisma.employee_device_enrollment.create({
    data: { employee_id: employeeId, dev_id: devId, device_user_id: userId, status: "active" },
  });
}

interface EnrollEntry {
  backup_number: number;
  enroll_data?: unknown;
}

export interface IngestResult {
  employeeId: number | null; // null = cédula desconocida (va a la vista de desajustes, no se ingiere)
  newFingerprintIds: number[]; // huellas físicas nuevas (nunca vistas) — disparan propagación
  slots: number[]; // slots de huella que el equipo reporta para este usuario
}

/**
 * Incorpora lo que un GET_USER_INFO reporta para (devId, user_id):
 *  - vincula al empleado por cédula (si existe);
 *  - cada slot 0–9 que el registro de procedencia no conoce = huella enrolada
 *    físicamente → copia canónica nueva + slot `physical`;
 *  - un slot ya conocido (físico o propagado por nosotros) solo se marca visto —
 *    así una copia propagada nunca vuelve como "huella nueva" (evita el
 *    ida-y-vuelta entre equipos);
 *  - slots del registro que el equipo ya no reporta se borran del registro,
 *    SOLO si el equipo reportó al menos una huella (un array vacío puede ser el
 *    estado transitorio del reindexado de SET_USER_INFO — docs/05).
 */
export async function ingestUserInfo(
  devId: string,
  info: { user_id?: string; enroll_data_array?: EnrollEntry[] },
  binaries: Buffer[]
): Promise<IngestResult> {
  const userId = info.user_id ? String(info.user_id) : null;
  const entries = (info.enroll_data_array ?? []).filter((e) => e.backup_number >= 0 && e.backup_number < MAX_FINGERPRINTS);
  const slots = entries.map((e) => e.backup_number);
  if (!userId) return { employeeId: null, newFingerprintIds: [], slots };

  const employee = await employeeByDeviceUserId(userId);
  if (!employee) return { employeeId: null, newFingerprintIds: [], slots };
  await ensureEnrollmentLink(employee.id, devId, userId);

  const known = await prisma.device_fingerprint_slot.findMany({ where: { dev_id: devId, device_user_id: userId } });
  const knownBySlot = new Map(known.map((k) => [k.backup_number, k]));
  const now = new Date();
  const newFingerprintIds: number[] = [];

  for (const entry of entries) {
    const slot = knownBySlot.get(entry.backup_number);
    if (slot) {
      await prisma.device_fingerprint_slot.update({
        where: { id: slot.id },
        data: { state: "present", last_seen_at: now, last_error: null },
      });
      continue;
    }
    const template = resolveBinaryRef(entry.enroll_data, binaries);
    if (!template || template.length < MIN_TEMPLATE_BYTES) continue; // no se puede propagar algo incompleto
    const fp = await prisma.employee_fingerprint.create({
      data: {
        employee_id: employee.id,
        template: new Uint8Array(template),
        source_dev_id: devId,
        source_backup_number: entry.backup_number,
      },
    });
    await prisma.device_fingerprint_slot.create({
      data: {
        dev_id: devId,
        device_user_id: userId,
        backup_number: entry.backup_number,
        fingerprint_id: fp.id,
        origin: "physical",
        state: "present",
        last_seen_at: now,
      },
    });
    newFingerprintIds.push(fp.id);
  }

  if (entries.length > 0) {
    const reported = new Set(slots);
    const gone = known.filter((k) => !reported.has(k.backup_number)).map((k) => k.id);
    if (gone.length) await prisma.device_fingerprint_slot.deleteMany({ where: { id: { in: gone } } });
  }

  return { employeeId: employee.id, newFingerprintIds, slots };
}

/**
 * Huellas que ya están en la caché del equipo (enroll_data, forma limpia de
 * GET_USER_INFO) de usuarios que son la cédula de un empleado, pero sin registro
 * de procedencia: se ingieren desde ahí, sin volver a preguntarle al equipo.
 *
 * Por qué existe (visto en producción 2026-10-18, equipo 2023054246): "Sincronizar
 * lista de usuarios" leía a todos y llenaba la caché sin ingerir; después el
 * reconciliador los daba por conocidos (selectUsersToRead) y, con los contadores
 * quietos, ni leía el equipo → 13 empleados quedaban "Sin huella" teniendo su
 * huella en el equipo. Se pasan TODOS los slots en caché de cada usuario (no solo
 * los nuevos): ingestUserInfo borra del registro los slots que no se le reportan.
 * Devuelve los empleados que quedaron con huellas nuevas (para propagarlas).
 */
export async function ingestCachedFingerprints(devId: string): Promise<number[]> {
  const rows = await prisma.$queryRaw<{ user_id: string; backup_number: number; data: Uint8Array }[]>(Prisma.sql`
    SELECT ed.user_id, ed.backup_number, ed.data
      FROM enroll_data ed
     WHERE ed.dev_id = ${devId} AND ed.backup_number BETWEEN 0 AND ${MAX_FINGERPRINTS - 1}
       AND ed.user_id IN (
         SELECT c.user_id FROM enroll_data c
          WHERE c.dev_id = ${devId} AND c.backup_number BETWEEN 0 AND ${MAX_FINGERPRINTS - 1}
            AND length(c.data) >= ${MIN_TEMPLATE_BYTES}
            AND NOT EXISTS (SELECT 1 FROM device_fingerprint_slot s
                             WHERE s.dev_id = c.dev_id AND s.device_user_id = c.user_id AND s.backup_number = c.backup_number)
            AND EXISTS (SELECT 1 FROM employee e WHERE regexp_replace(e.national_id, '\\D', '', 'g') = c.user_id)
       )
     ORDER BY ed.user_id, ed.backup_number`);
  const byUser = new Map<string, typeof rows>();
  for (const r of rows) byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), r]);

  const withNew: number[] = [];
  for (const [userId, slots] of byUser) {
    const info = {
      user_id: userId,
      enroll_data_array: slots.map((s, i) => ({ backup_number: s.backup_number, enroll_data: `BIN_${i + 1}` })),
    };
    const res = await ingestUserInfo(devId, info, slots.map((s) => Buffer.from(s.data)));
    if (res.employeeId !== null && res.newFingerprintIds.length > 0) withNew.push(res.employeeId);
  }
  return withNew;
}

/** Las huellas que deberían estar en cada equipo del alcance: las 10 activas más antiguas (R10 / O8). */
export async function desiredFingerprints(employeeId: number) {
  return prisma.employee_fingerprint.findMany({
    where: { employee_id: employeeId, status: "active" },
    orderBy: [{ captured_at: "asc" }, { id: "asc" }],
    take: MAX_FINGERPRINTS,
    select: { id: true, template: true, captured_at: true },
  });
}

/**
 * desiredFingerprints para muchas personas en UNA consulta: por empleado, los ids
 * de sus 10 huellas activas más antiguas (mismo orden) y cuántas activas tiene en
 * total (para la alerta de R10). Quien no tiene huellas no aparece en el mapa.
 */
export async function desiredFingerprintIdsMany(
  employeeIds: number[]
): Promise<Map<number, { ids: number[]; total: number }>> {
  const out = new Map<number, { ids: number[]; total: number }>();
  if (employeeIds.length === 0) return out;
  const rows = await prisma.$queryRaw<{ id: number; employee_id: number; total: number }[]>(Prisma.sql`
    SELECT id, employee_id, total::int AS total FROM (
      SELECT id, employee_id,
             row_number() OVER (PARTITION BY employee_id ORDER BY captured_at ASC, id ASC) AS rn,
             count(*)     OVER (PARTITION BY employee_id) AS total
        FROM employee_fingerprint
       WHERE status = 'active' AND employee_id = ANY(${employeeIds}::int[])
    ) t
     WHERE rn <= ${MAX_FINGERPRINTS}
     ORDER BY employee_id, rn`);
  for (const r of rows) {
    const entry = out.get(r.employee_id) ?? { ids: [], total: r.total };
    entry.ids.push(r.id);
    out.set(r.employee_id, entry);
  }
  return out;
}

/** Cuántas huellas activas tiene la persona más allá del límite de 10 (para la alerta de R10). */
export async function fingerprintOverflow(employeeId: number): Promise<number> {
  const n = await prisma.employee_fingerprint.count({ where: { employee_id: employeeId, status: "active" } });
  return Math.max(0, n - MAX_FINGERPRINTS);
}

/**
 * Qué huellas copiar a este equipo para estas personas (regla en lib/fingerprintQuota):
 * hasta 2 por persona contando las que ya tiene ahí, una primero a quien no tiene
 * ninguna, la segunda solo con la reserva del 10 % libre, y sin repetir por 24 h una
 * copia que el equipo no aceptó. `fpCount`: el total de huellas del equipo recién
 * leído; si no se pasa, el último que se leyó.
 */
export async function copyPlanForDevice(
  devId: string,
  people: Array<{ employeeId: number; cedula: string }>,
  fpCount?: number | null
): Promise<QuotaResult & { fpCount: number; capacity: number }> {
  const capacity = deviceCapacity();
  const fp =
    fpCount ??
    Number((await prisma.devices.findUnique({ where: { dev_id: devId }, select: { stat_fp_count: true } }))?.stat_fp_count ?? 0);
  if (people.length === 0) return { copies: new Map(), leftWithout: [], fpAfter: fp, fpCount: fp, capacity };

  const ids = people.map((p) => p.employeeId);
  const cedulas = people.map((p) => p.cedula);
  const [canonical, slots, failures] = await Promise.all([
    prisma.employee_fingerprint.findMany({
      where: { employee_id: { in: ids }, status: "active" },
      orderBy: [{ captured_at: "asc" }, { id: "asc" }],
      select: { id: true, employee_id: true, source_dev_id: true },
    }),
    prisma.device_fingerprint_slot.findMany({
      where: { dev_id: devId, device_user_id: { in: cedulas } },
      select: { device_user_id: true, fingerprint_id: true, fingerprint: { select: { source_dev_id: true } } },
    }),
    prisma.fingerprint_copy_failure.findMany({
      where: { dev_id: devId, device_user_id: { in: cedulas }, failed_at: { gt: new Date(Date.now() - FAILURE_BACKOFF_MS) } },
      select: { device_user_id: true, fingerprint_id: true },
    }),
  ]);
  const failed = new Set(failures.map((f) => `${f.device_user_id}|${f.fingerprint_id}`));

  const quota: QuotaPerson[] = people.map((p) => {
    const mine = slots.filter((s) => s.device_user_id === p.cedula);
    const present = new Set(mine.map((s) => s.fingerprint_id).filter((x): x is number => x != null));
    return {
      employeeId: p.employeeId,
      have: mine.length,
      presentSources: mine.map((s) => s.fingerprint?.source_dev_id ?? null),
      candidates: canonical
        .filter((f) => f.employee_id === p.employeeId && !present.has(f.id) && !failed.has(`${p.cedula}|${f.id}`))
        .map((f) => ({ id: f.id, source: f.source_dev_id })),
    };
  });
  return { ...allocateCopies(quota, fp, capacity), fpCount: fp, capacity };
}

/** Copias que el equipo no aceptó: no se reintentan por 24 h. */
export async function recordCopyFailures(
  devId: string,
  failures: Array<{ userId: string; fingerprintId: number; reason: string }>
): Promise<void> {
  for (const f of failures) {
    await prisma.fingerprint_copy_failure.upsert({
      where: { dev_id_device_user_id_fingerprint_id: { dev_id: devId, device_user_id: f.userId, fingerprint_id: f.fingerprintId } },
      create: { dev_id: devId, device_user_id: f.userId, fingerprint_id: f.fingerprintId, reason: f.reason },
      update: { reason: f.reason, failed_at: new Date() },
    });
  }
}

/** Primer slot 0–9 que no está en uso, o null si están los 10 ocupados. */
export function freeSlot(used: Iterable<number>): number | null {
  const taken = new Set(used);
  for (let i = 0; i < MAX_FINGERPRINTS; i++) if (!taken.has(i)) return i;
  return null;
}

/** Slots ocupados de (dev, user) según el registro de procedencia. */
export async function usedSlots(devId: string, userId: string): Promise<number[]> {
  const rows = await prisma.device_fingerprint_slot.findMany({
    where: { dev_id: devId, device_user_id: userId },
    select: { backup_number: true },
  });
  return rows.map((r) => r.backup_number);
}

/** Registra una copia escrita por el sistema, ya verificada releyendo el equipo. */
export async function recordPropagatedSlot(
  devId: string,
  userId: string,
  backupNumber: number,
  fingerprintId: number
): Promise<void> {
  await prisma.device_fingerprint_slot.upsert({
    where: { dev_id_device_user_id_backup_number: { dev_id: devId, device_user_id: userId, backup_number: backupNumber } },
    create: {
      dev_id: devId,
      device_user_id: userId,
      backup_number: backupNumber,
      fingerprint_id: fingerprintId,
      origin: "propagated",
      state: "present",
      last_seen_at: new Date(),
    },
    update: { fingerprint_id: fingerprintId, origin: "propagated", state: "present", last_seen_at: new Date(), last_error: null },
  });
}

/** La plantilla con el user_id embebido (offset 608, uint32 LE) cambiado al del destino — docs/05. */
export function patchTemplateUserId(template: Uint8Array, userId: string): Buffer {
  const n = Number(userId);
  if (!Number.isInteger(n) || n < 0 || n > 0xffffffff) {
    throw new Error(`El ID "${userId}" no es un entero de 4 bytes — no se puede embeber en la huella.`);
  }
  const patched = Buffer.from(template);
  patched.writeUInt32LE(n, 608);
  return patched;
}
