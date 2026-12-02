// Public API for the dashboard. One function per high-level action, plus the
// queries the UI needs to render the live operations tracker. Framework-free
// (no Next imports) so it stays unit-testable; the 'use server' boundary
// lives in app/admin/**/actions.ts, which just calls through to these.

import { initDb, allAsync, getAsync, runAsync, prisma, NOW_MS } from "@/lib/db";
import {
  OperationKind,
  OperationStage,
  Privilege,
  PRIVILEGE_SCREEN_LABEL,
  TERMINAL_STAGES,
  truncateUserName,
  OPERATION_LABELS,
  STAGE_LABELS,
} from "./kinds";
import {
  createOperation,
  queueCommandForOperation,
  getOperationRow,
  finishOperation,
  OperationRow,
  BACKGROUND_PRIORITY,
} from "./queue";
import {
  employeeByDeviceUserId,
  MAX_FINGERPRINTS,
  cedulaDigits,
  copyPlanForDevice,
  usedSlots,
  freeSlot,
  patchTemplateUserId,
  MIN_TEMPLATE_BYTES,
} from "@/lib/fingerprints";
import { sweepStaleOperations } from "./advance";
import { fullPlan, interruptedYearPlan, logDataParams, planSteps, sincePlan, yearPlan, type SyncLogsPlan } from "./syncLogs";
import { CHANGE_USER_ID_STEPS, needsResume, newChangeUserIdPlan, newTrimPlan, resumePlan, type ChangeUserIdPlan } from "./changeUserId";
import { PER_PERSON } from "@/lib/fingerprintQuota";
import { applicableDevices } from "@/lib/scope";
import { isDeviceOnline } from "@/lib/deviceStatus";
import { isPlaceholderDevId } from "@/lib/deviceIdentity";
import { LOOKS_LIKE_SERIAL, serialCorrectionReason } from "@/lib/deviceRekey";

export type { OperationKind, OperationStage, Privilege };
export { PRIVILEGE_SCREEN_LABEL };

export interface StartResult {
  id: number;
  /** Advisory only — the operation is already queued either way. */
  warning?: string;
}

/** Opciones de arranque para operaciones que también lanza el reconciliador. */
export interface StartOptions {
  /** true = segundo plano (reconciliador): prioridad 200 en la cola, docs/10 §3.1. */
  background?: boolean;
}

const priorityOf = (opts?: StartOptions) => (opts?.background ? BACKGROUND_PRIORITY : 100);

export interface OperationView {
  id: number;
  kind: OperationKind;
  label: string;
  dev_id: string;
  user_id: string | null;
  stage: OperationStage;
  step_index: number;
  step_total: number;
  result_note: string | null;
  error_note: string | null;
  isTerminal: boolean;
  stageLabel: string;
  /** "Paso 3 de 12", or "" for single-step operations. */
  progressLabel: string;
  deviceOnline: boolean;
  ageMs: number;
  note: string | null;
  created_at: number;
  updated_at: number;
  finished_at: number | null;
}

const OFFLINE_WARNING = "El equipo está desconectado. La operación quedará en cola.";


interface DeviceRow {
  dev_id: string;
  last_seen_at: number | null;
}

async function ensureDevice(devId: string): Promise<DeviceRow> {
  await initDb();
  const dev = await getAsync<DeviceRow>(
    `SELECT dev_id, last_seen_at FROM devices WHERE dev_id = ?`,
    [devId]
  );
  if (!dev) throw new Error(`Equipo desconocido: ${devId}`);
  return dev;
}

function offlineWarning(dev: DeviceRow): string | undefined {
  return isDeviceOnline(dev.last_seen_at) ? undefined : OFFLINE_WARNING;
}

function combineWarnings(...warnings: Array<string | undefined>): string | undefined {
  const present = warnings.filter((w): w is string => !!w);
  return present.length ? present.join(" ") : undefined;
}

/**
 * Guards against double-click storms: if a non-terminal operation of the
 * same (kind, dev_id, user_id) already exists, returns it instead of
 * queuing a duplicate 10-40s round trip.
 */
async function findActiveOperation(
  kind: OperationKind,
  devId: string,
  userId?: string | null
): Promise<number | null> {
  const row = await getAsync<{ id: number }>(
    `SELECT id FROM operations
      WHERE kind = ? AND dev_id = ? AND user_id IS NOT DISTINCT FROM ?
        AND stage NOT IN ('done','mismatch','error','canceled')
      ORDER BY id DESC LIMIT 1`,
    [kind, devId, userId ?? null]
  );
  return row?.id ?? null;
}

// ---------------------------------------------------------------------------
// start* — one per high-level operation
// ---------------------------------------------------------------------------

export async function startSyncClock(devId: string): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("SYNC_CLOCK", devId);
  if (existing) return { id: existing };

  const id = await createOperation({ kind: "SYNC_CLOCK", label: OPERATION_LABELS.SYNC_CLOCK, devId });
  // No `time` param — handleReceiveCmd stamps toDeviceTime() at delivery so
  // the clock lands accurate instead of seconds behind. Must stay this way.
  await queueCommandForOperation(id, devId, "SET_TIME", {});
  return { id, warning: offlineWarning(dev) };
}

