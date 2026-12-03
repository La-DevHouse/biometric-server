# Hallazgos — Reunión 4

Pedidos, cambios y decisiones de Ezequiel en la Reunión 4 (2026-11-20), por área. Fuente:
`00-transcripcion-limpia.md` (ids `S..`). Se contrasta con el código de `main` al 2026-12-02
(`ab8c715`) y con las decisiones de `docs/`. Prefijo: **`H-`**. Impacto en datos:
`04-implicaciones-modelo-datos.md`. Lista de trabajo: `05-punch-list.md`. No hay `01-contexto.md`.

Tipo: `confirmación` (valida lo construido o decidido) · `cambio` (ajuste a lo existente) · `nuevo`
(no existe) · `bug` (lo decidido no está como se decidió) · `decisión` (cierra algo que estaba abierto)
· `pregunta` (sin definir).

---

# Panel

## Empresa → Asistencia

### [H-01] Filtrar la asistencia por trabajador
- **Segmentos:** S15, S37, S67
- **Qué dijo Ezequiel:** las empresas piden "pásame la asistencia de esta persona" durante el mes y al
  liquidar a alguien. Hoy bajan la de toda la empresa, la ordenan en Excel y mandan una captura. De
  todo el biométrico, lo que más usan es bajar la asistencia, y por eso pidió este filtro.
- **Sistema hoy:** Empresa → Asistencia filtra por fecha, sede, estado (Por día) y tipo (Incidencias)
  (`app/admin/empresas/[id]/asistencia/page.tsx:50`). No filtra por persona. La asistencia de una
  persona se ve en su ficha, pero no se descarga (H-09).
- **Cambio pedido:** filtro por trabajador en Marcaciones, Por día, Consolidado e Incidencias, y que el
  `.xlsx` respete ese filtro.
- **Tipo:** nuevo
- **Impacto:** código (`asistencia/page.tsx`, `DaysView.tsx`, `ReportsView.tsx`, `asistencia/export/route.ts`, `asistencia/reporte/route.ts`) · `M-05`
- **Pregunta abierta:** ninguna. **El equipo lo prometió para el fin de semana del 21 y 22 de
  noviembre (S67), y no hay commits entre el 2026-11-16 y el 2026-12-02 que lo agreguen.** Promesa vencida.

### [H-02] Filtros más completos en la tabla "Por día"
- **Segmentos:** S16
- **Qué dijo Ezequiel:** "que el filtro sea más robusto, que se pueda filtrar por lo que se quiera",
  sobre la misma tabla.
- **Sistema hoy:** Por día ya filtra por estado (`DaysView.tsx:145`). No filtra por horas extra
  ni por otras columnas.
- **Cambio pedido:** filtrar también por "con horas extra" y, con H-01, por persona.
- **Tipo:** cambio
- **Impacto:** código (`DaysView.tsx`, `lib/attendance/queries.ts`)
- **Pregunta abierta:** ¿qué otras columnas usarían para filtrar, aparte de estado, extra y trabajador?

### [H-03] Resaltar las marcaciones hechas en otra sede o empresa del grupo
- **Segmentos:** S33, S34
- **Decisión previa:** `docs/11` C4/R3 (asistencia por contrato, con las marcaciones de cualquier equipo
  del alcance). Lo **confirma** y pide un paso más.
- **Qué dijo Ezequiel:** quiere ver en una sola vista la asistencia de todos los biométricos del grupo,
  con una marca (por ejemplo en amarillo) en cada registro hecho fuera de la sede donde la persona
  está asignada. Así quien arma la nómina de una tienda no tiene que buscar al trabajador en otra.
- **Sistema hoy:** ya se juntan en la asistencia de la empresa las marcaciones de todos los equipos del
  grupo cuando el grupo comparte empleados (`lib/companyAttendance.ts:6-10`, `lib/scope.ts:29`). Cada
  fila de Marcaciones muestra la sede del equipo (`asistencia/page.tsx:229`); "Por día" no la muestra.
  No se distingue si esa sede es de otra empresa ni si es distinta de la sede del contrato.
- **Cambio pedido:** marcar visualmente y en el `.xlsx` las marcaciones hechas en una sede distinta de
  la del contrato, o de otra empresa del grupo.
