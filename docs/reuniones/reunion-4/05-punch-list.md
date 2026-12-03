# Punch list — Reunión 4

Lista de trabajo por vista. Cada id apunta a `03-hallazgos.md` (H-) o a `04-implicaciones-modelo-datos.md` (M-).

> **Decisión de Eibar (2026-12-02):** se hacen **H-01, H-09, H-21, H-03, H-27 y H-33** (puntos 1, 4,
> 5, 6, 8 y 11 del plan). Lo demás queda sin aprobar por ahora. ✅ = hecho en código, sin commit todavía.
> Antes de hacer cada cambio, revisar su hallazgo.

**Prioridad:** **P0** = bloquea la operación (marcaciones, migración de equipos, nómina), ya se le
prometió, o es algo decidido que no se implementó · **P1** = próxima iteración · **P2** = menor, texto,
confirmación o fase posterior.

## Resumen

| Área | P0 | P1 | P2 | Confirmaciones |
| --- | --- | --- | --- | --- |
| Panel | 1 | 7 | 4 | 13 |
| Equipos y biométricos | 2 | 2 | 3 | 1 |
| Nómina (próxima fase) | — | — | 6 | 2 |
| Comercial y fases | — | 1 | 1 | — |
| Transversal | — | — | — | 2 |

**Los P0, en orden sugerido:**
1. **H-01**: filtro por trabajador en Empresa → Asistencia. Se le prometió para el fin de semana del 21
   y 22 de noviembre y no se hizo.
2. **H-26**: decidir si el servidor actual (`…-test-…-nbg1-1`, Nuremberg) es el definitivo. Hay que
   hacerlo **antes** de apuntarle más equipos, porque cada equipo queda con la IP quemada.
3. **H-29**: migrar los equipos que faltan (unos 7, de Perfume Factory), después del punto 2.

# Panel

## Empresa → Asistencia (`app/admin/empresas/[id]/asistencia`)
| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| ✅ H-01 | Filtro por trabajador (nombre o cédula) en Marcaciones, Por día, Consolidado e Incidencias, y en la descarga (`M-05`). Además: descarga `.xlsx` de "Por día" | nuevo | **P0** | — |
| ✅ H-03 | Resaltar en Marcaciones las hechas en otra **empresa** del grupo, con el nombre de la empresa. Pendiente: otra sede de la misma empresa (Q22), "Por día" y el export a Galepso (formato fijo) (`M-06`) | cambio | **P1** | Q22 |
| H-02 | Filtro "con horas extra" en "Por día" | cambio | P2 | Q21 |
| H-08 | Informe de puntualidad y descansos para las empresas | nuevo | P2 | Q20 |

Confirmaciones (sin trabajo): H-04 (ventana de 3 min; ver "explicado distinto"), H-05, H-06, H-07.

## Empleado → ficha (`app/admin/empleados/[id]`)
| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| ✅ H-09 | Botón de descarga `.xlsx` en la pestaña Asistencia de la ficha, más los atajos de período | nuevo | **P1** | — |

Confirmaciones: H-10, H-11.

## Horarios (`app/admin/horarios`)
| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| H-12 | Hora de corte del día por empresa, para las salidas de madrugada sin turno nocturno (`M-03`) | cambio | **P1** | Q15 |
| H-13 | Decidir el alcance de la importación de horarios desde el Excel o la foto del cliente (`M-04`). Hasta entonces, asumir que casi ninguna empresa tendrá horario y revisar qué muestran Consolidado e Incidencias | nuevo | **P1** | Q16, Q17 |
| H-14 | Recibir de ALCO las muestras de formatos de horario | decisión | **P1** | Q16 |
| H-18 | Texto de ayuda para "Entrada y salida variable" (y "Vigencia", "Duración") en el formulario del turno | cambio | **P1** | — |
| H-17 | Medir el descanso con las marcaciones del mediodía (`M-03`) | pregunta | P2 | Q18 |

Confirmaciones: H-15, H-16.

## Equipo → Usuarios (`app/admin/dispositivos/[devId]/usuarios`)
| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| ✅ H-21 | Buscador por nombre o ID y filtro "solo sin empleado" | nuevo | **P1** | — |
| H-22 | Borrar en bloque los "sin empleado" (solo administrador) | pregunta | P2 | Q25 |

Confirmaciones: H-23, H-24 (Cambiar ID, `84dd49c`, resuelve el caso del ID "2": mostrárselo).

## Empresas, puestos y cuentas
Confirmaciones: H-19, H-20, H-25.