/**
 * Corregir serial de un facial (dev_id placeholder, identificado por su fk_name —
 * lib/deviceIdentity): se le escribe el serial de la caja con SET_FK_NAME y, al
 * confirmarlo, protocol-handlers mueve su registro al serial (lib/deviceRekey).
 * Para equipos normales no aplica: su identidad es el dev_id del cable y el
 * servidor ya mantiene su fk_name igual al serial. Tampoco para un facial que
 * ya tiene un serial válido sin choques (serialCorrectionReason).
 */
export async function startSetDeviceSerial(devId: string, serialRaw: string): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const serial = serialRaw.trim();
  if (!LOOKS_LIKE_SERIAL.test(serial)) throw new Error("El serial tiene que ser el número de la caja: solo dígitos, de 8 a 16.");
  if (isPlaceholderDevId(serial)) throw new Error("Ese número es el id genérico de fábrica, no el serial del equipo.");
  if (serial === devId) throw new Error("El equipo ya se identifica con ese serial.");
  // Solo si hace falta: un facial cuyo nombre no parece serial (ej. FK_DEV) o con
  // el que consulta más de un equipo. Un serial de verdad y sin choque no se toca.
  if (!(await serialCorrectionReason(devId))) {
    throw new Error("Este equipo ya se identifica con un serial válido y sin choques; no hace falta corregirlo.");
  }
  if (await prisma.devices.findUnique({ where: { dev_id: serial }, select: { dev_id: true } })) {
    throw new Error(`Ya hay un equipo registrado con el serial ${serial}.`);
  }

  const existing = await findActiveOperation("RENAME_DEVICE", devId);
  if (existing) return { id: existing };
  const id = await createOperation({
    kind: "RENAME_DEVICE",
    label: `Corregir serial: ${serial}`,
    devId,
    params: { fk_name: serial },
  });
  await queueCommandForOperation(id, devId, "SET_FK_NAME", { fk_name: serial });
  return { id, warning: offlineWarning(dev) };
}

export async function startSyncUsers(devId: string): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("SYNC_USERS", devId);
  if (existing) return { id: existing };

  // Firmware WS535BW1_BSCS_v1.5.31 reindexes its whole user table after
  // SET_USER_INFO on a new user, reporting transient (wrong) data for
  // several minutes — verified against real hardware. A sync started right
  // after a creation could capture that transient state.
  const recentCreate = await getAsync<{ id: number }>(
    `SELECT id FROM operations
      WHERE kind = 'CREATE_USER' AND dev_id = ? AND stage = 'done' AND finished_at > ?
      ORDER BY id DESC LIMIT 1`,
    [devId, Date.now() - 5 * 60 * 1000]
  );

  const warning = combineWarnings(
    recentCreate
      ? "Se creó un usuario hace poco; el equipo puede reportar datos transitorios (privilegio USER, sin huellas) durante unos minutos."
      : undefined,
    // Verified against real hardware: GET_USER_ID_LIST silently excludes
    // USER-privilege / no-fingerprint-yet accounts (GET_DEVICE_STATUS
    // reported 6 total users while this command listed only the 3 with
    // fingerprints). A user created from the panel who hasn't registered a
    // fingerprint yet may not show up here even though they really exist.
    "Esta lista puede no incluir usuarios sin huella registrada todavía — es una limitación observada del equipo, no un error del panel.",
    offlineWarning(dev)
  );

  const id = await createOperation({
    kind: "SYNC_USERS",
    label: OPERATION_LABELS.SYNC_USERS,
    devId,
    plan: { phase: "list", pending: [], synced: [], failed: [] },
  });
  await queueCommandForOperation(id, devId, "GET_USER_ID_LIST", {});
  return { id, warning };
}

export async function startRenameUser(
  devId: string,
  userId: string,
  newName: string
): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const trimmed = newName.trim();
  if (!trimmed) throw new Error("El nombre no puede estar vacío.");

  const existing = await findActiveOperation("RENAME_USER", devId, userId);
  if (existing) return { id: existing };

  // Always verified: the truncation quirk means what actually gets stored
  // can genuinely differ from what was typed, so "done" should mean
  // "confirmed on the device", not just "command accepted".
  const truncated = truncateUserName(trimmed);
  const warning = combineWarnings(
    truncated !== trimmed
      ? `El equipo trunca los nombres a 8 caracteres: se guardará "${truncated}".`
      : undefined,
    offlineWarning(dev)
  );

  const label = `${OPERATION_LABELS.RENAME_USER} ${userId} a "${truncated}"`;
  const id = await createOperation({
    kind: "RENAME_USER",
    label,
    devId,
    userId,
    params: { user_name: trimmed },
    plan: { phase: "apply", expected: truncated },
  });
  await queueCommandForOperation(id, devId, "SET_USER_NAME", { user_id: userId, user_name: truncated });
  return { id, warning };
}

export async function startChangePrivilege(
  devId: string,
  userId: string,
  privilege: Privilege
): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("CHANGE_PRIVILEGE", devId, userId);
  if (existing) return { id: existing };

  const warning = offlineWarning(dev);

  const label = `${OPERATION_LABELS.CHANGE_PRIVILEGE} de usuario ${userId} a ${privilege}`;
  const id = await createOperation({
    kind: "CHANGE_PRIVILEGE",
    label,
    devId,
    userId,
    params: { user_privilege: privilege },
    plan: { phase: "apply", expected: privilege },
  });
  await queueCommandForOperation(id, devId, "SET_USER_PRIVILEGE", {
    user_id: userId,
    user_privilege: privilege,
  });
  return { id, warning };
}

