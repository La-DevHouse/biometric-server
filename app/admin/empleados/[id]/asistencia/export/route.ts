import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { allow } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { employeeAttendanceDays } from "@/lib/attendance/queries";
import { buildDaysXlsx, reportFileName } from "@/lib/export/reports";

const YMD = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 366;

function bad(message: string, status = 400) {
  return new NextResponse(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/**
 * GET /admin/empleados/[id]/asistencia/export?from=YYYY-MM-DD&to=YYYY-MM-DD
 * La asistencia por día de una persona en .xlsx (Reunión 4, H-09): lo mismo que la
 * pestaña Asistencia de su ficha, en todas sus empresas del alcance de la cuenta
 * (docs/18). Es lo que se manda cuando una empresa pide la asistencia de alguien.
 * Queda en la auditoría.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return bad("Persona inválida.");
  const g = await allow({ employee: id });
  if (!g.ok) return bad("No encontrado.", 404);
  const access = g.access;

  const sp = req.nextUrl.searchParams;
  const from = sp.get("from") ?? "";
  const to = sp.get("to") ?? "";
  if (!YMD.test(from) || !YMD.test(to)) return bad("Elija el rango de fechas (desde y hasta).");
  const fromD = new Date(`${from}T00:00:00Z`);
  const toD = new Date(`${to}T00:00:00Z`);
  if (Number.isNaN(fromD.getTime()) || Number.isNaN(toD.getTime())) return bad("Fecha inválida.");
  if (fromD > toD) return bad("La fecha desde no puede ser posterior a la fecha hasta.");
  if ((toD.getTime() - fromD.getTime()) / 86_400_000 >= MAX_DAYS) return bad(`El rango no puede pasar de ${MAX_DAYS} días.`);

  const person = await prisma.employee.findUnique({
    where: { id },
    select: { first_name: true, last_name: true, national_id: true },
  });
  if (!person) return bad("La persona no existe.", 404);

  const rows = await employeeAttendanceDays(id, { from, to }, access.companyIds);
  const name = `${person.last_name}, ${person.first_name}`;
  const now = new Date();
  const buf = await buildDaysXlsx({
    title: "Asistencia por día",
    subtitle: `${name} · ${person.national_id}`,
    from,
    to,
    generatedAt: now,
    rows,
  });
  const fileName = reportFileName(`${person.last_name} ${person.first_name}`, "Asistencia por día", from, to);
  await writeAudit({
    actorId: access.user.id,
    action: "attendance.report",
    entityType: "employee",
    entityId: id,
    after: { report: "dias", from, to, rows: rows.length },
  });

  // filename= ASCII de respaldo + filename*= UTF-8 (tildes y ñ).
  const ascii = fileName.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
