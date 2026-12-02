// Equivalencia "en este equipo, el ID X es esta persona" (device_user_alias) y de quién
// es cada marcación. Las marcaciones se asignan con attendance_logs.employee_id, sin
// reescribir el ID registrado: (dev_id, user_id, io_time) es la clave natural, y una
// relectura del equipo (que conserva el ID viejo en su memoria) las volvería a traer.
// La asistencia, los reportes y el export dan prioridad a employee_id (lib/companyAttendance).
import { prisma, runAsync, getAsync } from "@/lib/db";
import { writeAudit } from "@/lib/audit";

/**
 * De quién es cada marcación de este equipo que todavía no tiene persona: por cédula
 * (user_id = cédula, docs/10 §4.6) o por una equivalencia guardada (Cambiar ID).
 */
export async function resolveLogOwners(devId: string): Promise<void> {
  await runAsync(
    `UPDATE attendance_logs al SET employee_id = e.id
       FROM employee e
      WHERE al.dev_id = ? AND al.employee_id IS NULL
        AND regexp_replace(e.national_id, '\\D', '', 'g') = al.user_id`,
    [devId]
  );
  await runAsync(
    `UPDATE attendance_logs al SET employee_id = a.employee_id
       FROM device_user_alias a
      WHERE al.dev_id = ? AND al.employee_id IS NULL
        AND a.dev_id = al.dev_id AND a.user_id = al.user_id
        AND (a.from_date IS NULL OR al.io_time >= to_char(a.from_date, 'YYYYMMDD'))`,
    [devId]
  );
}

/** Las marcaciones sin persona de un ID de este equipo: cuántas y entre qué fechas. */
export async function unassignedMarks(devId: string, userId: string): Promise<{ count: number; first: string | null; last: string | null }> {
  const r = await getAsync<{ n: number; first: string | null; last: string | null }>(
    `SELECT count(*)::int AS n, min(io_time) AS first, max(io_time) AS last
       FROM attendance_logs WHERE dev_id = ? AND user_id = ? AND employee_id IS NULL`,
    [devId, userId]
  );
  return { count: Number(r?.n ?? 0), first: r?.first ?? null, last: r?.last ?? null };
}

const ymd = (ioTime: string) => `${ioTime.slice(0, 4)}-${ioTime.slice(4, 6)}-${ioTime.slice(6, 8)}`;

/**
 * Guarda la equivalencia y le asigna a la persona las marcaciones de ese ID (desde
 * `from`, "YYYY-MM-DD"; null = todas). Después recalcula su asistencia en ese período
 * (en segundo plano: el cálculo nocturno solo cubre los últimos 35 días).
 */
export async function assignDeviceUserMarks(input: {
  devId: string;
  userId: string;
  employeeId: number;
  from: string | null;
  actorId: number | null;
}): Promise<{ assigned: number; recompute: boolean }> {
  const fromDate = input.from ? new Date(`${input.from}T00:00:00Z`) : null;
  await prisma.device_user_alias.upsert({
    where: { dev_id_user_id: { dev_id: input.devId, user_id: input.userId } },
    create: { dev_id: input.devId, user_id: input.userId, employee_id: input.employeeId, from_date: fromDate, actor_app_user_id: input.actorId },
    update: { employee_id: input.employeeId, from_date: fromDate, actor_app_user_id: input.actorId },
  });
  const range = await getAsync<{ first: string | null; last: string | null }>(
    `SELECT min(io_time) AS first, max(io_time) AS last FROM attendance_logs
      WHERE dev_id = ? AND user_id = ? AND employee_id IS NULL AND (?::text IS NULL OR io_time >= ?)`,
    [input.devId, input.userId, input.from?.replace(/-/g, "") ?? null, input.from?.replace(/-/g, "") ?? null]
  );
  const { changes } = await runAsync(
    `UPDATE attendance_logs SET employee_id = ?
      WHERE dev_id = ? AND user_id = ? AND employee_id IS NULL AND (?::text IS NULL OR io_time >= ?)`,
    [input.employeeId, input.devId, input.userId, input.from?.replace(/-/g, "") ?? null, input.from?.replace(/-/g, "") ?? null]
  );
  await writeAudit({
    actorId: input.actorId,
    action: "device_user.alias",
    entityType: "devices",
    entityId: input.devId,
    after: { user_id: input.userId, employee_id: input.employeeId, from: input.from, marks: changes },
  });

  const recompute = changes > 0 && !!range?.first && !!range.last;
  if (recompute) void recomputeEmployee(input.employeeId, ymd(range!.first!), ymd(range!.last!));
  return { assigned: changes, recompute };
}

/** Recalcula la asistencia de las empresas de la persona en ese período (hasta 366 días). */
async function recomputeEmployee(employeeId: number, from: string, to: string): Promise<void> {
  try {
    const { computeCompanyAttendance } = await import("@/lib/attendance/engine");
    const { addDays } = await import("@/lib/attendance/compute");
    const start = from < addDays(to, -366) ? addDays(to, -366) : from;
    const companies = await prisma.employment.findMany({ where: { employee_id: employeeId }, select: { company_id: true }, distinct: ["company_id"] });
    for (const c of companies) await computeCompanyAttendance(c.company_id, start, to);
  } catch (e) {
    console.error("[cambiar ID] no se pudo recalcular la asistencia de", employeeId, e);
  }
}