export interface CreateUserInput {
  userId: string;
  userName: string;
  privilege?: Privilege;
}

export async function startCreateUser(devId: string, input: CreateUserInput): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const userId = input.userId.trim();
  const userName = input.userName.trim();
  if (!userId) throw new Error("El ID de usuario no puede estar vacío.");
  if (!userName) throw new Error("El nombre no puede estar vacío.");

  // Cheap local check before any 10-40s round trip. The device-side probe
  // in advance.ts is what actually protects against the destructive
  // SET_USER_INFO reindex (the local `users` cache can be stale) — this is
  // just an instant no-op for the obvious case.
  const localExisting = await getAsync<{ user_name: string }>(
    `SELECT user_name FROM users WHERE dev_id = ? AND user_id = ?`,
    [devId, userId]
  );
  if (localExisting) {
    throw new Error(
      `Ya existe el usuario ${userId} ("${localExisting.user_name}") según los datos sincronizados. ` +
        `Usa Renombrar o Cambiar privilegio.`
    );
  }

  const existing = await findActiveOperation("CREATE_USER", devId, userId);
  if (existing) return { id: existing };

  const truncatedName = truncateUserName(userName);
  const privilege: Privilege = input.privilege ?? "USER";
  const warning = combineWarnings(
    truncatedName !== userName
      ? `El equipo trunca los nombres a 8 caracteres: se guardará "${truncatedName}".`
      : undefined,
    privilege !== "USER"
      ? `El privilegio "${privilege}" no quedará aplicado hasta que la persona tenga una huella registrada en este equipo — verificado que este firmware lo ignora en silencio sin eso. Se intenta aparte después de crear, pero puede terminar reportando que no se pudo aplicar todavía.`
      : undefined,
    offlineWarning(dev)
  );

  const label = `${OPERATION_LABELS.CREATE_USER} ${userId} ("${truncatedName}")`;
  const id = await createOperation({
    kind: "CREATE_USER",
    label,
    devId,
    userId,
    params: { user_name: truncatedName, user_privilege: privilege },
    plan: { phase: "probe", userName: truncatedName, privilege },
  });
  // Probe with GET_USER_INFO for this exact id — see advance.ts for why
  // GET_USER_ID_LIST was tried and reverted: it doesn't enumerate every
  // user (verified against real hardware, it silently excludes
  // USER-privilege / no-fingerprint-yet accounts), so it can't be trusted
  // to say an id is free.
  await queueCommandForOperation(id, devId, "GET_USER_INFO", { user_id: userId });
  return { id, warning };
}

export async function startDeleteUser(
  devId: string,
  userId: string,
  opts: StartOptions & { reason?: string } = {}
): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("DELETE_USER", devId, userId);
  if (existing) return { id: existing };

  const label = `${OPERATION_LABELS.DELETE_USER} ${userId}`;
  // Arranca leyendo el conteo de usuarios: la verificación compara contra él
  // (advance.ts → advanceDeleteUser; GET_USER_INFO no sirve para verificar, O9).
  const id = await createOperation({
    kind: "DELETE_USER",
    label,
    devId,
    userId,
    stepTotal: 3,
    plan: { phase: "baseline" },
    params: opts.reason ? { reason: opts.reason } : undefined,
    priority: priorityOf(opts),
  });
  await queueCommandForOperation(id, devId, "GET_DEVICE_STATUS", {});
  return { id, warning: offlineWarning(dev) };
}

/**
 * "Cambiar ID" (lib/operations/changeUserId): pasa a un usuario del equipo con un ID
 * que no es la cédula de nadie a la cédula de un empleado. Valida todo lo que se puede
 * saber sin tocar el equipo; si una operación anterior se cortó después de borrar el ID
 * viejo, la reanuda desde su copia.
 */