# Equipos y biométricos
| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| H-26 | Decidir si el servidor de Nuremberg es el definitivo antes de apuntar más equipos (`docs/06`, `docs/19`) | decisión | **P0** | — |
| H-29 | Migrar los equipos que faltan, después de H-26 | decisión | **P0** | Q23 |
| H-27 | Verificar en producción (solo lectura) que el grupo Farmalido comparte empleados y tiene sus 6 sedes. ✅ **Verificado (2026-12-03, solo lectura):** «GRUPO FARMALYDO» activo, comparte empleados, 6 empresas con 1 sede y 1 equipo cada una. Hoy nadie tiene contrato en dos de ellas. | confirmación | **P1** | — |
| ✅ H-33 | Guía escrita para el personal de ALCO: [`docs/guias/conectar-equipo.md`](../../guias/conectar-equipo.md). Sin la IP. Falta el video, si se quiere | nuevo | **P1** | Q26 |
| H-30 | Piloto del facial en la panadería o el restaurante | nuevo | P2 | Q24 |
| H-31 | Qué hacer con los docentes que solo marcan la entrada (`M-03`) | pregunta | P2 | Q19 |
| H-32 | Empresas sin biométrico: ofrecer equipo (Simón Díaz) | pregunta | P2 | Q27 |

Confirmaciones: H-28 (no prometer que trae todo el historial: Cleveland, Humboldt y El Castillo cortan antes).

# Nómina (próxima fase)
Todo esto es insumo para el diseño y la propuesta de la fase de nómina: requisitos, no trabajo de esta fase.

| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| H-35 | Historial de salarios por persona sumando las empresas del grupo, sin contrato "del grupo" (`M-01`) | nuevo | P2 | Q30 |
| H-36 | Importar el historial de salarios por archivo (`M-02`) | nuevo | P2 | — |
| H-39 | Total fijo con ticket y transporte calculados al revés; días u horas extra pagados aparte | nuevo | P2 | — |
| H-38 | Constancias de trabajo con el salario | nuevo | P2 | — |
| H-40 | Nómina paralela (`M-08`) | pregunta | P2 | Q31 |
| H-37 | Traslados: sugerir el día 1 del mes siguiente al terminar un contrato | pregunta | P2 | Q29 |

Confirmaciones: H-34 (visión: la asistencia alimenta la nómina), H-41 (motivación: Excel, Galepso, tope por analista).

# Comercial y fases
| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| H-43 | Revisar la contrapropuesta de la segunda fase, aclarar quién la mandó, responder y registrarla en `docs/19` | pregunta | **P1** | — |
| H-42 | Acceso anual para clientes sin servicio permanente: decidir si se ofrece | nuevo | P2 | — |

# Transversal
Confirmaciones: H-44 (principio: el sistema absorbe los formatos del cliente), H-45 (homónimos resueltos por cédula; Clip → Q28, `M-07`).

---

## Contradicciones con decisiones previas

| Decisión previa | Qué dijo ahora | Hallazgo | Doc a actualizar |
| --- | --- | --- | --- |
| `docs/16`/`docs/17`: tardanzas, ausencias, Consolidado e Incidencias se basan en un horario asignado al contrato | ALCO no va a cargar horarios a mano porque cambian a diario. Solo le sirve si se leen del archivo del cliente | H-13 | `docs/16`, `docs/17` |
| `docs/10`: contrato con una sola empresa | El equipo propuso en la reunión asignar el contrato "al grupo" para unificar el historial salarial. Se recomienda resolverlo con una consulta, sin cambiar el modelo (`M-01`) | H-35 | `docs/10` (solo si se adopta) |
| `CLAUDE.md`: no desplegar equipos reales contra el servidor de Nuremberg | Ya hay equipos apuntados a él y se planea migrar unos 7 más | H-26 | `docs/06`, `docs/19` |
| `docs/19` → Comercial: propuesta "sin enviar" | En la reunión se habló de una contrapropuesta ya enviada | H-43 | `docs/19` |

**Lo que se le explicó distinto de lo que hace el sistema:**
- **Marcaciones repetidas:** se dijo que queda "la más reciente"; el sistema conserva la **primera** de la
  ráfaga (H-04, `lib/companyAttendance.ts:99`).
- **Turnos que pasan de la medianoche:** se dijo que "por defecto el sistema ya permite que un turno pase
  de un día al otro". Solo es así si el turno está cargado como nocturno. Sin horario no (H-12).

## Preguntas para Ezequiel

### Asistencia y horarios
- **Q15.** ¿A qué hora debe "cortar" el día en las empresas con salidas de madrugada, como Orión? ¿Una
  sola hora para toda la empresa? (H-12)
- **Q16.** Por favor, mande los formatos de horario que le llegan de cada cliente, en Excel o foto, como
  quedó acordado. ¿Cargar horarios desde esos archivos lo necesita en esta fase o en la de nómina?
  (H-13, H-14)
