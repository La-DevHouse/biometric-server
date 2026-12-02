"use server";

import { userErrorMessage } from "@/lib/serverErrors";
import { revalidatePath } from "next/cache";
import { initDb, runAsync, prisma } from "@/lib/db";
import { COMMAND_TEMPLATES } from "@/lib/commandTemplates";
import {
  startSyncClock,
  startSyncUsers,
  startRenameUser,
  startChangePrivilege,
  startDeleteUser,
  startChangeUserId,
  startTrimFingerprints,
  startSyncLogs,
  startClearLogs,
  startClearEnrollData,
  startViewBiometrics,
  startRefreshStatus,
  startSetDeviceSerial,
  cancelOperation,
  type Privilege,
} from "@/lib/operations";
import type { OpActionState, MultiOpActionState } from "@/lib/opActionState";
import { writeAudit } from "@/lib/audit";
import { startReconcileDevice, reconcileAll, resolveSyncHold, triggerReconcile, devicesAffectedByEmployee } from "@/lib/sync/reconcile";
import { previewImpact, type ScopeChange, type ImpactResult } from "@/lib/sync/impact";
import { attendancePullDevices } from "@/lib/sync/attendance";
import { allow, type Need } from "@/lib/access";

export type QueueCommandState =
  | { status: "idle" }
  | { status: "ok"; transId: number }
  | { status: "error"; message: string };

/**
 * Queues a raw, low-level command exactly as the old debug form did — this
 * intentionally bypasses lib/operations. It's the tool that discovered every
 * firmware quirk, so it stays available for direct experimentation.
 */
export async function queueCommandAction(
  _prev: QueueCommandState,
  formData: FormData
): Promise<QueueCommandState> {
  const g = await allow({ admin: true });
  if (!g.ok) return { status: "error", message: g.error };
  const devId = String(formData.get("dev_id") || "");
  const cmdCode = String(formData.get("cmd_code") || "");

  if (!devId) return { status: "error", message: "Seleccione un equipo." };
  const template = COMMAND_TEMPLATES[cmdCode];
  if (!template) return { status: "error", message: "Seleccione un comando válido." };

  const params: Record<string, string> = {};
  for (const key of Object.keys(template.params ?? {})) {
    const value = formData.get(`param:${key}`);
    if (typeof value === "string" && value !== "") params[key] = value;
  }

  await initDb();
  try {
    const { lastID } = await runAsync(
      `INSERT INTO commands (dev_id, cmd_code, cmd_param, status) VALUES (?, ?, ?, 'WAIT')
       RETURNING trans_id`,
      [devId, cmdCode, JSON.stringify(params)]
    );
    revalidatePath("/admin/diagnostico");
    return { status: "ok", transId: lastID };
  } catch (err) {
    return { status: "error", message: String(err) };
  }
}

// ---------------------------------------------------------------------------
// Operaciones de alto nivel — wrappers delgados sobre lib/operations. Cada
// uno valida el FormData, llama al start* correspondiente y deja que el
// `warning` (si lo hay) llegue hasta el diálogo/botón que lo invocó. El
// progreso real de 10-40s lo refleja el propio diálogo, sondeando
// app/api/operations/[id] vía components/admin/useOperation — estas actions
// solo encolan y devuelven de inmediato.
// ---------------------------------------------------------------------------

function opError(err: unknown): OpActionState {
  return { status: "error", message: userErrorMessage(err) };
}

async function afterStart(): Promise<void> {
  await initDb();
  revalidatePath("/admin", "layout");
}