export async function startChangeUserId(
  devId: string,
  input: { oldUserId: string; employeeId: number; marksFrom: string | null; actorId: number | null; resume?: boolean }
): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const oldUserId = input.oldUserId.trim();
  const previous = await getAsync<{ id: number; stage: string; plan_json: string | null }>(
    `SELECT id, stage, plan_json FROM operations WHERE kind = 'CHANGE_USER_ID' AND dev_id = ? AND user_id = ? ORDER BY id DESC LIMIT 1`,
    [devId, oldUserId]
  );
  if (previous && !TERMINAL_STAGES.has(previous.stage as OperationStage)) return { id: previous.id };
  const prevPlan: ChangeUserIdPlan | null = previous?.plan_json ? JSON.parse(previous.plan_json) : null;

  let plan: ChangeUserIdPlan;
  let first: { cmd: string; params: Record<string, unknown> };
  if (input.resume) {
    if (!previous || !needsResume(previous.stage, prevPlan)) throw new Error("No hay un cambio de ID pendiente de reanudar para este usuario.");
    plan = resumePlan(prevPlan!);
    first = { cmd: "GET_DEVICE_STATUS", params: {} };
  } else {
    if (previous && needsResume(previous.stage, prevPlan)) {
      throw new Error(`Hay un cambio de ID de ${oldUserId} que se cortó a mitad de camino: use “Reanudar”.`);
    }
    const device = await prisma.devices.findUnique({ where: { dev_id: devId }, select: { reported_dev_id: true, firmware: true } });
    if (isPlaceholderDevId(device?.reported_dev_id) || /FC\d/i.test(device?.firmware ?? "")) {
      throw new Error("Es un equipo facial: todavía no se sabe copiar un rostro a otro ID, así que no se puede cambiar el ID aquí.");
    }
    const employee = await prisma.employee.findUnique({ where: { id: input.employeeId }, select: { national_id: true, first_name: true, last_name: true } });
    if (!employee) throw new Error("La persona no existe.");
    const newUserId = cedulaDigits(employee.national_id);
    if (!/^\d+$/.test(newUserId) || Number(newUserId) > 0xffffffff) throw new Error(`La cédula ${employee.national_id} no sirve como ID del equipo.`);
    if (newUserId === oldUserId) throw new Error("El usuario ya tiene la cédula de esa persona como ID.");
    if (await employeeByDeviceUserId(oldUserId)) {
      throw new Error(`El ID ${oldUserId} es la cédula de un empleado: este cambio es para IDs que no son la cédula de nadie.`);
    }
    // Si la persona no está en el alcance de este equipo, la sincronización la quitaría enseguida.
    if (!(await applicableDevices(input.employeeId)).includes(devId)) {
      throw new Error(
        `${employee.first_name} ${employee.last_name} no tiene contrato vigente con la empresa de este equipo: la sincronización la quitaría. Primero regístrele el contrato.`
      );
    }
    const cached = await prisma.users.findMany({ where: { dev_id: devId, user_id: { in: [oldUserId, newUserId] } }, select: { user_id: true } });
    if (!cached.some((u) => u.user_id === oldUserId)) throw new Error(`El ID ${oldUserId} no está en la última lectura del equipo. Relea los usuarios.`);
    if (cached.some((u) => u.user_id === newUserId)) throw new Error(`El ID ${newUserId} ya existe en el equipo.`);
    if (input.marksFrom && !/^\d{4}-\d{2}-\d{2}$/.test(input.marksFrom)) throw new Error("Fecha inválida.");
    const expectedFps = await prisma.enroll_data.count({ where: { dev_id: devId, user_id: oldUserId, backup_number: { gte: 0, lt: MAX_FINGERPRINTS } } });
    plan = newChangeUserIdPlan({ oldUserId, newUserId, employeeId: input.employeeId, marksFrom: input.marksFrom, actorId: input.actorId, expectedFps });
    first = { cmd: "GET_DEVICE_STATUS", params: {} };
  }

  const id = await createOperation({
    kind: "CHANGE_USER_ID",
    label: `${OPERATION_LABELS.CHANGE_USER_ID} ${plan.oldUserId} → ${plan.newUserId}${input.resume ? " (reanudado)" : ""}`,
    devId,
    userId: plan.oldUserId,
    stepTotal: CHANGE_USER_ID_STEPS,
    plan,
  });
  await queueCommandForOperation(id, devId, first.cmd, first.params);
  return { id, warning: offlineWarning(dev) };
}

/**
 * "Recortar huellas" de un equipo (lib/operations/changeUserId, modo trim): a cada
 * usuario con más de 2 huellas según la última lectura le deja 2. Salta a los
 * administradores del equipo. Corre de a un usuario, en cadena. Devuelve la primera
 * operación; el resto se encola sola.
 */
export async function startTrimFingerprints(devId: string, actorId: number | null): Promise<StartResult & { users: number; extra: number }> {
  const dev = await ensureDevice(devId);
  const device = await prisma.devices.findUnique({ where: { dev_id: devId }, select: { reported_dev_id: true, firmware: true } });
  if (isPlaceholderDevId(device?.reported_dev_id) || /FC\d/i.test(device?.firmware ?? "")) {
    throw new Error("Es un equipo facial: el recorte todavía no se puede hacer ahí.");
  }
  const running = await getAsync<{ id: number }>(
    `SELECT id FROM operations WHERE kind = 'CHANGE_USER_ID' AND dev_id = ? AND plan_json LIKE '%"mode":"trim"%'
        AND stage NOT IN ('done','mismatch','error','canceled') ORDER BY id LIMIT 1`,
    [devId]
  );
  if (running) return { id: running.id, users: 0, extra: 0 };

  const rows = await allAsync<{ user_id: string; n: number }>(
    `SELECT ed.user_id, count(*)::int AS n
       FROM enroll_data ed
       LEFT JOIN users u ON u.dev_id = ed.dev_id AND u.user_id = ed.user_id
      WHERE ed.dev_id = ? AND ed.backup_number BETWEEN 0 AND ? AND COALESCE(u.user_privilege, 'USER') = 'USER'
      GROUP BY ed.user_id HAVING count(*) > ?
      ORDER BY count(*) DESC, ed.user_id`,
    [devId, MAX_FINGERPRINTS - 1, PER_PERSON]
  );
  if (rows.length === 0) {
    throw new Error("Según la última lectura, nadie en este equipo tiene más de 2 huellas. Si cree que sí, relea los usuarios primero.");
  }
  const [first, ...rest] = rows.map((r) => r.user_id);
  const chain = { queue: rest, total: rows.length, index: 1, freed: 0, trimmed: 0, skipped: 0 };
  const plan = { ...newTrimPlan(first, chain, actorId), expectedFps: rows[0].n };
  const id = await createOperation({
    kind: "CHANGE_USER_ID",
    label: `Recortar huellas 1/${rows.length} · ID ${first}`,
    devId,
    userId: first,
    stepTotal: CHANGE_USER_ID_STEPS,
    plan,
  });
  await queueCommandForOperation(id, devId, "GET_DEVICE_STATUS", {});
  const extra = rows.reduce((s, r) => s + r.n - PER_PERSON, 0);
  return { id, users: rows.length, extra, warning: offlineWarning(dev) };
}

