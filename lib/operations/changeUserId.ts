// "Cambiar ID" de un usuario del equipo (CHANGE_USER_ID), solo administradores.
// Para quien quedó en el equipo con un ID que no es su cédula: pasa a su cédula y
// la sincronización lo reconoce como el empleado. El equipo no tiene un comando
// para cambiar un ID (y SET_USER_INFO sobre un usuario existente reindexa toda la
// tabla, docs/05), así que se BORRA el viejo y se CREA el nuevo con sus huellas:
//
//   1. baseline       GET_DEVICE_STATUS  totales de partida.
//   2. read           GET_USER_INFO      nombre, privilegio y huellas (forma de 612 B).
//                                        La copia queda en el plan de la operación.
//                     Se detiene SIN tocar nada si no la puede leer, si el usuario tiene
//                     rostro, contraseña o tarjeta (no se sabe copiarlos), o si trajo
//                     menos huellas de las que el servidor conocía.
//   3. check          GET_USER_ID_LIST   el ID nuevo no puede existir ya en el equipo.
//   4. delete         DELETE_USER        el viejo, PRIMERO: si el equipo rechazara un dedo
//                                        ya registrado, así no hay con qué chocar; y
//                                        mientras exista, el equipo marca con el viejo.
//   5. delete_verify  GET_DEVICE_STATUS  un usuario menos. Si no bajó: nada cambió, fin.
//   6. create         SET_USER_INFO      el nuevo, sin huellas (verificado 2026-09-26).
//   7. create_verify  GET_DEVICE_STATUS  un usuario más. Si no: se RESTAURA el viejo
//                                        desde la copia (mismos pasos 6–9 con el ID viejo).
//   8. push           SET_ENROLL_DATA    cada huella, con el ID embebido cambiado (offset 608).
//   9. push_verify    GET_DEVICE_STATUS  las huellas volvieron; si faltan, otra vuelta (hasta 3).
//  10. privilege      SET_USER_PRIVILEGE si era administrador del equipo.
//  11. finalize       servidor: marcaciones del ID viejo → la persona (y la equivalencia
//                     queda guardada), recalcula su asistencia, y sincroniza el equipo.
//
// Los códigos de retorno de las escrituras no se usan (el firmware responde OK sin
// escribir, docs/05): deciden los totales. Si el equipo se desconecta después de
// borrar, la copia sigue en el plan y la operación se reanuda desde el panel.
import { prisma, runAsync } from "@/lib/db";
import { decodeUserIdList, resolveBinaryRef } from "@/lib/protocol";
import { MAX_FINGERPRINTS, MIN_TEMPLATE_BYTES, patchTemplateUserId } from "@/lib/fingerprints";
import { finishOperation, queueCommandForOperation, setStage, type OperationRow } from "./queue";
import { countsFromStatus, type AdvanceStep } from "./clearLogs";
import { truncateUserName } from "./kinds";
import { assignDeviceUserMarks } from "./deviceUserAlias";

export type ChangeUserIdPhase =
  | "baseline"
  | "read"
  | "check"
  | "delete"
  | "delete_verify"
  | "resume_status"
  | "resume_check"
  | "create"
  | "create_verify"
  | "push"
  | "push_verify"
  | "privilege";

export interface ChangeUserIdPlan {
  phase: ChangeUserIdPhase;
  oldUserId: string;
  newUserId: string;
  employeeId: number;
  /** Desde qué día se le asignan las marcaciones del ID viejo ("YYYY-MM-DD"; null = todas). */
  marksFrom: string | null;
  actorId: number | null;
  /** Huellas que el servidor conocía del ID viejo (caché), para comprobar la lectura. */
  expectedFps: number;
  /** A quién se escribe: el ID nuevo, o el viejo si hubo que restaurarlo. */
  target: string;
  restoring?: boolean;
  /** Reanudada después de un corte: los totales ya no sirven para comparar exacto. */
  resumed?: boolean;
  name?: string;
  privilege?: string;
  /** La copia: cada huella (slot 0–9) en base64, tal como la entregó el equipo. */
  backup?: Array<{ slot: number; b64: string }>;
  usersBefore?: number;
  fpBefore?: number;
  /** Totales justo después de borrar (o al reanudar): base para crear y copiar. */
  usersBase?: number;
  fpBase?: number;
  pending: number[];
  reads: number;
  statusTries: number;
  pushRound: number;
  deleted?: boolean;
  created?: boolean;
  notes: string[];
}

