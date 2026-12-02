// Cuántas huellas de cada persona se copian a un equipo (2026-12-02).
//
// Antes se copiaban las 10 primeras huellas de la persona a cada equipo de su alcance.
// Un mismo dedo enrolado en dos sedes da dos plantillas distintas (el equipo no puede
// saber que es el mismo dedo), así que en un grupo que comparte empleados cada persona
// llegaba a 10 huellas en cada equipo y los equipos se llenaron (1 000 huellas). Regla:
//
//   - Meta: PER_PERSON (2) huellas por persona y equipo. Cuentan TODAS las que ya tiene
//     ahí, físicas o copiadas. Las enroladas en el equipo nunca se tocan.
//   - Primero, una a cada persona que no tiene ninguna, mientras el equipo no esté lleno.
//   - La segunda, solo si el equipo queda por debajo de la reserva (90 % de la capacidad):
//     el 10 % libre es para que la sede enrole gente nueva en el teclado.
//   - La segunda, de otra sede que la primera si se puede (más chance de que sea otro dedo).
//   - Una copia que falló hace menos de 24 h no se vuelve a intentar.
//
// Función pura: lib/fingerprints.ts (copyPlanForDevice) junta los datos.

export const PER_PERSON = 2;
export const RESERVE_PCT = 10;
export const FAILURE_BACKOFF_MS = 24 * 3600 * 1000;

/** Capacidad de huellas del equipo (WS535: 1 000, visto en producción el 2026-12-02). */
export function deviceCapacity(): number {
  const n = Number(process.env.DEVICE_FP_CAPACITY ?? 1000);
  return Number.isInteger(n) && n > 0 ? n : 1000;
}

/** Hasta dónde se copia la segunda huella: capacidad menos la reserva. */
export function reserveLine(capacity: number = deviceCapacity()): number {
  return Math.floor(capacity * (1 - RESERVE_PCT / 100));
}

export interface QuotaCandidate {
  id: number;
  /** Equipo donde se enroló (para preferir otra sede en la segunda copia). */
  source: string | null;
}

export interface QuotaPerson {
  employeeId: number;
  /** Huellas que ya tiene en este equipo (cualquier origen). */
  have: number;
  /** Equipos de origen de las que ya tiene en este equipo. */
  presentSources: Array<string | null>;
  /** Sus huellas que se podrían copiar, de la más antigua a la más nueva. */
  candidates: QuotaCandidate[];
}

export interface QuotaResult {
  /** employeeId → huellas a copiar (0, 1 o 2). Solo aparece quien recibe alguna. */
  copies: Map<number, number[]>;
  /** Personas sin ninguna huella en el equipo que se quedan sin copia porque está lleno. */
  leftWithout: number[];
  /** Total de huellas del equipo si se escriben todas las copias. */
  fpAfter: number;
}

export function allocateCopies(people: QuotaPerson[], fpCount: number, capacity: number = deviceCapacity()): QuotaResult {
  const copies = new Map<number, number[]>();
  const leftWithout: number[] = [];
  const line = reserveLine(capacity);
  let fp = fpCount;
  const ordered = [...people].sort((a, b) => a.employeeId - b.employeeId);

  // 1) Una a quien no tiene ninguna, hasta llenar.
  for (const p of ordered) {
    if (p.have > 0 || p.candidates.length === 0) continue;
    if (fp >= capacity) {
      leftWithout.push(p.employeeId);
      continue;
    }
    copies.set(p.employeeId, [p.candidates[0].id]);
    fp++;
  }

  // 2) La segunda, mientras se respete la reserva.
  for (const p of ordered) {
    if (fp >= line) break;
    const given = copies.get(p.employeeId) ?? [];
    if (p.have + given.length >= PER_PERSON) continue;
    if (p.have + given.length === 0) continue; // sin candidatas
    const used = new Set(given);
    const sources = new Set([...p.presentSources, ...p.candidates.filter((c) => used.has(c.id)).map((c) => c.source)]);
    const rest = p.candidates.filter((c) => !used.has(c.id));
    const pick = rest.find((c) => !sources.has(c.source)) ?? rest[0];
    if (!pick) continue;
    copies.set(p.employeeId, [...given, pick.id]);
    fp++;
  }

  return { copies, leftWithout, fpAfter: fp };
}

/** Las huellas que hay que quitarle a un usuario para dejarle PER_PERSON: prefiere conservar las físicas. */
export function slotsToKeep(slots: Array<{ slot: number; physical: boolean }>, keep: number = PER_PERSON): number[] {
  return [...slots]
    .sort((a, b) => Number(b.physical) - Number(a.physical) || a.slot - b.slot)
    .slice(0, keep)
    .map((s) => s.slot)
    .sort((a, b) => a - b);
}