export async function syncClockAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startSyncClock(devId);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function refreshStatusAction(
  _prev: OpActionState,
  formData: FormData
): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startRefreshStatus(devId);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function syncUsersAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startSyncUsers(devId);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function renameUserAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  const userId = String(formData.get("user_id") || "");
  const userName = String(formData.get("user_name") || "");
  try {
    const { id, warning } = await startRenameUser(devId, userId, userName);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function changePrivilegeAction(
  _prev: OpActionState,
  formData: FormData
): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  const userId = String(formData.get("user_id") || "");
  const privilege = String(formData.get("user_privilege") || "") as Privilege;
  try {
    const { id, warning } = await startChangePrivilege(devId, userId, privilege);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}


export async function deleteUserAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ fingerprints: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  const userId = String(formData.get("user_id") || "");
  try {
    const { id, warning } = await startDeleteUser(devId, userId);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

/** Cambiar ID de un usuario del equipo a la cédula de un empleado (lib/operations/changeUserId). Solo administradores. */
export async function changeUserIdAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ admin: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  const employeeId = Number(formData.get("employee_id"));
  if (!Number.isInteger(employeeId) || employeeId <= 0) return { status: "error", message: "Elija la persona." };
  try {
    const { id, warning } = await startChangeUserId(devId, {
      oldUserId: String(formData.get("user_id") || ""),
      employeeId,
      marksFrom: String(formData.get("marks_from") || "") || null,
      actorId: g.access.user.id,
    });
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

/** "Recortar huellas": deja 2 por persona en este equipo (lib/operations/changeUserId, modo trim). Solo administradores. */
export async function trimFingerprintsAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ admin: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const r = await startTrimFingerprints(devId, g.access.user.id);
    await afterStart();
    const what = r.users ? `${r.users} usuario(s) con más de 2 huellas: se liberan unas ${r.extra}. ` : "";
    return { status: "ok", id: r.id, warning: `${what}${r.warning ?? ""}`.trim() || undefined };
  } catch (err) {
    return opError(err);
  }
}

/** "Recortar huellas" en todos los equipos de huella que lo necesiten. Solo administradores. */
export async function trimAllFingerprintsAction(_prev: MultiOpActionState, _formData: FormData): Promise<MultiOpActionState> {
  const g = await allow({ admin: true });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const devices = await prisma.devices.findMany({ where: { site_id: { not: null } }, select: { dev_id: true } });
    const ids: number[] = [];
    let users = 0;
    let extra = 0;
    for (const d of devices) {
      try {
        const r = await startTrimFingerprints(d.dev_id, g.access.user.id);
        ids.push(r.id);
        users += r.users;
        extra += r.extra;
      } catch {
        // Facial o sin nadie con más de 2 huellas: no hay nada que hacer en ese equipo.
      }
    }
    if (ids.length === 0) return { status: "error", message: "Ningún equipo tiene usuarios con más de 2 huellas según su última lectura." };
    await afterStart();
    return { status: "ok", ids, warning: `${ids.length} equipo(s), ${users} usuario(s): se liberan unas ${extra} huellas.` };
  } catch (err) {
    return { status: "error", message: userErrorMessage(err) };
  }
}

/** Reanuda un "Cambiar ID" que se cortó después de borrar el ID viejo (su copia está guardada). Solo administradores. */
export async function resumeChangeUserIdAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ admin: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startChangeUserId(devId, {
      oldUserId: String(formData.get("user_id") || ""),
      employeeId: 0,
      marksFrom: null,
      actorId: g.access.user.id,
      resume: true,
    });
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function viewBiometricsAction(
  _prev: OpActionState,
  formData: FormData
): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  const userId = String(formData.get("user_id") || "");
  try {
    const { id, warning } = await startViewBiometrics(devId, userId);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function syncLogsAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startSyncLogs(devId, { mode: "year" });
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

/** Toda la memoria del equipo, sin el límite de 1 año. Solo administradores. */
export async function syncFullLogsAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ admin: true });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startSyncLogs(devId, { mode: "full" });
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function clearLogsAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ admin: true });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startClearLogs(devId);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

export async function clearEnrollAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ fingerprints: true, admin: true });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const { id, warning } = await startClearEnrollData(devId);
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}



export async function cancelOperationAction(id: number): Promise<{ ok: boolean; reason?: string }> {
  const g = await allow({ edit: true, operation: id });
  if (!g.ok) return { ok: false, reason: g.error };
  const result = await cancelOperation(id);
  revalidatePath("/admin", "layout");
  return result;
}

// ---------------------------------------------------------------------------
// Sincronización de huellas (reconciliador, docs/10 §4.2–§4.5)
// ---------------------------------------------------------------------------

/**
 * "Corregir serial" de un facial que llegó con el nombre de fábrica (ej. FK_DEV)
 * en vez del serial: se le escribe el de la caja (startSetDeviceSerial).
 */
export async function setDeviceSerialAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ admin: true });
  if (!g.ok) return { status: "error", message: g.error };
  const user = g.access.user;
  const serial = String(formData.get("serial") || "").trim();
  try {
    const { id, warning } = await startSetDeviceSerial(devId, serial);
    await writeAudit({
      actorId: user.id,
      action: "device.set_serial",
      entityType: "devices",
      entityId: devId,
      before: { dev_id: devId },
      after: { serial },
    });
    await afterStart();
    return { status: "ok", id, warning };
  } catch (err) {
    return opError(err);
  }
}

/** "Sincronizar ahora" de un equipo: corrida forzada (relee el equipo aunque los contadores no cambien). */
export async function syncDeviceNowAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  const user = g.access.user;
  try {
    const id = await startReconcileDevice(devId, { trigger: "manual", force: true, actorId: user.id });
    if (id === null) {
      return { status: "error", message: "Este equipo no tiene una sede activa asignada: está congelado y no se sincroniza." };
    }
    await afterStart();
    return { status: "ok", id };
  } catch (err) {
    return opError(err);
  }
}

/**
 * "Actualizar" del equipo (docs/11 E4): con sede activa corre la
 * sincronización completa (que ya empieza leyendo el estado); sin sede
 * (congelado) solo lee el estado — no agrega ni quita a nadie.
 */