export async function startSyncLogs(
  devId: string,
  opts: StartOptions & { since?: Date | null; mode?: "year" | "full" } = {}
): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("SYNC_LOGS", devId);
  if (existing) return { id: existing };

  // En lotes (lib/operations/syncLogs): `since` = desde esa fecha (el pull diario,
  // docs/10 §4.6); "year" = el último año, o lo que faltó si la anterior se cortó;
  // "full" = toda la memoria. GET_LOG_DATA toma begin_time/end_time "YYYYMMDD" (docs/05).
  let plan: SyncLogsPlan;
  let label: string;
  if (opts.since) {
    plan = sincePlan(opts.since);
    label = `${OPERATION_LABELS.SYNC_LOGS} (desde ${plan.current?.from})`;
  } else if (opts.mode === "year") {
    const row = await getAsync<{ reported_dev_id: string | null }>(`SELECT reported_dev_id FROM devices WHERE dev_id = ?`, [devId]);
    plan = (await interruptedYearPlan(devId)) ?? yearPlan(isPlaceholderDevId(row?.reported_dev_id));
    label = `${OPERATION_LABELS.SYNC_LOGS} del último año`;
  } else {
    plan = fullPlan();
    label = "Traer todo el historial del equipo";
  }
  const id = await createOperation({
    kind: "SYNC_LOGS",
    label,
    devId,
    stepTotal: planSteps(plan),
    plan,
    priority: priorityOf(opts),
  });
  await queueCommandForOperation(id, devId, "GET_LOG_DATA", logDataParams(plan.current));
  return { id, warning: offlineWarning(dev) };
}

/**
 * "Liberar memoria de marcaciones" (lib/operations/clearLogs): respalda TODAS las
 * marcaciones del equipo en el servidor, verifica que quedaron guardadas y recién
 * ahí las borra del equipo; después comprueba que usuarios y huellas siguen igual.
 * Nunca borra nada del servidor. Arranca leyendo el estado del equipo.
 */
export async function startClearLogs(devId: string): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("CLEAR_LOGS", devId);
  if (existing) return { id: existing };

  const id = await createOperation({
    kind: "CLEAR_LOGS",
    label: OPERATION_LABELS.CLEAR_LOGS,
    devId,
    stepTotal: 5,
    plan: { phase: "before" },
  });
  await queueCommandForOperation(id, devId, "GET_DEVICE_STATUS", {});
  return { id, warning: offlineWarning(dev) };
}

export async function startClearEnrollData(devId: string): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("CLEAR_ENROLL", devId);
  if (existing) return { id: existing };

  const id = await createOperation({ kind: "CLEAR_ENROLL", label: OPERATION_LABELS.CLEAR_ENROLL, devId });
  await queueCommandForOperation(id, devId, "CLEAR_ENROLL_DATA", {});
  return { id, warning: offlineWarning(dev) };
}

export async function startViewBiometrics(devId: string, userId: string): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("VIEW_BIOMETRICS", devId, userId);
  if (existing) return { id: existing };

  const label = `${OPERATION_LABELS.VIEW_BIOMETRICS} de usuario ${userId}`;
  const id = await createOperation({ kind: "VIEW_BIOMETRICS", label, devId, userId });
  await queueCommandForOperation(id, devId, "GET_USER_INFO", { user_id: userId });
  return { id, warning: offlineWarning(dev) };
}

export async function startRefreshStatus(devId: string): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const existing = await findActiveOperation("REFRESH_STATUS", devId);
  if (existing) return { id: existing };

  const id = await createOperation({ kind: "REFRESH_STATUS", label: OPERATION_LABELS.REFRESH_STATUS, devId });
  await queueCommandForOperation(id, devId, "GET_DEVICE_STATUS", {});
  return { id, warning: offlineWarning(dev) };
}

// ---------------------------------------------------------------------------
// Migración de huellas entre dispositivos — ver docs/05-commands-catalog.md
// ("Migración de huellas entre equipos") para la receta verificada
// contra hardware real. CAPTURE_FINGERPRINT lee la forma limpia de 612 bytes
// (GET_USER_INFO, nunca GET_ENROLL_DATA) hacia la copia canónica por
// empleado (`employee_fingerprint`); PUSH_FINGERPRINT la escribe en otro
// equipo donde la persona ya tiene un enrolamiento activo, parchando el
// user_id embebido (offset 608).
// ---------------------------------------------------------------------------

