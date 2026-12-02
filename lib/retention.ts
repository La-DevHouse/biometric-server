// Retención de tablas que solo sirven para diagnóstico (2026-12-02). raw_traffic guarda
// cada pedido y respuesta de cada equipo; sin límite llegó a 7,8 GB y, junto con un
// bucle de copias, llenó el disco. Se conservan los últimos días; lo demás se borra de
// a tandas (sin bloquear la tabla) y el autovacuum reusa el espacio.
import { runAsync } from "@/lib/db";

/** Días de raw_traffic que se conservan (env RAW_TRAFFIC_RETENTION_DAYS, 7 por defecto). */
export function rawTrafficRetentionDays(): number {
  const n = Number(process.env.RAW_TRAFFIC_RETENTION_DAYS ?? 7);
  return Number.isInteger(n) && n >= 1 ? n : 7;
}

const BATCH = 20_000;

/** Borra el tráfico más viejo que la retención. Devuelve cuántas filas borró. */
export async function pruneRawTraffic(days: number = rawTrafficRetentionDays(), now: number = Date.now()): Promise<number> {
  const cutoff = now - days * 24 * 3600 * 1000;
  let total = 0;
  for (;;) {
    const { changes } = await runAsync(
      `DELETE FROM raw_traffic WHERE id IN (SELECT id FROM raw_traffic WHERE created_at < ? LIMIT ${BATCH})`,
      [cutoff]
    );
    total += changes;
    if (changes < BATCH) return total;
  }
}