export async function updateDeviceAction(_prev: OpActionState, formData: FormData): Promise<OpActionState> {
  const devId = String(formData.get("dev_id") || "");
  const g = await allow({ edit: true, device: devId });
  if (!g.ok) return { status: "error", message: g.error };
  const user = g.access.user;
  try {
    const id = await startReconcileDevice(devId, { trigger: "manual", force: true, actorId: user.id });
    if (id !== null) {
      await afterStart();
      return { status: "ok", id };
    }
    const { id: statusId, warning } = await startRefreshStatus(devId);
    await afterStart();
    return { status: "ok", id: statusId, warning };
  } catch (err) {
    return opError(err);
  }
}

/** "Sincronizar todos": una corrida por cada equipo asignado a una sede. */
export async function syncAllDevicesAction(_prev: MultiOpActionState, _formData: FormData): Promise<MultiOpActionState> {
  const g = await allow({ admin: true });
  if (!g.ok) return { status: "error", message: g.error };
  const user = g.access.user;
  try {
    const ids = await reconcileAll("manual", user.id);
    if (ids.length === 0) return { status: "error", message: "No hay equipos asignados a sedes activas." };
    await afterStart();
    return { status: "ok", ids };
  } catch (err) {
    return { status: "error", message: userErrorMessage(err) };
  }
}

/** Aprobar/rechazar un freno de borrado masivo (sync_hold). Al aprobar se re-valida cada baja. */
export async function resolveSyncHoldAction(
  holdId: number,
  approve: boolean
): Promise<{ ok: boolean; message?: string; error?: string }> {
  const g = await allow({ admin: true });
  if (!g.ok) return { ok: false, error: g.error };
  const user = g.access.user;
  try {
    const { started } = await resolveSyncHold(holdId, approve, user.id);
    revalidatePath("/admin/dispositivos", "layout");
    return {
      ok: true,
      message: approve ? `Aprobado: ${started} baja(s) encolada(s).` : "Rechazado: no se borra a nadie.",
    };
  } catch (err) {
    return { ok: false, error: userErrorMessage(err) };
  }
}

/** Lo que exige ver el impacto de un cambio: lo mismo que hacerlo (docs/18). */
function impactNeed(change: ScopeChange): Need {
  switch (change.kind) {
    case "end_contract":
      return { edit: true, employment: change.employmentId };
    case "device_site":
      return { edit: true, device: change.devId, site: change.siteId };
    case "company_group":
    case "company_status":
    case "group_shared":
    case "group_status":
      return { admin: true };
  }
}

/** Vista previa "X pierde acceso a Y" antes de guardar un cambio de alcance (docs/10 R8). Solo lectura. */
export async function previewImpactAction(change: ScopeChange): Promise<ImpactResult | { error: string }> {
  const g = await allow(impactNeed(change));
  if (!g.ok) return { error: g.error };
  try {
    return await previewImpact(change);
  } catch (err) {
    return { error: userErrorMessage(err) };
  }
}

/** "Sincronizar ahora" para una persona: corre el reconciliador en los equipos de su alcance y donde está vinculada. */
export async function syncEmployeeNowAction(_prev: MultiOpActionState, formData: FormData): Promise<MultiOpActionState> {
  const employeeId = Number(formData.get("employee_id"));
  if (!Number.isInteger(employeeId)) return { status: "error", message: "Persona inválida." };
  const g = await allow({ edit: true, employee: employeeId });
  if (!g.ok) return { status: "error", message: g.error };
  const user = g.access.user;
  try {
    const ids = await triggerReconcile(await devicesAffectedByEmployee(employeeId), "manual", user.id);
    if (ids.length === 0) {
      return { status: "error", message: "No hay equipos para sincronizar: la persona no tiene contratos vigentes con equipos asignados, ni vínculos activos." };
    }
    await afterStart();
    return { status: "ok", ids };
  } catch (err) {
    return { status: "error", message: userErrorMessage(err) };
  }
}

/** "Sincronizar asistencia" de una empresa: pull de marcaciones de los equipos de sus sedes (docs/10 R11/R12). */
export async function syncCompanyAttendanceAction(_prev: MultiOpActionState, formData: FormData): Promise<MultiOpActionState> {
  const companyId = Number(formData.get("company_id"));
  if (!Number.isInteger(companyId)) return { status: "error", message: "Empresa inválida." };
  const g = await allow({ edit: true, company: companyId });
  if (!g.ok) return { status: "error", message: g.error };
  try {
    const devices = await prisma.devices.findMany({ where: { site: { company_id: companyId } }, select: { dev_id: true } });
    const ids = await attendancePullDevices(devices.map((d) => d.dev_id), "manual");
    if (ids.length === 0) return { status: "error", message: "La empresa no tiene equipos en sedes activas." };
    await afterStart();
    return { status: "ok", ids };
  } catch (err) {
    return { status: "error", message: userErrorMessage(err) };
  }
}