// El número de slot (backup_number) es un índice de orden de registro del
// equipo, no una identidad de dedo — verificado contra hardware real
// (2026-09-08): un dedo índice registrado físicamente quedó en el slot 0, el
// mismo slot que la documentación asociaba a "pulgar derecho". Por eso esto
// nunca pide elegir un número: lee todo lo que el equipo tiene registrado
// para el usuario y lo captura tal cual, uno por slot.
export async function startCaptureFingerprint(
  employeeId: number,
  devId: string,
  deviceUserId: string
): Promise<StartResult> {
  const dev = await ensureDevice(devId);

  const existing = await findActiveOperation("CAPTURE_FINGERPRINT", devId, deviceUserId);
  if (existing) return { id: existing };

  const label = `${OPERATION_LABELS.CAPTURE_FINGERPRINT} de usuario ${deviceUserId}`;
  const id = await createOperation({
    kind: "CAPTURE_FINGERPRINT",
    label,
    devId,
    userId: deviceUserId,
    params: { employeeId },
  });
  await queueCommandForOperation(id, devId, "GET_USER_INFO", { user_id: deviceUserId });
  return { id, warning: offlineWarning(dev) };
}

/**
 * Copia una huella canónica (employee_fingerprint.id) a un equipo donde la
 * persona ya existe, en un slot LIBRE — sobre uno ocupado el equipo responde
 * OK y no escribe nada (docs/05, T9b). El slot se registra como `propagated`
 * recién cuando la relectura lo confirma (advance.ts).
 */
export async function startPushFingerprint(
  employeeId: number,
  fingerprintId: number,
  targetDevId: string,
  opts: StartOptions = {}
): Promise<StartResult> {
  const dev = await ensureDevice(targetDevId);

  const fingerprint = await prisma.employee_fingerprint.findUnique({ where: { id: fingerprintId } });
  if (!fingerprint || fingerprint.employee_id !== employeeId) {
    throw new Error("Esa huella no existe o no es de esta persona.");
  }
  if (fingerprint.template.length < MIN_TEMPLATE_BYTES) {
    throw new Error(
      `La huella capturada mide ${fingerprint.template.length} bytes — se esperaban al menos ${MIN_TEMPLATE_BYTES}. Puede estar corrupta; vuelva a capturarla.`
    );
  }

  const enrollment = await prisma.employee_device_enrollment.findFirst({
    where: { employee_id: employeeId, dev_id: targetDevId, status: "active" },
  });
  if (!enrollment) {
    throw new Error("La persona no tiene un usuario vinculado en el equipo destino.");
  }
  const userId = enrollment.device_user_id;

  const existing = await findActiveOperation("PUSH_FINGERPRINT", targetDevId, userId);
  if (existing) return { id: existing };

  const slot = freeSlot(await usedSlots(targetDevId, userId));
  if (slot === null) {
    throw new Error("El usuario ya tiene los 10 slots de huella ocupados en ese equipo.");
  }

  const label = `${OPERATION_LABELS.PUSH_FINGERPRINT} (slot ${slot}) a usuario ${userId}`;
  const id = await createOperation({
    kind: "PUSH_FINGERPRINT",
    label,
    devId: targetDevId,
    userId,
    params: { employeeId, fingerprintId, backupNumber: slot },
    plan: { phase: "apply" },
    priority: priorityOf(opts),
  });
  await queueCommandForOperation(
    id,
    targetDevId,
    "SET_ENROLL_DATA",
    { user_id: userId, backup_number: slot, enroll_data: "BIN_1" },
    patchTemplateUserId(fingerprint.template, userId)
  );
  return {
    id,
    warning: combineWarnings(
      offlineWarning(dev),
      "La confirmación real es física: que la persona marque asistencia con ese dedo en el equipo destino."
    ),
  };
}

// ---------------------------------------------------------------------------
// Alta de empleado en un equipo nuevo — ver docs/02-architecture.md
// ("Agregar empleado al equipo"). El reconciliador (lib/sync/reconcile.ts)
// llama a esto solo, en segundo plano; el uso manual ("+ Agregar a equipo") es para el caso
// excepcional fuera del grupo (Reunión 3, docs/09 D3). El ID de usuario es la
// cédula del empleado, sin prefijo (Reunión 3 D4: "el ID del biométrico es la
// cédula, en todos los equipos" — llave de la migración) — una colisión con
// esa cédula en el equipo es un conflicto real, no algo que se resuelva
// probando otro número (ver advanceAddEmployeeToDevice). Si la persona ya
// tiene huellas capturadas (employee_fingerprint) se copian de una vez, sin
// pasos manuales extra.
// ---------------------------------------------------------------------------


export interface AddEmployeeToDeviceInput {
  employeeId: number;
  userName: string;
  privilege?: Privilege;
}