- **Tipo:** cambio
- **Impacto:** código (`lib/companyAttendance.ts`, `asistencia/page.tsx`, `DaysView.tsx`, export) · `M-06`
- **Pregunta abierta:** ¿cuenta como "fuera de lugar" una marcación en otra sede de la **misma**
  empresa, o solo la hecha en otra empresa del grupo? La sede del contrato es informativa
  (`docs/19`), así que con contratos sin sede solo se puede comparar por empresa.

### [H-04] Repetidas a menos de 3 minutos cuentan como una
- **Segmentos:** S14, S20
- **Qué dijo Ezequiel:** "más que suficiente": hay quien deja el dedo pegado o vuelve a marcar.
- **Sistema hoy:** ventana de 180 s (`lib/companyAttendance.ts:91-104`). **Ojo:** al explicarlo se
  dijo "se toma la más reciente", pero el código conserva la **primera** de la ráfaga.
- **Cambio pedido:** ninguno.
- **Tipo:** confirmación
- **Impacto:** —

### [H-05] Con más de dos marcaciones en el día, cuentan la primera y la última
- **Segmentos:** S21
- **Qué dijo Ezequiel:** caso de quien vuelve a marcar a media mañana por duda. Lo aprobó ("el sistema
  se ha ido adaptando a esa conversación").
- **Sistema hoy:** `lib/attendance/compute.ts:93-97` (primera y última marcación del día).
- **Tipo:** confirmación
- **Impacto:** —

### [H-06] Corregir una marcación con el lápiz
- **Segmentos:** S17
- **Qué dijo Ezequiel:** en el sistema actual no lo pueden hacer.
- **Sistema hoy:** correcciones manuales con motivo (`lib/attendance/corrections.ts`, `docs/16`).
- **Tipo:** confirmación
- **Impacto:** —

### [H-07] Consolidado e incidencias necesitan un horario
- **Segmentos:** S22
- **Qué dijo Ezequiel:** "Perfecto".
- **Sistema hoy:** sin horario, el día queda "Sin horario" y no hay tardanzas ni incidencias
  (`lib/attendance/compute.ts:107-110`, `docs/16`).
- **Tipo:** confirmación
- **Impacto:** — (pero ver H-13: sin horarios cargados, casi todas las empresas verán el consolidado vacío)

### [H-08] Métricas de puntualidad y descansos para informes a las empresas
- **Segmentos:** S43, S67
- **Qué dijo Ezequiel:** le gustaría pasar informes a las empresas, por ejemplo para ver que un
  trabajador se toma media hora de más todos los días. Al cierre (S67) matizó: "las métricas las sacan
  con la nómina".
- **Sistema hoy:** Consolidado e Incidencias por período (`docs/17`). No hay métricas de tendencia
  ni de descansos.
- **Cambio pedido:** reporte de métricas para la empresa cliente.
- **Tipo:** nuevo
- **Impacto:** código (`lib/attendance/reports.ts`) · fase posterior
- **Pregunta abierta:** ¿qué métricas concretas y para quién (ALCO o la empresa cliente)?

## Empleado → ficha

### [H-09] Descargar la asistencia desde la ficha del empleado
- **Segmentos:** S37
- **Qué dijo Ezequiel:** preguntó por qué no se puede descargar desde ahí.
- **Sistema hoy:** `app/admin/empleados/[id]/asistencia/page.tsx` muestra la asistencia de la persona
  sin botón de descarga. Solo se descarga desde la empresa.
- **Cambio pedido:** botón `.xlsx` en la ficha, con el mismo rango de fechas.
- **Tipo:** nuevo
- **Impacto:** código (`app/admin/empleados/[id]/asistencia/page.tsx`, `components/admin/AttendanceExportButton.tsx`)

### [H-10] ¿Todos los empleados quedan en todos los equipos?
- **Segmentos:** S36
- **Qué dijo Ezequiel:** en Adempiere "se suponía" que sí, pero a veces la huella no llegaba.
- **Sistema hoy:** el reconciliador copia a los equipos del alcance (sedes de la empresa y, si el grupo
  comparte empleados, las del grupo) **hasta 2 huellas por persona y equipo**. Si el equipo está lleno,
  la copia espera 24 h (`lib/sync/reconcile.ts:204`, `lib/fingerprintQuota.ts`, `docs/10` R10).
- **Cambio pedido:** ninguno; se le explicó en la demo.
- **Tipo:** confirmación
- **Impacto:** —
- **Pregunta abierta:** ver H-27 (si Farmalido está configurado como grupo que comparte empleados).

### [H-11] Alta de empleado por foto de la cédula; contrato con empresa y fecha como únicos obligatorios
- **Segmentos:** S29
- **Sistema hoy:** `lib/documentVision.ts` (foto de cédula). En `employment`, solo `company_id` y
  `start_date` son obligatorios (`prisma/schema.prisma`).
- **Tipo:** confirmación
- **Impacto:** —

## Horarios

### [H-12] Turnos que pasan de la medianoche sin horario cargado: dónde termina el día
- **Segmentos:** S19
- **Qué dijo Ezequiel:** en Orión hay quien entra a las 7 p. m. y sale a las 7 a. m., o sale a la 1 a. m.
  Propone configurar por empresa que el día termine a las "26 horas", o que empiece a las 3 o 4 a. m.
  Galepso nunca lo logró.
- **Sistema hoy:** con un turno marcado como nocturno, la salida de madrugada cuenta para el día en que
  empezó el turno, hasta 6 h después del fin (`docs/16` línea 53, `shift.crosses_midnight`). **Sin
  horario**, o con un turno diurno que se alarga (4 p. m.–10 p. m. con salida a la 1 a. m.), las
  marcaciones se reparten por fecha de calendario (`assignMarksToDays`, `lib/attendance/compute.ts:182`).
  Quien sale a la 1 a. m. queda partido en dos días. **En la demo se dijo que "por defecto ya pasa de
  un día al otro": solo es así si el turno está marcado como nocturno.**
- **Cambio pedido:** hora de corte del día configurable por empresa (o deducir la jornada de las
  marcaciones) para los contratos sin horario.
- **Tipo:** cambio
- **Impacto:** código (`lib/attendance/engine.ts`, `compute.ts`) · `M-03` · `docs/16`
- **Pregunta abierta:** ¿a qué hora debe cortar el día en Orión? ¿Una hora para toda la empresa? Si
  esas empresas van a tener turno nocturno cargado, el caso ya está cubierto y esto baja de prioridad.

### [H-13] Cargar los horarios desde el Excel o la foto que manda el cliente
- **Segmentos:** S23, S26, S27, S40
- **Qué dijo Ezequiel:** no va a cargar horarios a mano. Las empresas los mandan 2–3 días antes de la
  nómina y cambian a diario. Solo le sirve si el sistema lee el archivo o la imagen. Es útil sobre todo
  en los colegios, que tienen horarios estables. Ya usaban Gemini para resumir imágenes de horarios.
- **Sistema hoy:** el horario se crea a mano (Horarios → turnos) y se asigna por contrato con fecha de
  vigencia (`employment_schedule`, `docs/16`). No hay importación de horarios. El equipo dijo en la
  reunión "creo que eso va para la fase 2".
- **Cambio pedido:** importar horarios (estructura de turnos y asignación por persona) desde Excel o
  foto, con lectura por IA.
- **Tipo:** nuevo
- **Impacto:** código nuevo (`lib/import/`, `lib/documentVision.ts`) · `M-04` · alcance
- **Pregunta abierta:** ¿entra en la Fase 1 o en la segunda fase? Sin esto, el Consolidado y las
  Incidencias quedan vacíos para casi todas las empresas (H-07).

### [H-14] Muestras de los formatos de horario que mandan las empresas
- **Segmentos:** S28
- **Qué dijo Ezequiel:** de acuerdo, ALCO pide a sus clientes los horarios como los mandan hoy.
- **Tipo:** decisión (material pendiente de Ezequiel)
- **Impacto:** bloquea el diseño de H-13

### [H-15] Tolerancias y regla de ausencia
- **Segmentos:** S39
- **Qué dijo Ezequiel:** "no marcó, ausente" sería lo ideal, pero los patronos son flexibles y a veces
  dicen que sí asistió. Le gustaron las tolerancias.
- **Sistema hoy:** `absence_rule` = `no_check_in | no_marks | under_hours`, por empresa u horario
  (`lib/attendance/compute.ts:14`).
- **Tipo:** confirmación
- **Impacto:** —

### [H-16] Varios turnos en un horario, asignado en el contrato
- **Segmentos:** S40
- **Qué dijo Ezequiel:** temía tener que asignarlo empleado por empleado. Se le dijo que se cargaría
  desde el archivo (H-13).
- **Tipo:** confirmación
- **Impacto:** —

### [H-17] Descanso y almuerzo: opcional, con tolerancia distinta por empresa
- **Segmentos:** S41, S42
- **Qué dijo Ezequiel:** algunas empresas marcan el descanso y otras no. Hay descansos de 15 min como
  máximo, empresas que toleran 5–10 min en el almuerzo y empresas que no dejan salir. Hay gente que
  marca al mediodía aunque se le pidió que no.
- **Sistema hoy:** el turno tiene `break_start`/`break_end` (`prisma/schema.prisma:547-548`). Con
  marcaciones al mediodía se toman la primera y la última del día (H-05). No hay tolerancia de
  descanso ni se mide el exceso de descanso.
- **Cambio pedido:** no lo pidió como cambio concreto. Se cruza con H-08 (detectar descansos largos).
- **Tipo:** pregunta
- **Impacto:** posible `M-03`
- **Pregunta abierta:** ¿hace falta medir el descanso (marcaciones de mediodía) o basta con primera y
  última?

### [H-18] "Entrada y salida variable" no se entiende
- **Segmentos:** S41
- **Qué dijo Ezequiel:** no sabía qué significa. El equipo supuso en voz alta que es "sin hora fija".
- **Sistema hoy:** `variable_in_out` = solo cuenta horas, sin tardanza ni salida anticipada (`docs/16`
  línea 60).
- **Cambio pedido:** texto de ayuda en el formulario del turno.
- **Tipo:** cambio (texto)
- **Impacto:** código (formulario de turno en `app/admin/horarios`)

## Empresa → Puestos y departamentos

### [H-19] Duplicados por género (profesor/profesora) se unen al importar
- **Segmentos:** S38
- **Sistema hoy:** la importación guarda alias cuando un cargo se une a otro (`lib/import/apply.ts:30`).
- **Tipo:** confirmación
- **Impacto:** —

## Empresas y sedes

### [H-20] Empresa desde el RIF, grupos, sedes, logo, y el equipo asignado a la sede
- **Segmentos:** S05, S06, S08
- **Decisión previa:** `docs/10` (dispositivo → sede). Lo **confirma**: "el dispositivo normalmente está
  limitado a un espacio físico".
- **Tipo:** confirmación
- **Impacto:** —

## Equipo → Usuarios

### [H-21] Buscador en la lista de usuarios del equipo
- **Segmentos:** S11, S12
- **Qué dijo Ezequiel:** para borrar a los que ya no trabajan necesita encontrarlos. Ctrl+F no le
  sirvió en la vista que estaba usando.
- **Sistema hoy:** `app/admin/dispositivos/[devId]/usuarios/page.tsx` lista los usuarios y marca "sin
  empleado" (línea 159). No tiene buscador ni filtro. La lista con borrado solo la ve el administrador
  (línea 111).
- **Cambio pedido:** buscador por nombre o ID arriba de la lista, y filtro "solo sin empleado".
- **Tipo:** nuevo
- **Impacto:** código (`usuarios/page.tsx`)

### [H-22] Borrar a mano los usuarios sin empleado, con confirmación
- **Segmentos:** S10, S11, S12
- **Qué dijo Ezequiel:** "esa es la lista de trabajadores que hay que sacar". Le gustó que la lista se
  actualice al borrar.
- **Sistema hoy:** Eliminar usuario con confirmación en el detalle del equipo.
- **Tipo:** confirmación
- **Impacto:** —
- **Pregunta abierta:** ¿le sirve borrar de a uno, o necesita borrar en bloque (33 en un equipo)? No
  lo pidió.

### [H-23] El sistema solo borra solo a quienes son empleados registrados
- **Segmentos:** S01
- **Sistema hoy:** el reconciliador solo quita IDs que son la cédula de un empleado (`docs/10`,
  `usuarios/page.tsx:78`).
- **Tipo:** confirmación
- **Impacto:** —

### [H-24] Usuario enrolado con un ID mal tecleado (el caso del "2")
- **Segmentos:** S01
- **Qué dijo Ezequiel:** alguien borró la cédula al enrolar y la huella quedó en el ID "2". Hoy tiene
  que ir físicamente al equipo a arreglarlo.
- **Sistema hoy:** **Cambiar ID** (`84dd49c`, 2026-12-02, solo administradores) pasa un usuario del
  equipo a la cédula de un empleado. Se hizo después de la reunión. La cadena completa no está
  verificada contra un equipo real (`docs/19`).
- **Tipo:** confirmación (resuelto después de la reunión)
- **Impacto:** — · avisarle a Ezequiel que existe

## Cuentas

### [H-25] Cuentas de usuario y auditoría
- **Segmentos:** S48
- **Qué dijo Ezequiel:** lo comparó con el historial de un Drive. Le pareció bien.
- **Tipo:** confirmación
- **Impacto:** —

# Equipos y biométricos

### [H-26] Conectar un equipo poniéndole IP y puerto; aparece pendiente con su serial
- **Segmentos:** S02, S04
- **Qué dijo Ezequiel:** preguntó si se hace en el equipo y no desde el sistema. Se le mostró en vivo
  con un equipo.
- **Sistema hoy:** así funciona (`docs/03`). Choca con una regla del repo:
  > **Servidor de desarrollo está en Nuremberg; producción va en Ashburn** por latencia medida (~2x
  > mejor). No desplegar dispositivos reales contra el servidor de Nuremberg.

  y con `docs/19`: el servidor al que apuntan los equipos se llama `grupo-alco-test-ubuntu-4gb-nbg1-1`.
  Cada equipo que se migra queda con esa IP quemada.
- **Tipo:** confirmación · **choque con `CLAUDE.md`**
- **Impacto:** infraestructura (`docs/06`) · decisión interna antes de migrar los equipos de H-29

### [H-27] Que el trabajador pueda marcar en cualquier tienda del grupo
- **Segmentos:** S31, S36
- **Qué dijo Ezequiel:** en Farmalido (6 tiendas, empresas distintas del grupo) quiere que la huella esté
  en todos los equipos. En Adempiere "en teoría" era así, pero a veces la huella no llegaba.
- **Sistema hoy:** si el grupo tiene "compartir empleados" activado, el reconciliador copia a todos los
  equipos del grupo (`lib/scope.ts:29-42`, `lib/sync/reconcile.ts:204`), con el tope de 2 huellas y el
  10 % de reserva.
- **Cambio pedido:** ninguno de código. Verificar que Farmalido esté como grupo con compartir empleados.
- **Tipo:** confirmación
- **Impacto:** verificación en producción (solo lectura)
- **Pregunta abierta:** con 140 personas y 6 tiendas son 280 huellas por equipo, dentro de las 1.000.
  ¿Es así en los demás grupos?

### [H-28] El sistema recoge las marcaciones viejas del equipo, aunque tarde en ponerse al día
- **Segmentos:** S25
- **Qué dijo Ezequiel:** es una ventaja: no se pierden las marcaciones de antes del cambio.
- **Sistema hoy:** marcaciones en lotes trimestrales, último año (`b45ebca`). En Cleveland, Humboldt y
  El Castillo el equipo corta el historial antes de tiempo (`docs/19`, `docs/05` GET_LOG_DATA).
- **Tipo:** confirmación
- **Impacto:** — · no prometer que trae "todo"

### [H-29] Migrar los equipos que faltan (unos 7, de Perfume Factory)
- **Segmentos:** S50, S51
- **Qué dijo Ezequiel:** faltan 7, de un total de 24 o 25. Pensaba pasar por dos sedes el lunes 23 y por
  otra el martes 24 de noviembre.
- **Tipo:** decisión (operación)
- **Impacto:** depende de H-26
- **Pregunta abierta:** ¿se hicieron esas visitas? ¿Cuántos equipos quedan por migrar hoy?

### [H-30] Probar el equipo facial en la panadería y el restaurante
- **Segmentos:** S49
- **Qué dijo Ezequiel:** ahí la huella falla por manos sucias o guantes.
- **Sistema hoy:** los faciales funcionan con particularidades (dev_id placeholder, errores
  intermitentes, `CLAUDE.md`). Hay un facial con `FK_DEV` sin diagnosticar (`docs/19`).
- **Tipo:** nuevo (prueba)
- **Impacto:** operación
- **Pregunta abierta:** ¿qué sede y cuándo?

### [H-31] Docentes que solo marcan la entrada
- **Segmentos:** S61
- **Qué dijo Ezequiel:** en el colegio Ilustre los profesores no marcan la salida, porque salen por otra
  puerta. La gerencia lo acepta.
- **Sistema hoy:** un día con una sola marcación queda "Incompleto" (`DayStatus` en
  `lib/attendance/compute.ts:16-24`) y aparece en Incidencias.
- **Cambio pedido:** no lo pidió. Pero todos los días de esos docentes van a salir incompletos.
- **Tipo:** pregunta
- **Impacto:** posible `M-03`
- **Pregunta abierta:** ¿cómo deben salir esos días: presentes con jornada completa, o solo con la
  entrada?

### [H-32] Empresas sin biométrico
- **Segmentos:** S51, S52, S59
- **Qué dijo Ezequiel:** cerca del 90 % de las empresas tiene biométrico. No lo tienen Nueva Esparta, dos
  de Maracaná, Simón Díaz y American World. Le gustaría que al menos Simón Díaz marque. Los dueños de
  restaurantes y pollerías prefieren no marcar.
- **Tipo:** pregunta (comercial)
- **Impacto:** —
- **Pregunta abierta:** ¿la asistencia de esas empresas se carga en el sistema de algún modo, o quedan
  fuera hasta que tengan equipo?

### [H-33] Video tutorial para el personal de ALCO
- **Segmentos:** S07
- **Qué dijo Ezequiel:** quiere un video para que su personal (se mencionó a Susana) sepa conectar un
  equipo y migrarlo sin el equipo de La DevHouse. Tramo con mucho ruido.
- **Tipo:** nuevo
- **Impacto:** material de soporte
- **Pregunta abierta:** ¿qué debe cubrir: solo apuntar el equipo, o también asignarlo y limpiar
  usuarios?

# Nómina (próxima fase)

### [H-34] La asistencia debe alimentar la nómina sin pasar datos a mano
- **Segmentos:** S03, S62
- **Decisión previa:** `docs/01` (Fase 1 = exportar, sin calcular nómina). Lo **confirma** como visión
  de la siguiente fase.
- **Qué dijo Ezequiel:** "es un sistema centralizado: la asistencia se crea en un lado y la nómina sale
  de ahí".
- **Tipo:** confirmación
- **Impacto:** diseño de la fase de nómina

### [H-35] Historial de salarios de la persona en todas las empresas del grupo
- **Segmentos:** S32
- **Decisión previa:** `docs/10` (contrato → empresa; grupo = `company_group`). El equipo propuso en la
  reunión **asignar el contrato al grupo**. Eso **cambiaría** el modelo decidido.
- **Qué dijo Ezequiel:** para calcular utilidades necesita lo que ganó una persona que pasó por tres
  tiendas del grupo en el año. Hoy no lo tiene porque cada tienda es una empresa en Galepso.
- **Sistema hoy:** la persona (`employee`) es una sola y tiene varios contratos (`employment`), uno por
  empresa. No hay salario en ningún lado.
- **Cambio pedido:** ver por persona todos sus salarios en el grupo.
- **Tipo:** nuevo
- **Impacto:** `M-01` · `docs/10`
- **Pregunta abierta:** no hace falta contrato al grupo. Con un contrato por empresa y salario por
  contrato, la vista por persona y grupo sale sola. Conviene decidirlo internamente antes de
  responderle a Ezequiel.

### [H-36] Migrar el histórico de salarios desde Excel o PDF
- **Segmentos:** S24
- **Qué dijo Ezequiel:** que se haga igual que la importación de activos.
- **Sistema hoy:** la importación de Galepso trae personas, cargos y fecha de ingreso (`docs/14`). No trae
  salarios.
- **Tipo:** nuevo
- **Impacto:** `M-02` · fase de nómina

### [H-37] Traslados entre empresas del grupo: el cambio se aplica a inicio de mes
- **Segmentos:** S30, S33
- **Decisión previa:** `docs/19` (sede del contrato informativa). Lo **confirma**.
- **Qué dijo Ezequiel:** por los parafiscales, ALCO registra el cambio de empresa al inicio del mes
  siguiente, aunque haya ocurrido el 12. Mientras tanto, las marcaciones en la tienda nueva cuentan
  para la anterior, y quiere verlas identificadas (H-03).
- **Sistema hoy:** cambiar de empresa = cerrar un contrato y abrir otro. Las marcaciones en otra empresa
  del grupo ya entran (H-03). Ninguna regla obliga a usar el día 1.
- **Cambio pedido:** no explícito.
- **Tipo:** pregunta
- **Impacto:** posible sugerencia del día 1 del mes siguiente en "Terminar contrato"
- **Pregunta abierta:** ¿quieren que el panel sugiera esa fecha, o lo manejan ellos?

### [H-38] Constancias de trabajo generadas con el salario
- **Segmentos:** S44, S46
- **Qué dijo Ezequiel:** las piden todo el tiempo para trámites bancarios. ALCO la genera, y la empresa la
  sella y la firma. Los dueños no van a entrar a un sistema a generarla.
- **Tipo:** nuevo
- **Impacto:** fase de nómina (necesita el salario, `M-01`)

### [H-39] Sueldo fijo "todo incluido": ticket y transporte calculados al revés
- **Segmentos:** S54, S55
- **Qué dijo Ezequiel:** en Orión y Farmalido el dueño fija un total. El recibo refleja lo trabajado
  (domingos, nocturno, extras) y el ticket de alimentación y el subsidio de transporte se ajustan para
  llegar al total. Otro dueño paga aparte el día 31 o las horas extra. "Es un requerimiento firme".
- **Tipo:** nuevo
- **Impacto:** fase de nómina (parámetros por empresa)

### [H-40] Nómina paralela en una misma sede
- **Segmentos:** S53
- **Qué dijo Ezequiel:** en una empresa (Cleveland, por confirmar) hay una nómina oficial de unos 20 y otra
  paralela de 40 y tantos. Quieren llevarlo ordenado desde enero.
- **Tipo:** nuevo
- **Impacto:** fase de nómina · `M-08`

### [H-41] Por qué hay que automatizar: Excel, Galepso y el tope por analista
- **Segmentos:** S18, S52, S56, S58, S59, S60
- **Qué dijo Ezequiel:** Galepso falla con marcajes desordenados (cuenta 18 días en una quincena de 15). El
  ida y vuelta con Excel le cuesta horas por decimales que no cuadran. ALCO "varía" las nóminas planas
  para que los recibos reflejen la realidad. Él lleva unas 8 nóminas y Yamilé unas 10: no pueden tomar
  más sin automatizar. Con buen marcaje, Galepso lee el biométrico limpio.
- **Tipo:** confirmación (motivación de la fase de nómina)
- **Impacto:** argumento comercial de la segunda fase

# Comercial y fases

### [H-42] Herramienta para clientes sin servicio permanente
- **Segmentos:** S45
- **Qué dijo Ezequiel:** a quien contrata solo la instalación de la empresa, darle acceso a la plataforma
  por un año para que aplique los contratos de forma automatizada. Al año, renovar gratis o cobrar.
- **Tipo:** nuevo
- **Impacto:** alcance futuro (acceso de empresas cliente, hoy fuera de alcance: `CLAUDE.md`)

### [H-43] Segunda fase: las propuestas quedan por hablar
- **Segmentos:** S63, S68
- **Qué dijo Ezequiel:** preguntó si van a empezar la segunda fase. Se habló de una contrapropuesta y de
  que "están muy cerca". Al cierre quedó pendiente "hablar de las propuestas".
- **Decisión previa:** `docs/19` → Comercial: "propuesta conversada (sin enviar)". La transcripción
  habla de una **contrapropuesta** ya enviada. No queda claro por quién: **verificar** y actualizar
  `docs/19`.
- **Tipo:** pregunta
- **Impacto:** `docs/19`

# Transversal

### [H-44] "Te adaptas a mí": el sistema absorbe los formatos de cada cliente
- **Segmentos:** S35, S57, S62
- **Qué dijo Ezequiel:** ALCO no puede pedirle un formato único a un cliente ("¿y para qué te pago?").
  El equipo propuso automatizar con parámetros y sumar IA donde ayude. Ezequiel estuvo de acuerdo. Se
  buscará que el sistema se parezca a lo que ya usan, para que lo adopten.
- **Tipo:** decisión (principio de producto)
- **Impacto:** criterio para H-13, H-36 y la fase de nómina

### [H-45] Una persona con asistencia en una empresa y nómina en otra; homónimos
- **Segmentos:** S66
- **Qué dijo Ezequiel:** un empleado trabajaba en la librería Clip pero estaba en la nómina de Farmalido.
  Además, dos hermanos con nombres casi iguales se confundieron.
- **Sistema hoy:** la identidad es la cédula, así que los homónimos no se mezclan. Si Clip y Farmalido
  están en el mismo grupo con compartir empleados, la asistencia de la persona aparece en la empresa de
  su contrato aunque marque en la otra (H-03).
- **Tipo:** confirmación
- **Impacto:** `M-07`
- **Pregunta abierta:** ¿Clip es del grupo Farmalido? ¿En qué empresa debe tener el contrato esa persona?

---

## Cobertura

| Segmento | Etiqueta | Hallazgo(s) |
| --- | --- | --- |
| S01 | [EQUIPOS] | H-23, H-24 |
| S02 | [EQUIPOS] | H-26 |
| S03 | [NÓMINA] | H-34 |
| S04 | [EQUIPOS] | H-26 |
| S05 | [PANEL] | H-20 |
| S06 | [PANEL] | H-20 |
| S07 | [COMERCIAL] | H-33 |
| S08 | [EQUIPOS] / [TRANSVERSAL] | H-20 |
| S09 | [PANEL] | sin cambio: confirmación (lista de empleados con huellas y equipos) |
| S10 | [EQUIPOS] | H-22 |
| S11 | [EQUIPOS] / [PANEL] | H-21, H-22 |
| S12 | [PANEL] | H-21, H-22 |
| S13 | [PANEL] | sin cambio: confirmación (marcaciones con filtros y atajos de período) |
| S14 | [PANEL] | H-04 |
| S15 | [PANEL] | H-01 |
| S16 | [PANEL] | H-02 |
| S17 | [PANEL] | H-06 |
| S18 | [NÓMINA] | H-41 |
| S19 | [PANEL] / [NÓMINA] | H-12 |
| S20 | [PANEL] | H-04 |
| S21 | [PANEL] | H-05 |
| S22 | [PANEL] | H-07 |
| S23 | [PANEL] / [NÓMINA] | H-13 |
| S24 | [NÓMINA] | H-36 |
| S25 | [EQUIPOS] | H-28 |
| S26 | [NÓMINA] | H-13 |
| S27 | [NÓMINA] | H-13 |
| S28 | [NÓMINA] | H-14 |
| S29 | [PANEL] | H-11 |
| S30 | [NÓMINA] | H-37 |
| S31 | [EQUIPOS] | H-27 |
| S32 | [NÓMINA] / [TRANSVERSAL] | H-35 |
| S33 | [NÓMINA] | H-03, H-37 |
| S34 | [PANEL] / [EQUIPOS] | H-03 |
| S35 | [COMERCIAL] | H-44 |
| S36 | [EQUIPOS] / [PANEL] | H-10, H-27 |
| S37 | [PANEL] | H-01, H-09 |
| S38 | [PANEL] | H-19 |
| S39 | [PANEL] | H-15 |
| S40 | [PANEL] | H-13, H-16 |
| S41 | [PANEL] | H-17, H-18 |
| S42 | [PANEL] / [EQUIPOS] | H-17 |
| S43 | [PANEL] | H-08 |
| S44 | [NÓMINA] / [COMERCIAL] | H-38 |
| S45 | [COMERCIAL] | H-42 |
| S46 | (contexto) | H-38 (contexto) |
| S47 | (contexto) | sin cambio: contexto |
| S48 | [PANEL] | H-25 |
| S49 | [EQUIPOS] | H-30 |
| S50 | [EQUIPOS] | H-29 |
| S51 | [EQUIPOS] | H-29, H-32 |
| S52 | [TRANSVERSAL] | H-32, H-41 |
| S53 | [NÓMINA] | H-40 |
| S54 | [NÓMINA] | H-39 |
| S55 | [NÓMINA] | H-39 |
| S56 | [NÓMINA] | H-41 |
| S57 | [TRANSVERSAL] | H-44 |
| S58 | [NÓMINA] | H-41 |
| S59 | [TRANSVERSAL] | H-32, H-41 |
| S60 | [NÓMINA] | H-41 |
| S61 | [EQUIPOS] | H-31 |
| S62 | [TRANSVERSAL] | H-34, H-44 |
| S63 | [COMERCIAL] | H-43 |
| S64 | (contexto) | sin cambio: contexto |
| S65 | (contexto) | sin cambio: contexto |
| S66 | [TRANSVERSAL] | H-45 |
| S67 | [PANEL] | H-01, H-08 |
| S68 | [COMERCIAL] | H-43 |