const MAX_READS = 4;
const MAX_STATUS_TRIES = 3;
const MAX_PUSH_ROUNDS = 3;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function newChangeUserIdPlan(input: {
  oldUserId: string;
  newUserId: string;
  employeeId: number;
  marksFrom: string | null;
  actorId: number | null;
  expectedFps: number;
}): ChangeUserIdPlan {
  return { ...input, phase: "baseline", target: input.newUserId, pending: [], reads: 0, statusTries: 0, pushRound: 0, notes: [] };
}

/** Plan para reanudar una operación que se cortó después de borrar el ID viejo. */
export function resumePlan(prev: ChangeUserIdPlan): ChangeUserIdPlan {
  return { ...prev, phase: "resume_status", resumed: true, statusTries: 0, pushRound: 0, pending: [], notes: [...prev.notes, "Reanudada."] };
}

/** ¿Se cortó después de borrar el ID viejo? Entonces hay que reanudarla (la copia está en el plan). */
export function needsResume(stage: string, plan: ChangeUserIdPlan | null): boolean {
  return stage === "error" && !!plan?.deleted && !!plan.backup;
}

export async function advanceChangeUserId(op: OperationRow, input: AdvanceStep): Promise<void> {
  const plan: ChangeUserIdPlan = JSON.parse(op.plan_json ?? "{}");
  const go = async (p: ChangeUserIdPlan, cmd: string, params: Record<string, unknown>, stage: "sent" | "verifying" = "sent", binary: Buffer | null = null) => {
    await setStage(op.id, stage, { plan: p, stepIndex: STEP[p.phase] });
    await queueCommandForOperation(op.id, op.dev_id, cmd, params, binary);
  };
  const status = (p: ChangeUserIdPlan) => go(p, "GET_DEVICE_STATUS", {}, "verifying");
  const untouched = (why: string) => finishOperation(op.id, "error", `${why} No se cambió nada en el equipo.`);
  const stuck = (why: string) =>
    finishOperation(
      op.id,
      "error",
      `${why} El ID ${plan.oldUserId} ya se había borrado: su copia quedó guardada en esta operación. Use “Reanudar” en Equipo → Usuarios.`
    );
  // Un GET_DEVICE_STATUS que no contestó: se repite unas veces.
  const retryStatus = async (p: ChangeUserIdPlan, onGiveUp: () => Promise<void>) => {
    if (p.statusTries + 1 >= MAX_STATUS_TRIES) return onGiveUp();
    return status({ ...p, statusTries: p.statusTries + 1 });
  };

  switch (plan.phase) {
    case "baseline": {
      const c = input.ok ? countsFromStatus(input.resultJson) : null;
      if (!c || c.users == null || c.fingerprints == null) return untouched("No se pudo leer el estado del equipo.");
      return go({ ...plan, phase: "read", usersBefore: c.users, fpBefore: c.fingerprints }, "GET_USER_INFO", { user_id: plan.oldUserId }, "verifying");
    }

    case "read": {
      const info = input.ok ? input.resultJson : null;
      if (!info || String(info.user_id ?? "") !== plan.oldUserId) {
        if (plan.reads + 1 < MAX_READS) {
          return go({ ...plan, reads: plan.reads + 1 }, "GET_USER_INFO", { user_id: plan.oldUserId }, "verifying");
        }
        return untouched(`No se pudo leer al usuario ${plan.oldUserId} (${MAX_READS} intentos).`);
      }
      const entries = (Array.isArray(info.enroll_data_array) ? info.enroll_data_array : []) as Array<{ backup_number: number; enroll_data?: unknown }>;
      const other = entries.filter((e) => Number(e.backup_number) >= MAX_FINGERPRINTS);
      if (other.length > 0) {
        return untouched(
          `El usuario ${plan.oldUserId} tiene rostro, contraseña o tarjeta además de huellas: todavía no se sabe copiarlos a otro ID.`
        );
      }
      const backup: Array<{ slot: number; b64: string }> = [];
      for (const e of entries) {
        const t = resolveBinaryRef(e.enroll_data, input.binaries);
        if (!t || t.length < MIN_TEMPLATE_BYTES) {
          return untouched(`La huella del slot ${e.backup_number} llegó incompleta: no se puede copiar.`);
        }
        backup.push({ slot: Number(e.backup_number), b64: t.toString("base64") });
      }
      if (backup.length < plan.expectedFps) {
        return untouched(`La lectura trajo ${backup.length} huella(s) y el servidor conocía ${plan.expectedFps}: se detiene para no perder ninguna.`);
      }
      return go(
        {
          ...plan,
          phase: "check",
          backup,
          name: truncateUserName(String(info.user_name ?? "")) || plan.newUserId,
          privilege: String(info.user_privilege ?? "USER"),
        },
        "GET_USER_ID_LIST",
        {},
        "verifying"
      );
    }

    case "check": {
      const ids = idList(input);
      if (ids === null) return untouched("No se pudo leer la lista de usuarios del equipo.");
      if (ids.includes(plan.newUserId)) return untouched(`El ID ${plan.newUserId} ya existe en el equipo.`);
      return go({ ...plan, phase: "delete" }, "DELETE_USER", { user_id: plan.oldUserId });
    }

    case "delete":
      // El código de retorno de DELETE_USER no es confiable (docs/05): deciden los totales.
      return status({ ...plan, phase: "delete_verify", statusTries: 0 });

    case "delete_verify": {
      const c = input.ok ? countsFromStatus(input.resultJson) : null;
      if (!c || c.users == null || c.fingerprints == null) {
        return retryStatus(plan, () =>
          finishOperation(
            op.id,
            "error",
            `No se pudo confirmar si se borró el ID ${plan.oldUserId}. Su copia quedó guardada en esta operación: use “Reanudar” en Equipo → Usuarios.`
          ).then(() => markDeleted(op.id, plan))
        );
      }
      if (c.users >= plan.usersBefore!) return untouched(`El equipo no borró el ID ${plan.oldUserId}.`);
      const notes = [...plan.notes];
      if (c.users !== plan.usersBefore! - 1) notes.push(`El equipo pasó de ${plan.usersBefore} a ${c.users} usuarios (¿alguien más cambió usuarios al mismo tiempo?).`);
      const dropped = plan.fpBefore! - c.fingerprints;
      if (dropped !== plan.backup!.length) notes.push(`Al borrar se fueron ${dropped} huella(s) y la copia tiene ${plan.backup!.length}.`);
      await clearOldUserCache(op.dev_id, plan.oldUserId);
      return go(
        { ...plan, phase: "create", deleted: true, usersBase: c.users, fpBase: c.fingerprints, statusTries: 0, notes },
        "SET_USER_INFO",
        { user_id: plan.target, user_name: plan.name, user_privilege: "USER" }
      );
    }

    case "resume_status": {
      const c = input.ok ? countsFromStatus(input.resultJson) : null;
      if (!c || c.users == null || c.fingerprints == null) return retryStatus(plan, () => stuck("No se pudo leer el estado del equipo."));
      return go({ ...plan, phase: "resume_check", usersBase: c.users, fpBase: c.fingerprints, statusTries: 0 }, "GET_USER_ID_LIST", {}, "verifying");
    }

    case "resume_check": {
      const ids = idList(input);
      if (ids === null) return stuck("No se pudo leer la lista de usuarios del equipo.");
      // El borrado no se había confirmado y el viejo sigue ahí: se borra primero.
      if (!plan.restoring && ids.includes(plan.oldUserId)) {
        return go({ ...plan, phase: "delete", usersBefore: plan.usersBase, fpBefore: plan.fpBase }, "DELETE_USER", { user_id: plan.oldUserId });
      }
      // Ya está (con alguna huella): se completan las huellas sin volver a crearlo, porque
      // SET_USER_INFO sobre un usuario con huellas reindexa (docs/05). Si no, se crea.
      if (ids.includes(plan.target)) return startPush({ ...plan, created: true });
      return go({ ...plan, phase: "create" }, "SET_USER_INFO", { user_id: plan.target, user_name: plan.name, user_privilege: "USER" });
    }

    case "create":
      return status({ ...plan, phase: "create_verify", statusTries: 0 });

    case "create_verify": {
      const c = input.ok ? countsFromStatus(input.resultJson) : null;
      if (!c || c.users == null) return retryStatus(plan, () => stuck("No se pudo confirmar que se creó el usuario."));
      if (c.users === plan.usersBase! + 1) return startPush({ ...plan, created: true });
      if (!plan.restoring) {
        // No se pudo crear el ID nuevo: se restaura el viejo desde la copia.
        const restore: ChangeUserIdPlan = {
          ...plan,
          restoring: true,
          target: plan.oldUserId,
          notes: [...plan.notes, `El equipo no creó el ID ${plan.newUserId}.`],
        };
        return go({ ...restore, phase: "create" }, "SET_USER_INFO", { user_id: restore.target, user_name: plan.name, user_privilege: "USER" });
      }
      return stuck(`Tampoco se pudo restaurar el ID ${plan.oldUserId}.`);
    }

    case "push":
      return sendNextFingerprint(plan);

    case "push_verify": {
      const c = input.ok ? countsFromStatus(input.resultJson) : null;
      if (!c || c.fingerprints == null) return retryStatus(plan, () => finalize(plan, "No se pudo confirmar cuántas huellas se copiaron: revíselo en el equipo."));
      const missing = plan.fpBase! + plan.backup!.length - c.fingerprints;
      if (missing <= 0 || plan.resumed) {
        if (plan.privilege === "MANAGER" && !plan.restoring) {
          return go({ ...plan, phase: "privilege" }, "SET_USER_PRIVILEGE", { user_id: plan.target, user_privilege: "MANAGER" });
        }
        return finalize(plan, plan.resumed ? "Al reanudar no se puede contar exacto: confirme las huellas en el equipo." : null);
      }
      if (plan.pushRound + 1 < MAX_PUSH_ROUNDS) {
        // Otra vuelta: un slot ya escrito responde OK sin hacer nada, así que se reenvían todas.
        return startPush({ ...plan, pushRound: plan.pushRound + 1, statusTries: 0 });
      }
      return finalize(plan, `Faltan ${plural(missing, "huella", "huellas")} en el equipo después de ${MAX_PUSH_ROUNDS} intentos.`);
    }

    case "privilege":
      return finalize(plan, null);
  }

  async function startPush(p: ChangeUserIdPlan): Promise<void> {
    if (!p.backup?.length) return finalize(p, null);
    return sendNextFingerprint({ ...p, phase: "push", pending: p.backup.map((b) => b.slot) });
  }

  async function sendNextFingerprint(p: ChangeUserIdPlan): Promise<void> {
    const [slot, ...rest] = p.pending;
    if (slot === undefined) return status({ ...p, phase: "push_verify", statusTries: 0 });
    const b = p.backup!.find((x) => x.slot === slot)!;
    return go(
      { ...p, phase: "push", pending: rest },
      "SET_ENROLL_DATA",
      { user_id: p.target, backup_number: slot, enroll_data: "BIN_1" },
      "sent",
      patchTemplateUserId(Buffer.from(b.b64, "base64"), p.target)
    );
  }

  async function finalize(p: ChangeUserIdPlan, warning: string | null): Promise<void> {
    const notes = warning ? [...p.notes, warning] : p.notes;
    await setStage(op.id, op.stage, { plan: { ...p, notes } });
    // Que la sincronización lea al usuario creado y registre sus huellas como de la persona.
    void import("@/lib/sync/reconcile")
      .then(({ startReconcileDevice }) => startReconcileDevice(op.dev_id, { trigger: "event", audit: true, why: "después de cambiar un ID" }))
      .catch((e) => console.error("[cambiar ID] no se pudo sincronizar", op.dev_id, e));

    const fps = plural(p.backup?.length ?? 0, "huella", "huellas");
    if (p.restoring) {
      await finishOperation(
        op.id,
        "error",
        `No se pudo pasar al ID ${p.newUserId}: se restauró el ID ${p.oldUserId} con ${fps}. ${notes.join(" ")}`.trim()
      );
      return;
    }
    const marks = await assignDeviceUserMarks({
      devId: op.dev_id,
      userId: p.oldUserId,
      employeeId: p.employeeId,
      from: p.marksFrom,
      actorId: p.actorId,
    });
    const marksNote =
      marks.assigned > 0
        ? ` ${plural(marks.assigned, "marcación", "marcaciones")} del ID ${p.oldUserId} pasaron a la persona${marks.recompute ? ", y se está recalculando su asistencia" : ""}.`
        : "";
    await finishOperation(
      op.id,
      warning ? "mismatch" : "done",
      `ID ${p.oldUserId} → ${p.newUserId}, con ${fps}.${marksNote} ${notes.join(" ")}`.trim()
    );
  }
}