export async function startAddEmployeeToDevice(
  devId: string,
  input: AddEmployeeToDeviceInput,
  opts: StartOptions = {}
): Promise<StartResult> {
  const dev = await ensureDevice(devId);
  const userName = input.userName.trim();
  if (!userName) throw new Error("El nombre no puede estar vacío.");

  const employee = await prisma.employee.findUnique({ where: { id: input.employeeId } });
  if (!employee) throw new Error("Empleado no encontrado.");

  // En segundo plano (reconciliador) sí se corre sobre alguien ya vinculado: la
  // sonda encuentra su usuario y solo completa las huellas que le falten.
  const alreadyLinked = await prisma.employee_device_enrollment.findFirst({
    where: { employee_id: input.employeeId, dev_id: devId, status: "active" },
  });
  if (alreadyLinked && !opts.background) {
    throw new Error(`Esta persona ya está vinculada a este equipo (usuario ${alreadyLinked.device_user_id}).`);
  }

  // Clave de idempotencia propia: a esta altura todavía no hay un
  // device_user_id real (se decide recién en el primer paso), así que no se
  // puede usar como `userId` de findActiveOperation igual que el resto de
  // las operaciones.
  const opUserKey = `emp:${input.employeeId}`;
  const existing = await findActiveOperation("ADD_EMPLOYEE_TO_DEVICE", devId, opUserKey);
  if (existing) return { id: existing };

  const cedula = cedulaDigits(employee.national_id);
  if (!cedula) {
    throw new Error(
      `La cédula del empleado ("${employee.national_id}") no tiene dígitos utilizables como ID de equipo.`
    );
  }
  const candidateId = Number(cedula);
  if (!Number.isSafeInteger(candidateId)) {
    throw new Error(`La cédula del empleado ("${employee.national_id}") es demasiado larga para usarse como ID.`);
  }

  const truncatedName = truncateUserName(userName);
  const privilege: Privilege = input.privilege ?? "USER";

  // Hasta 2 huellas por persona y equipo, según la capacidad (lib/fingerprintQuota).
  const pendingFingerprints = (await copyPlanForDevice(devId, [{ employeeId: input.employeeId, cedula }])).copies.get(input.employeeId) ?? [];

  const warning = combineWarnings(
    truncatedName !== userName
      ? `El equipo trunca los nombres a 8 caracteres: se guardará "${truncatedName}".`
      : undefined,
    pendingFingerprints.length > 0
      ? `Esta persona ya tiene ${pendingFingerprints.length} huella(s) capturada(s) — se copiarán a este equipo automáticamente tras crear el usuario.`
      : "Esta persona no tiene huellas capturadas todavía — se creará el usuario, pero hay que registrarle la huella físicamente en algún equipo (o copiarla desde uno donde ya la tenga) para que pueda marcar aquí.",
    privilege !== "USER" && pendingFingerprints.length === 0
      ? `El privilegio "${privilege}" no quedará aplicado hasta que la persona tenga una huella registrada en este equipo — verificado que este firmware lo ignora en silencio sin eso. Se reintenta solo al final, pero puede terminar reportando que no se pudo aplicar todavía.`
      : undefined,
    offlineWarning(dev)
  );

  const label = `${OPERATION_LABELS.ADD_EMPLOYEE_TO_DEVICE} "${truncatedName}" (cédula ${candidateId})`;
  const id = await createOperation({
    kind: "ADD_EMPLOYEE_TO_DEVICE",
    label,
    devId,
    userId: opUserKey,
    params: { employeeId: input.employeeId },
    plan: {
      // Arranca leyendo los totales del equipo (GET_DEVICE_STATUS): ver la fase
      // "baseline" en advance.ts — evita GET_USER_INFO cuando se puede.
      phase: "baseline",
      candidateId,
      attempt: 1,
      userName: truncatedName,
      privilege,
      pendingFingerprints,
      pushedFingerprints: [],
      failedFingerprints: [],
    },
    priority: priorityOf(opts),
  });
  await queueCommandForOperation(id, devId, "GET_DEVICE_STATUS", {});
  return { id, warning };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

interface OperationRowWithDevice extends OperationRow {
  device_last_seen_at: number | null;
}

function toView(row: OperationRowWithDevice): OperationView {
  return {
    id: row.id,
    kind: row.kind,
    label: row.label,
    dev_id: row.dev_id,
    user_id: row.user_id,
    stage: row.stage,
    step_index: row.step_index,
    step_total: row.step_total,
    result_note: row.result_note,
    error_note: row.error_note,
    isTerminal: TERMINAL_STAGES.has(row.stage),
    stageLabel: STAGE_LABELS[row.stage],
    progressLabel: row.step_total > 1 ? `Paso ${row.step_index} de ${row.step_total}` : "",
    deviceOnline: isDeviceOnline(row.device_last_seen_at),
    ageMs: Date.now() - row.created_at,
    note: row.error_note ?? row.result_note,
    created_at: row.created_at,
    updated_at: row.updated_at,
    finished_at: row.finished_at,
  };
}

const OPERATION_SELECT = `
  SELECT o.*, d.last_seen_at AS device_last_seen_at
    FROM operations o
    LEFT JOIN devices d ON d.dev_id = o.dev_id
`;

export async function listActiveOperations(devId?: string): Promise<OperationView[]> {
  await initDb();
  await sweepStaleOperations();
  const rows = await allAsync<OperationRowWithDevice>(
    `${OPERATION_SELECT}
      WHERE o.stage NOT IN ('done','mismatch','error','canceled')
        ${devId ? "AND o.dev_id = ?" : ""}
      ORDER BY o.created_at DESC`,
    devId ? [devId] : []
  );
  return rows.map(toView);
}

export async function listRecentOperations(
  opts: { devId?: string; limit?: number } = {}
): Promise<OperationView[]> {
  await initDb();
  const limit = opts.limit ?? 30;
  const rows = await allAsync<OperationRowWithDevice>(
    `${OPERATION_SELECT}
      ${opts.devId ? "WHERE o.dev_id = ?" : ""}
      ORDER BY o.created_at DESC LIMIT ?`,
    opts.devId ? [opts.devId, limit] : [limit]
  );
  return rows.map(toView);
}

/** Un comando de la cadena de una operación, sin binarios — lo que el panel "Procesando" lista paso a paso. */
export interface OperationStepView {
  trans_id: number;
  cmd_code: string;
  status: string;
  cmd_return_code: string | null;
  user_id: string | null;
  backup_number: number | null;
  updated_at: number;
}

export interface TrackedOperationView extends OperationView {
  steps: OperationStepView[];
}

/**
 * Para el panel global "Procesando" (components/admin/OperationsTracker):
 * todas las operaciones activas —las lance quien las lance, incluido el
 * fan-out automático— más las `ids` que el cliente ya venía siguiendo, para
 * que vea también su estado terminal. Una sola consulta por ciclo de sondeo.
 */
export async function listTrackedOperations(ids: number[]): Promise<TrackedOperationView[]> {
  const active = await listActiveOperations();
  const seen = new Set(active.map((o) => o.id));
  const extra = ids.filter((id) => !seen.has(id));
  const extraRows = extra.length
    ? await allAsync<OperationRowWithDevice>(
        `${OPERATION_SELECT} WHERE o.id IN (${extra.map(() => "?").join(",")})`,
        extra
      )
    : [];
  const views = [...active, ...extraRows.map(toView)];
  if (views.length === 0) return [];

  const opIds = views.map((v) => v.id);
  const cmds = await allAsync<{
    op_id: number;
    trans_id: number;
    cmd_code: string;
    status: string;
    cmd_return_code: string | null;
    cmd_param: string | null;
    updated_at: number;
  }>(
    `SELECT op_id, trans_id, cmd_code, status, cmd_return_code, cmd_param, updated_at
       FROM commands WHERE op_id IN (${opIds.map(() => "?").join(",")})
      ORDER BY trans_id ASC`,
    opIds
  );
  const byOp = new Map<number, OperationStepView[]>();
  for (const c of cmds) {
    let param: { user_id?: unknown; backup_number?: unknown } = {};
    try {
      param = c.cmd_param ? JSON.parse(c.cmd_param) : {};
    } catch {
      // parámetros ilegibles: el paso se muestra sin detalle
    }
    const step: OperationStepView = {
      trans_id: c.trans_id,
      cmd_code: c.cmd_code,
      status: c.status,
      cmd_return_code: c.cmd_return_code,
      user_id: typeof param.user_id === "string" ? param.user_id : null,
      backup_number: typeof param.backup_number === "number" ? param.backup_number : null,
      updated_at: c.updated_at,
    };
    byOp.set(c.op_id, [...(byOp.get(c.op_id) ?? []), step]);
  }
  return views.map((v) => ({ ...v, steps: byOp.get(v.id) ?? [] }));
}

export async function getOperation(id: number): Promise<OperationView | null> {
  await initDb();
  const row = await getAsync<OperationRowWithDevice>(`${OPERATION_SELECT} WHERE o.id = ?`, [id]);
  return row ? toView(row) : null;
}

export interface OperationCommandRow {
  trans_id: number;
  cmd_code: string;
  status: string;
  cmd_param: string | null;
  result_json: string | null;
  cmd_return_code: string | null;
  created_at: number;
  updated_at: number;
}

export async function getOperationCommands(id: number): Promise<OperationCommandRow[]> {
  await initDb();
  return allAsync<OperationCommandRow>(
    `SELECT trans_id, cmd_code, status, cmd_param, result_json, cmd_return_code, created_at, updated_at
       FROM commands WHERE op_id = ? ORDER BY trans_id ASC`,
    [id]
  );
}

export async function cancelOperation(id: number): Promise<{ ok: boolean; reason?: string }> {
  await initDb();
  const op = await getOperationRow(id);
  if (!op) return { ok: false, reason: "La operación no existe." };
  if (TERMINAL_STAGES.has(op.stage)) return { ok: false, reason: "La operación ya terminó." };
  if (!op.current_trans_id) return { ok: false, reason: "No hay un comando en curso para cancelar." };

  // Also cancels a command already delivered to the device ('RUN'), not
  // just one still 'WAIT'ing — this used to refuse that case, but there's
  // nothing unsafe about it: canceling here can't un-send a command the
  // device already has, it only closes our side. If the device reports
  // back anyway afterward, the same terminal-stage guard that protects the
  // stale-sweep's timeouts (advanceOperationForCommand) ignores it. Without
  // this, an operation whose device never responds — which the user has
  // observed happening for real, not hypothetically — is stuck until the
  // 3-10 minute stale-sweep gets to it, with no way to close it sooner.
  const { changes } = await runAsync(
    `UPDATE commands SET status = 'ERROR', cmd_return_code = 'CANCELED',
            updated_at = ${NOW_MS}
      WHERE trans_id = ? AND status IN ('WAIT','RUN')`,
    [op.current_trans_id]
  );
  if (changes === 0) {
    // The command already got a real result; the operation just hasn't
    // caught up to it yet (a narrow race, not the common case).
    return { ok: false, reason: "El comando ya tiene una respuesta; la operación se actualizará sola." };
  }
  await finishOperation(id, "canceled", "Cancelada manualmente.");
  return { ok: true };
}
