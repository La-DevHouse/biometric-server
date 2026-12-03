# Implicaciones de modelo de datos — Reunión 4

Solo describe el impacto: no edita `prisma/schema.prisma` ni `docs/08`/`docs/10`. Prefijo: **`M-`**.
Se contrasta con el schema de `main` al 2026-12-02 (`ab8c715`). Los ids `H-` son de `03-hallazgos.md`.

Reglas del repo que aplican:
- El ID del usuario en el equipo es la cédula.
- Toda server action nueva valida con `allow({...})` y toda lista filtra por `access.companyIds` (`docs/18`).
- Los cambios de schema van con `prisma migrate`.
- `attendance_logs` no se reescribe: las reglas se aplican al leer.

## Resumen

| # | Tabla / campo | Estado | Origen |
| --- | --- | --- | --- |
| M-01 | Historial de salarios por contrato (`employment_salary`) | tabla nueva (fase de nómina) | H-35, H-38 |
| M-02 | Importar el historial de salarios por archivo | lógica (sobre M-01) | H-36 |
| M-03 | Reglas del día: hora de corte por empresa, descanso medido, días con una sola marcación | campo nuevo + lógica | H-12, H-17, H-31 |
| M-04 | Horario por persona y día (`employment_day_shift`) | tabla nueva | H-13 |
| M-05 | Filtro por trabajador en la asistencia | sin cambio | H-01, H-09 |
| M-06 | Marcó en otra sede o empresa del grupo | lógica | H-03 |
| M-07 | Contrato en una empresa y marcaciones en otra (Clip y Farmalido) | sin cambio (pregunta) | H-45 |
| M-08 | Nómina oficial y paralela en una misma empresa | pregunta (fase de nómina) | H-40 |

## Detalle

### M-01 · Historial de salarios (fase de nómina)
**Hoy:** el schema no tiene salarios. `employment` tiene `payroll_ref` y `payroll_type`, nada más.

**Cambio:** una tabla `employment_salary (employment_id, effective_from, amount, currency, …)`. El
"historial unificado por trabajador del grupo" (H-35) sería una consulta sobre los contratos de la
persona en las empresas del mismo `company_group`, **sin** hacer el contrato "del grupo". Así se mantiene
`docs/10` (contrato → una empresa).

**Constancias (H-38):** necesitan el monto, así que dependen de esta tabla. `client_company` ya tiene
`legal_rep_*` para la firma.

### M-02 · Importar el historial de salarios
**Cambio:** un import por archivo con el mismo patrón que `docs/14` (vista previa, todo o nada), que
escribe en M-01. Sin migración propia. Depende de muestras reales del histórico que tenga ALCO.

### M-03 · Reglas del día laboral
**Hoy:** la salida de madrugada pasa al día anterior solo si el turno de ese día cruza la medianoche
(`shift.crosses_midnight`, `assignMarksToDays` en `lib/attendance/compute.ts:182`). Sin horario, o con un
turno diurno que se alarga, cuenta la fecha de calendario. Un día con una marcación queda
`incomplete`. Las marcaciones del medio (almuerzo) no cuentan.

**Cambios posibles:**
- **Hora de corte** (`H-12`): `day_cutoff String?` (`"HH:MM"`, null = 00:00) en `client_company`, que
  `schedule_group` pueda sobrescribir como hace con las tolerancias. Lo marcado antes del corte cuenta
  para el día anterior, haya horario o no. Columna nullable, sin datos que mover. Después, "Recalcular"
  los períodos afectados. **Recomendado.**
- **Descanso medido** (`H-17`): con descanso en el turno y 4 marcaciones, la 2.ª y la 3.ª serían la
  salida y el regreso del almuerzo, y se guardaría `attendance_day.break_minutes Int?`. Alimenta H-08.
  Queda abierto qué hacer con 3 marcaciones.
- **Solo entrada** (`H-31`): una opción por horario o turno, "basta la entrada", para que un día con una
  marcación salga presente. Campo booleano en `shift` o en `schedule_group`.

Ninguno se decide sin la respuesta de Ezequiel (`05` → preguntas).

### M-04 · Horario día por día
**Hoy:** el horario es un patrón semanal. `employment_schedule` dice desde qué fecha rige un
`schedule_group`, y `shift.workdays`, qué días toca cada turno. Un horario que cambia a diario no cabe
así sin crear un horario por persona y semana.

**Cambio:** tabla `employment_day_shift (employment_id, date, shift_id | start_time/end_time, source:
import|manual, import_run_id)`, única por `(employment_id, date)`. Si hay fila para ese día, el motor la
usa; si no, usa el patrón semanal. El import del archivo del cliente (H-13) escribe aquí. Implica tocar
`planForDate` (`lib/attendance/engine.ts:48`).

**Pendiente:** se decide cuando lleguen los formatos de horario (H-14).

### M-05 · Filtro por trabajador
**Sin cambio de schema.** Es un parámetro `employee_id` más en `CompanyAttendanceFilters`
(`lib/companyAttendance.ts:39`) y en las consultas de `lib/attendance/reports.ts` / `queries.ts`.

### M-06 · Marcó en otra sede
**Hoy:** `CompanyAttendanceRow` ya trae `site_id` y `site_name`. `attendance_day` no guarda dónde se marcó.

**Cambio:** calcularlo al leer, comparando la empresa de la sede de cada marcación con la del contrato
(y con `employment.site_id` si existe, que es informativa y puede ser null). No hace falta un campo.

### M-07 · Persona con contrato en una empresa y marcaciones en otra
**Sin cambio de schema** si Clip está en el grupo de Farmalido con "compartir empleados": un contrato en
Clip ya ve los equipos de Farmalido (`lib/scope.ts:29`). Si no deben estar en el mismo grupo, haría
falta un alcance de equipos por contrato, y eso choca con `docs/10`. Se decide con la pregunta de H-45.

### M-08 · Nómina paralela (fase de nómina)
**Opciones:** (a) atributo `employment.payroll_kind {official, parallel}`; (b) una segunda
`client_company` "espejo". La (a) es más simple, pero toca parafiscales y exportes.

**Pendiente:** antes, decidir si entra en el alcance.