/**
 * IDs de GET_USER_ID_LIST (solo lista a quien tiene huella). Vacía = ERROR_NO_USER
 * (docs/05) o un conteo 0; null = no se pudo leer.
 */
function idList(input: AdvanceStep): string[] | null {
  if (!input.ok) return input.returnCode === "ERROR_NO_USER" ? [] : null;
  if (Number(input.resultJson?.user_id_count) === 0) return [];
  return decodeUserIdList(input.resultJson, input.binaries);
}

/** Ya no existe en el equipo: se quita de la caché, como al eliminar un usuario. */
async function clearOldUserCache(devId: string, userId: string): Promise<void> {
  await runAsync(`DELETE FROM users WHERE dev_id = ? AND user_id = ?`, [devId, userId]);
  await runAsync(`DELETE FROM enroll_data WHERE dev_id = ? AND user_id = ?`, [devId, userId]);
  await prisma.employee_device_enrollment.updateMany({
    where: { dev_id: devId, device_user_id: userId, status: "active" },
    data: { status: "inactive", ended_at: new Date() },
  });
  await prisma.device_fingerprint_slot.deleteMany({ where: { dev_id: devId, device_user_id: userId } });
}

/** Sin confirmación del borrado, se asume borrado: así "Reanudar" queda disponible (resume_check decide). */
async function markDeleted(opId: number, plan: ChangeUserIdPlan): Promise<void> {
  await runAsync(`UPDATE operations SET plan_json = ? WHERE id = ?`, [JSON.stringify({ ...plan, deleted: true }), opId]);
}

const STEP: Record<ChangeUserIdPhase, number> = {
  baseline: 0,
  read: 1,
  check: 2,
  delete: 3,
  delete_verify: 4,
  resume_status: 4,
  resume_check: 4,
  create: 5,
  create_verify: 6,
  push: 7,
  push_verify: 8,
  privilege: 9,
};
export const CHANGE_USER_ID_STEPS = 10;