- **Q17.** El horario que llega 2 o 3 días antes del cierre, ¿es el definitivo o todavía cambia? (H-13)
- **Q18.** ¿Qué empresas marcan la salida y la vuelta del almuerzo? ¿Qué se hace con un almuerzo más
  largo de lo permitido? (H-17)
- **Q19.** Los docentes que solo marcan la entrada, ¿cómo deben salir: presentes con la jornada
  completa, o solo con la entrada? (H-31)
- **Q20.** El informe de puntualidad y descansos para las empresas, ¿qué debe mostrar? ¿Lo quiere ya o
  con la nómina? (H-08)
- **Q21.** Aparte de trabajador, estado y horas extra, ¿por qué otras columnas filtraría la asistencia
  del día? (H-02)
- **Q22.** Para resaltar dónde marcó alguien, ¿cuenta una marcación en otra sede de la misma empresa, o
  solo la hecha en otra empresa del grupo? (H-03)

### Equipos
- **Q23.** ¿Se hicieron las visitas a las sedes de Perfume Factory? ¿Cuántos equipos faltan por migrar
  hoy? (H-29)
- **Q24.** ¿En qué panadería o restaurante haríamos el piloto del equipo facial, y cuándo? (H-30)
- **Q25.** Para depurar los equipos, ¿le basta con un buscador o necesita borrar varios usuarios a la
  vez? (H-22)
- **Q26.** El video tutorial, ¿debe cubrir solo cómo apuntar el equipo, o también asignarlo a la sede y
  limpiar los usuarios? (H-33)
- **Q27.** En las empresas sin biométrico, ¿la asistencia se va a llevar en el sistema de algún modo, o
  quedan fuera hasta que tengan equipo? (H-32)

### Empresas y nómina
- **Q28.** El trabajador que trabaja en la librería Clip, ¿Clip es del grupo Farmalido? ¿En qué empresa
  debe tener el contrato? (H-45)
- **Q29.** En los traslados, ¿quiere que el panel sugiera el día 1 del mes siguiente como fecha de
  cambio? (H-37)
- **Q30.** Para las utilidades, ¿le basta con ver todos los salarios de la persona en las empresas del
  grupo, sin que el contrato sea "del grupo"? (H-35)
- **Q31.** La nómina paralela, ¿entra en el alcance de la fase de nómina? (H-40)

## Pendientes internos del equipo (no son para Ezequiel)
- **Servidor definitivo** (H-26): decidir antes de la próxima visita a sedes.
- **Farmalido** (H-27): verificar en producción, solo lectura, que el grupo comparte empleados y tiene
  sus 6 sedes. ✅ Verificado el 2026-12-03. «Clip» sería «TIENDAS KLIP, C.A.»: existe pero **no** está en
  ningún grupo, así que su gente no ve los equipos de Farmalydo (sigue Q28).
- **Corregir las dos explicaciones** que no coinciden con el sistema (H-04, H-12), o cambiar el
  sistema para que coincida.
- **Cambiar ID** (H-24): verificarlo en un equipo real y mostrárselo a Ezequiel.
- **Contrapropuesta** (H-43): aclarar el estado y registrarlo en `docs/19` → Comercial.
- **Cuentas:** ocultar o renombrar la cuenta "E2E admin", que se vio en la demo (P2).
- **`docs/19`:** dice que `docs/audios-reuniones/` "no está cubierta por `.gitignore`", pero sí lo está
  (`.gitignore:84`). Corregirlo y anotar que el audio ya se procesó en `docs/reuniones/reunion-4/`.
- **Script de transcripción:** forzar UTF-8 en `.claude/skills/procesar-reunion/scripts/transcribir.py`.
  En Windows se cae al imprimir "→" con la consola en cp1252; esta vez se corrió con `PYTHONUTF8=1`.

## Orden sugerido para trabajar
1. **H-01** (+ H-09): filtro por trabajador y descarga desde la ficha. Avisarle a Ezequiel cuando esté.
2. **H-26 → H-29**: servidor definitivo y luego migración de los equipos que faltan, con H-27 verificado.
3. **H-21**: buscador en los usuarios del equipo, para que ALCO depure.
4. **H-12**: hora de corte del día, cuando responda Q15.
5. **H-18, H-03, H-02**: ajustes chicos de horarios y asistencia.
6. **H-33**: la guía para que ALCO conecte equipos sin el equipo de La DevHouse.
7. **H-13 / H-14**: con los formatos de horario (Q16), diseñar la importación.
8. **Fase de nómina:** H-35 a H-40 van a la propuesta y al diseño, junto con H-43.
