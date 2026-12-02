# Graph Report - biometric-server  (2026-12-02)

## Corpus Check
- 376 files · ~350,362 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2581 nodes · 6628 edges · 162 communities (150 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.77)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c7d8a5b8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- runAsync
- cx
- operations/index.ts
- icons.tsx
- worker/index.ts
- devDependencies
- compilerOptions
- advance.ts
- HTTP Push Protocol
- useToast
- prisma
- simulator.ts
- 3. Elementos clave por tema (todo lo extraído)
- usuarios/page.tsx
- handshake-probe.ts
- operations.test.ts
- prod-colegio.spec.ts
- sniffer.ts
- test-enroll.ts
- test-parse.ts
- app/layout.tsx
- Next.js Wordmark Logo (SVG)
- test-enroll-with-array.ts
- server.ts
- test-enroll-simple.ts
- eslint.config.mjs
- next.config.ts
- postcss.config.mjs
- engine.ts
- Catálogo Completo de Comandos - Servidor Biométrico
- reconcile.ts
- reconcile.test.ts
- empresas/actions.ts
- batch.ts
- syncLogs.ts
- QA en vivo — Hito 3 (administración de dominio)
- 5. Flujos transversales
- allow
- empresas/[id]/asistencia/page.tsx
- DaysView.tsx
- admin/empleados/actions.ts
- EmployeeTabs.tsx
- ReportsView.tsx
- import/plan.ts
- db.ts
- corrections.ts
- getAccess
- AttendanceExportButton.tsx
- auditLog.ts
- CompanyFormDialog.tsx
- Reestructura de dominio + sincronización automática de huellas y asistencia
- dependencies
- useOperation.ts
- writeAudit
- attendance/reports.ts
- readPdf.ts
- scripts
- CompanyImportPanel.tsx
- attendance.ts
- 00-index.md
- 3. Reglas por columna
- documentVision.ts
- requirePage
- empresas/page.tsx
- 1. Decisiones cerradas
- Plan de pruebas con equipos físicos: alcance, contratos y sincronización
- What You Must Do When Invoked
- service.ts
- horarios/actions.ts
- Arquitectura de software
- batch.test.ts
- changeUserId.test.ts
- cuentas/actions.ts
- Sin registros reales confirmados (formulario se abrió vacío — footer `+*1/1`)
- Ventanas: Registro de Asistencia (Dispositivos, Reportes, Grupos, Turnos)
- import.test.ts
- shiftTime.ts
- auth.ts
- /procesar-reunion
- Infraestructura
- Modelo de datos — schema Postgres / Prisma
- Importación de empresas, empleados y contratos desde Adempiere
- 16 — Motor de asistencia (Hito 4)
- Ventana: Empleado
- Ventana: <nombre exacto como aparece en Adempiere>
- Handoff — estado del proyecto para retomar en otra sesión
- attendanceEngine.test.ts
- companyAttendance.test.ts
- EmploymentFormDialog.tsx
- OperationsTracker.tsx
- Caso real: dispositivo mudo (2026-08-05)
- export/route.ts
- manifest.json
- AccountProfileFields.tsx
- CommandPalette.tsx
- Preguntas para Grupo ALCO
- Ventana: Organización (= Empresa Cliente)
- apply.ts
- search.ts
- attendanceCorrections.test.ts
- device-identity.test.ts
- Configuración requerida en el dispositivo — en este orden
- DeviceAssignDialog.tsx
- 18 — Perfiles de acceso
- Cuestionario para Grupo ALCO — lo que Adempiere no responde solo
- styleguide/page.tsx
- employeeDeletion.test.ts
- AdminShell.tsx
- Ventanas: Importar Registro de Asistencia (batch y por empleado)
- names.ts
- test-db-setup.ts
- Plantillas de salida — /procesar-reunion (Grupo ALCO)
- 1. Catálogo de entidades del dominio
- fingerprintQuota.test.ts
- graphify reference: extra exports and benchmark
- Configuración del dispositivo
- Checklist de implementación
- Guía: Conexión de Dispositivo Biométrico Real
- Reunión 3 con Ezequiel — resumen legible
- prisma/ — schema y migraciones
- access.test.ts
- Toaster.tsx
- cedula/route.ts
- ingestCache.test.ts
- Glosario de reconocimiento de voz — Grupo ALCO
- Troubleshooting
- Requisitos previos
- generate-pwa-icons.ts
- 17 — Reportes del período (Hito 5)
- Verificación de conectividad
- Casos especiales
- Monitoreo en tiempo real
- Primeros pasos
- Soporte y debugging
- Relevamiento de Adempiere — kit de trabajo
- package.json
- accessGuards.test.ts
- transcribir.py
- Mapa de menú de Adempiere — ventanas relevantes
- auth.setup.ts
- proxy.ts
- cambiar-id.spec.ts
- 19 — Estado del proyecto y contexto para retomar
- access.ts
- graphify reference: query, path, explain
- seed-demo-activity.ts
- dashboard.test.ts
- search.test.ts
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: incremental update and cluster-only
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- extraction-spec.md

## God Nodes (most connected - your core abstractions)
1. `allow()` - 98 edges
2. `prisma` - 75 edges
3. `writeAudit()` - 72 edges
4. `runAsync()` - 63 edges
5. `useToast()` - 57 edges
6. `cx()` - 56 edges
7. `userErrorMessage()` - 53 edges
8. `Icon` - 46 edges
9. `queueCommandForOperation()` - 46 edges
10. `Btn()` - 44 edges

## Surprising Connections (you probably didn't know these)
- `Admin Panel Visual Design Mockup` --semantically_similar_to--> `Admin UI (app/admin)`  [INFERRED] [semantically similar]
  docs/design/panel.html → README.md
- `parseBody Balanced-Brace Spec` --semantically_similar_to--> `Protocol Body Format (JSON + concatenated binaries)`  [INFERRED] [semantically similar]
  docs/initial_plan_prompt.md → README.md
- `Initial Implementation Plan Prompt` --semantically_similar_to--> `Biometric Attendance Server Documentation`  [INFERRED] [semantically similar]
  docs/initial_plan_prompt.md → README.md
- `better-sqlite3 as Fixed Stack Decision` --semantically_similar_to--> `sqlite3 over better-sqlite3 Decision`  [INFERRED] [semantically similar]
  docs/initial_plan_prompt.md → README.md
- `decideAndApply()` --indirect_call--> `d()`  [INFERRED]
  lib/sync/reconcile.ts → __tests__/import.test.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Block Fragmentation Assembly Flow** — readme_send_cmd_result, readme_block_fragmentation, readme_db_block_buffer, readme_protocol_handlers, readme_db_commands [EXTRACTED 1.00]
- **Device HTTP Push Request Dispatch** — readme_receive_cmd, readme_send_cmd_result, readme_realtime_glog, readme_realtime_enroll_data, readme_dispatcher [EXTRACTED 1.00]

## Communities (162 total, 12 thin omitted)

### Community 0 - "runAsync"
Cohesion: 0.08
Nodes (52): getAsync(), runAsync(), toPg(), clockDriftMs(), lastAttempt, maybeAutoSyncClock(), normalizeFkTime(), findJsonEnd() (+44 more)

### Community 1 - "cx"
Cohesion: 0.11
Nodes (25): CategoriasPage(), CuentasPage(), fmtWhen(), CommandRow, DiagnosticoPage(), dynamic, getData(), statusTag() (+17 more)

### Community 2 - "operations/index.ts"
Cohesion: 0.09
Nodes (66): NOW_MS, employeeByDeviceUserId(), MAX_FINGERPRINTS, startAddEmployeesBatch(), advanceChangeUserId(), cachedFingerprintCount(), cacheTrimmedUser(), CHANGE_USER_ID_STEPS (+58 more)

### Community 3 - "icons.tsx"
Cohesion: 0.15
Nodes (22): SchedulePerson, ChangePrivilegeDialog(), OPTIONS, ChangeUserIdDialog(), fmt(), isoDay(), ClearEnrollDialog(), ClearLogsDialog() (+14 more)

### Community 4 - "worker/index.ts"
Cohesion: 0.21
Nodes (14): dynamic, GET(), pingDb(), pruneRawTraffic(), rawTrafficRetentionDays(), attendanceComputeAll(), reportWorkerError(), setWorkerState() (+6 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (25): eslint, eslint-config-next, jszip, devDependencies, eslint, eslint-config-next, jszip, @playwright/test (+17 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 7 - "advance.ts"
Cohesion: 0.13
Nodes (35): usedSlots(), AddEmployeeToDeviceParams, AddEmployeeToDevicePlan, advanceAddEmployeeToDevice(), advanceAddEmployeeToDeviceFinishOrElevate(), advanceAddEmployeeToDevicePushNext(), advanceCaptureFingerprint(), advanceCreateUser() (+27 more)

### Community 8 - "HTTP Push Protocol"
Cohesion: 0.06
Nodes (53): Next.js Agent Rules, CLAUDE.md AGENTS.md Include, Admin Panel Visual Design Mockup, better-sqlite3 as Fixed Stack Decision, parseBody Balanced-Brace Spec, Six-Phase Build Plan, Raw Body Read via arrayBuffer (never request.json), RESET_FK Command (+45 more)

### Community 9 - "useToast"
Cohesion: 0.11
Nodes (36): AccountFormDialog(), AddAttendanceDialog(), AttendancePerson, AssignScheduleDialog(), BusinessModelFormDialog(), BusinessModelValues, ChangeMyPasswordDialog(), DeleteButton() (+28 more)

### Community 10 - "prisma"
Cohesion: 0.11
Nodes (43): AuditoriaPage(), dynamic, fmtWhen(), Subject(), dynamic, Tab, dynamic, dynamic (+35 more)

### Community 11 - "simulator.ts"
Cohesion: 0.29
Nodes (11): deviceState, executeCommand(), generateFakeLogs(), generateFakeUserIdList(), main(), POLL_INTERVAL, receiveCmd(), sendCmdResult() (+3 more)

### Community 12 - "3. Elementos clave por tema (todo lo extraído)"
Cohesion: 0.04
Nodes (45): 10.1 Estado antes de Reunión 3, 10.2 Clasificación de los cambios, 10.3 Ruta crítica revisada, 10.4 Alcance / comercial, 10.5 Decisiones difíciles de revertir (fijar ya), 10. Encaje en el roadmap, 11. Mantenimiento de este doc, 1. Segmentación temática (+37 more)

### Community 13 - "usuarios/page.tsx"
Cohesion: 0.09
Nodes (37): DeviceDetail, DeviceDetailPage(), dynamic, fmtDate(), fmtDateTime(), getData(), Bucket(), DeviceUsersPage() (+29 more)

### Community 14 - "handshake-probe.ts"
Cohesion: 0.27
Nodes (9): dump(), Greeting, GREETINGS, PROBE_PORT, QUIET_MS, server, stamp(), zkChecksum() (+1 more)

### Community 15 - "operations.test.ts"
Cohesion: 0.08
Nodes (15): advance, BASELINE_UNREADABLE, completeCurrentStep(), currentCommand(), db, fingerprints, freshDb(), freshDomainDb() (+7 more)

### Community 16 - "prod-colegio.spec.ts"
Cohesion: 0.06
Nodes (14): Seed, Seed, closeToastIfAny(), uniqueSuffix(), Seed, partner, reader, Seed (+6 more)

### Community 17 - "sniffer.ts"
Cohesion: 0.48
Nodes (6): log(), render(), server, SNIFF_PORT, stamp(), UPSTREAM_PORT

### Community 18 - "test-enroll.ts"
Cohesion: 0.29
Nodes (6): enrollBinary1, enrollBinary2, enrollBody, enrollJson, options, req

### Community 19 - "test-parse.ts"
Cohesion: 0.33
Nodes (5): enrollBinary1, enrollBinary2, enrollBody, enrollJson, result

### Community 20 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): archivo, jetbrainsMono, metadata, viewport

### Community 21 - "Next.js Wordmark Logo (SVG)"
Cohesion: 0.70
Nodes (5): File Icon (SVG), Globe Icon (SVG), Next.js Wordmark Logo (SVG), Vercel Triangle Logo (SVG), Window / Browser Icon (SVG)

### Community 22 - "test-enroll-with-array.ts"
Cohesion: 0.40
Nodes (4): body, enrollJson, options, req

### Community 23 - "server.ts"
Cohesion: 0.27
Nodes (6): parseHead(), patchNegativeContentLength(), rescueNegativeContentLength(), app, handle, port

### Community 24 - "test-enroll-simple.ts"
Cohesion: 0.50
Nodes (3): body, options, req

### Community 28 - "engine.ts"
Cohesion: 0.11
Nodes (30): AbsenceRule, assignMarksToDays(), breakOverlap(), computeDay(), DayPlan, DayResult, DayShift, DEFAULT_THRESHOLDS (+22 more)

### Community 29 - "Catálogo Completo de Comandos - Servidor Biométrico"
Cohesion: 0.05
Nodes (42): Cambiar el ID de un usuario en el mismo equipo (2026-11-16), Caso 1: Crear un nuevo usuario desde cero, Caso 2: Sincronizar datos con servidor central, Caso 3: Actualizar privilegios masivos, Catálogo Completo de Comandos - Servidor Biométrico, CLEAR_ENROLL_DATA, CLEAR_LOG_DATA, DELETE_USER (+34 more)

### Community 30 - "reconcile.ts"
Cohesion: 0.10
Nodes (33): employeeIdsByCedula(), ingestCachedFingerprints(), ingestUserInfo(), batchSize(), employeesWithActiveAdd(), auditVerdict(), DeviceUser, planReconcile() (+25 more)

### Community 31 - "reconcile.test.ts"
Cohesion: 0.06
Nodes (29): applyChange(), ImpactResult, loadWorld(), previewImpact(), scopeByEmployee(), ScopeChange, scopeCompanies(), World (+21 more)

### Community 32 - "empresas/actions.ts"
Cohesion: 0.11
Nodes (34): ABSENCE_RULES, AbsenceRule, auditView(), buildFields(), checkGroup(), createCompanyAction(), createGroupAction(), createSiteAction() (+26 more)

### Community 33 - "batch.ts"
Cohesion: 0.11
Nodes (30): allocateCopies(), FAILURE_BACKOFF_MS, QuotaCandidate, QuotaPerson, QuotaResult, RESERVE_PCT, slotsToKeep(), copyPlanForDevice() (+22 more)

### Community 34 - "syncLogs.ts"
Cohesion: 0.09
Nodes (38): advanceClearLogs(), AdvanceStep, ClearLogsPlan, countsFromStatus(), DeviceCounts, distinctKeys(), LABEL, MAX_PULLS (+30 more)

### Community 35 - "QA en vivo — Hito 3 (administración de dominio)"
Cohesion: 0.05
Nodes (36): 0. Prerrequisitos (una sola vez), 1. Auth, 2.1 Crear, 2.2 Editar / estado, 2.3 Sedes, 2.4 Auditoría (opcional, por SSH), 2.5 Modelo de negocio, logo y representante legal, 2.6 Compartir empleados / fan-out de enrolamiento (+28 more)

### Community 36 - "5. Flujos transversales"
Cohesion: 0.11
Nodes (18): 0. Vigente (2026-09-27) — lo que manda sobre el resto de este documento, 2. Relaciones (ERD textual), 3. Vistas del panel nuevo (superado — ver §0), 4. Permisos, 5.1 Alta de empresa cliente (superado — ver §0), 5.2 Alta de empleado (superado — ver §0), 5.3 Vincular empleado ↔ enrolado de equipo (superado — ver §0), 5.4 Empleado compartido entre sedes/empresas hermanas (superado — ver §0) (+10 more)

### Community 37 - "allow"
Cohesion: 0.15
Nodes (35): afterStart(), cancelOperationAction(), changePrivilegeAction(), changeUserIdAction(), clearEnrollAction(), clearLogsAction(), deleteUserAction(), impactNeed() (+27 more)

### Community 38 - "empresas/[id]/asistencia/page.tsx"
Cohesion: 0.15
Nodes (22): DeviceMarcacionesPage(), AttendanceViewSwitch(), AttendanceVista, dynamic, EmpresaAsistenciaPage(), attendanceDedupSeconds(), attendanceQuery(), attendanceRows() (+14 more)

### Community 39 - "DaysView.tsx"
Cohesion: 0.11
Nodes (38): dynamic, EmpleadoAsistenciaPage(), fmtYmd(), AttendanceDaysView(), fmtYmd(), STATUSES, AttendanceDaysTable(), fmtDay() (+30 more)

### Community 40 - "admin/empleados/actions.ts"
Cohesion: 0.12
Nodes (27): auditView(), cedulaPhotoFromForm(), createEmployeeAction(), createEmploymentAction(), deleteEmployeeAction(), employmentData(), endEmploymentAction(), optDate() (+19 more)

### Community 41 - "EmployeeTabs.tsx"
Cohesion: 0.16
Nodes (18): dynamic, EmpleadoInfoPage(), fmtDate(), EmpresaEmpleadosPage(), EmployeeTab, EmployeeTabs(), fmtDate(), MultiOpButton() (+10 more)

### Community 42 - "ReportsView.tsx"
Cohesion: 0.24
Nodes (13): AttendanceIncidentsView(), AttendanceSummaryView(), countMin(), fmtDay(), fmtMin(), fmtYmd(), KIND_VARIANT, KINDS (+5 more)

### Community 43 - "import/plan.ts"
Cohesion: 0.15
Nodes (28): EmployeeValues, joinDoc(), EmployeeStatus, FROM_TEXT, parseEmployeeStatus(), cellText(), cleanText(), isBlank() (+20 more)

### Community 44 - "db.ts"
Cohesion: 0.08
Nodes (35): queueCommandAction(), getData(), dynamic, ensureDbInit(), GET(), POST(), runtime, allAsync() (+27 more)

### Community 45 - "corrections.ts"
Cohesion: 0.15
Nodes (27): ActionResult, addAttendanceAction(), addMarkAction(), dayMarksAction(), done(), guarded(), revokeCorrectionAction(), voidMarkAction() (+19 more)

### Community 46 - "getAccess"
Cohesion: 0.39
Nodes (7): GET(), GET(), accessFor(), getAccess, scopedDevIds(), getSessionUser(), getOperation()

### Community 47 - "AttendanceExportButton.tsx"
Cohesion: 0.27
Nodes (9): AttendanceExportButton(), download(), key(), DeviceFilters(), EmployeeFiltersDialog(), Combobox(), ComboboxOption, norm() (+1 more)

### Community 48 - "auditLog.ts"
Cohesion: 0.11
Nodes (19): Changes(), AUDIT_ACTION_LABEL, AUDIT_AREAS, AUDIT_ENTITY_LABEL, AUDIT_PAGE_SIZE, auditChanges(), auditEntries(), AuditEntry (+11 more)

### Community 49 - "CompanyFormDialog.tsx"
Cohesion: 0.12
Nodes (21): extractCedulaAction(), CompanyFormDialog(), CompanyFormValues, DocumentCameraCapture(), downscaleImage(), GUIDE_ASPECT, GuideShape, DocumentField() (+13 more)

### Community 50 - "Reestructura de dominio + sincronización automática de huellas y asistencia"
Cohesion: 0.07
Nodes (27): 0. Estado de implementación, 1. Decisiones cerradas, 2. Conflictos con documentos anteriores (plan.md gana), 3.1 Cambios de modelo, 3.2 Backfill (dentro de la misma migración, en orden), 3.3 Por qué `devices.site_id` no puede ser NOT NULL, 3.4 "Empresa con ≥1 sede" en la DB, 3. DB / schema (+19 more)

### Community 51 - "dependencies"
Cohesion: 0.07
Nodes (27): bcryptjs, exceljs, next, dependencies, bcryptjs, exceljs, next, pdf-parse (+19 more)

### Community 52 - "useOperation.ts"
Cohesion: 0.19
Nodes (13): MultiOpAction, OpAction, useOperationsTracker(), SyncAllButton(), MultiOpAction, OpAction, useMultiOperation(), UseOperationApi (+5 more)

### Community 53 - "writeAudit"
Cohesion: 0.14
Nodes (24): businessModelData(), businessModelIds(), createBusinessModelAction(), createDepartmentAction(), createPositionAction(), positionData(), setBusinessModelStatusAction(), setDepartmentStatusAction() (+16 more)

### Community 54 - "attendance/reports.ts"
Cohesion: 0.12
Nodes (28): bad(), GET(), compact(), companyIncidents(), companySummary(), hm(), INCIDENT_LABEL, IncidentKind (+20 more)

### Community 55 - "readPdf.ts"
Cohesion: 0.14
Nodes (21): ColumnKey, COLUMNS, MAX_ROWS, RawRow, readGalepso(), readGalepsoXlsx(), ReadResult, readRows() (+13 more)

### Community 56 - "scripts"
Cohesion: 0.09
Nodes (23): scripts, build, create-user, db:generate, db:migrate, db:migrate:deploy, db:studio, dev (+15 more)

### Community 57 - "CompanyImportPanel.tsx"
Cohesion: 0.21
Nodes (13): previewCompanyImportAction(), categoryLabel(), CategoryTable(), Choices, CompanyImportPanel(), effectiveChoice(), fmtDate(), PersonRow() (+5 more)

### Community 58 - "attendance.ts"
Cohesion: 0.09
Nodes (20): DEFAULT_PLACEHOLDERS, DeviceIdentity, isPlaceholderDevId(), placeholderDevIds(), resolveDeviceIdentity(), LOOKS_LIKE_SERIAL, serialCorrectionReason, SOFT_TABLES (+12 more)

### Community 59 - "00-index.md"
Cohesion: 0.14
Nodes (7): Índice de documentación, Alcance de Fase 1, Contexto del cliente, Explícitamente fuera de Fase 1, Plan de hitos (referencia, ~6 semanas), Requerimientos — Fase 1: Plataforma de Control de Asistencia (Grupo ALCO), Supuestos contractuales relevantes para el desarrollo

### Community 60 - "3. Reglas por columna"
Cohesion: 0.11
Nodes (18): 1. Qué es, 2.1 Roster de Personal en PDF (el formato real, 2026-09-30), 2.2 Planilla .xlsx, 2. El archivo, 3. Reglas por columna, 4. Vista previa, 5. Decisiones, 6. Código (+10 more)

### Community 61 - "documentVision.ts"
Cohesion: 0.19
Nodes (12): extractCedula(), callGemini(), CEDULA_SCHEMA, ENDPOINT(), geminiVisionProvider, RIF_SCHEMA, CedulaExtractedFields, RifPhotoExtractedFields (+4 more)

### Community 62 - "requirePage"
Cohesion: 0.10
Nodes (21): EmpleadoContratosPage(), fmtDate(), EmpleadoEquiposPage(), fmtDate(), dynamic, EmpresaImportarPage(), STATUS, Summary (+13 more)

### Community 63 - "empresas/page.tsx"
Cohesion: 0.15
Nodes (10): CompanyRowData, dynamic, EmpresasPage(), getCompanies(), getGroups(), GroupData, groupMeta(), Chevron() (+2 more)

### Community 64 - "1. Decisiones cerradas"
Cohesion: 0.12
Nodes (15): 1. Decisiones cerradas, 2. Plan de implementación, 3. Formato del export (referencia), 4. Pendientes, 5. Documentación a actualizar (en el mismo cambio de cada PR), Ajustes de UI/UX, export a nómina (Galepso) y buscador global, Buscador global, Empleados y Categorías (+7 more)

### Community 65 - "Plan de pruebas con equipos físicos: alcance, contratos y sincronización"
Cohesion: 0.12
Nodes (16): 0.1 Seguro contra el lockout (obligatorio, en A y en B), 0.2 Entorno, 0.3 Datos de prueba, 0.4 Dónde mirar en cada paso, 0. Antes de empezar, A. Equipos y sedes, B. Contratos de trabajo, C. Grupos y empresas (+8 more)

### Community 66 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (24): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+16 more)

### Community 67 - "service.ts"
Cohesion: 0.18
Nodes (22): confirmCompanyImportAction(), deleteCompanyImportAction(), importCompany(), reopenCompanyImportAction(), dateToYmd(), CategoryOp, DuplicateOp, loadSnapshot() (+14 more)

### Community 68 - "horarios/actions.ts"
Cohesion: 0.19
Nodes (14): ABSENCE_RULES, createScheduleAction(), createShiftAction(), deleteShiftAction(), nonNegInt(), scheduleData(), setScheduleStatusAction(), shiftData() (+6 more)

### Community 69 - "Arquitectura de software"
Cohesion: 0.13
Nodes (14): Arquitectura de software, Decisiones de modelo de datos que surgen del relevamiento de Adempiere (en curso), Estructura del código, Idea de diseño a evaluar (Hito 3/4, no comprometida): privilegios remotos por dispositivo, ✅ Migración de huellas entre dispositivos — RESUELTO (2026-09-07), Migración de SQLite a Postgres — HECHA en código (2026-08-30), Pasos de extracción, ⚠️ Pendiente: diseño de UX y modelo de datos para Hitos 3–5 (+6 more)

### Community 70 - "batch.test.ts"
Cohesion: 0.17
Nodes (13): ackWrites(), advance, batch, current(), db, DEVS, employees, handlers (+5 more)

### Community 71 - "changeUserId.test.ts"
Cohesion: 0.16
Nodes (10): advance, created, db, lastCommand(), ops, SEED, setup(), step() (+2 more)

### Community 72 - "cuentas/actions.ts"
Cohesion: 0.29
Nodes (12): adminOnly(), changeMyPasswordAction(), createAccountAction(), parseProfile(), profileAudit(), resetPasswordAction(), setAccountStatusAction(), updateAccountAction() (+4 more)

### Community 73 - "Sin registros reales confirmados (formulario se abrió vacío — footer `+*1/1`)"
Cohesion: 0.14
Nodes (13): Carrera, Con uso real confirmado (tienen datos cargados), Departamento (45 registros), Designación, Estructura Salarial, Grado (24 registros), Nivel de Estudio (6 registros), Preguntas abiertas (→ `cuestionario-alco.md`) (+5 more)

### Community 74 - "Ventanas: Registro de Asistencia (Dispositivos, Reportes, Grupos, Turnos)"
Cohesion: 0.14
Nodes (13): Dispositivos de Asistencia, Grupo de Trabajo (nivel 1), Grupo de Trabajo → Planificación de Turno, Grupo de Turnos (nivel 1), Grupo de Turnos → Turno de Trabajo → Incidencia de Turno, ⚠️ Hallazgo de arquitectura: el sistema legacy usa Kafka, no HTTP directo, Incidencia de Turno (sub-tab, nivel 3 — no explorado), Planificación de Turno (sub-tab, nivel 2) (+5 more)

### Community 75 - "import.test.ts"
Cohesion: 0.14
Nodes (8): companies, db, names, normalize, RosterRow, Row, service, UP

### Community 76 - "shiftTime.ts"
Cohesion: 0.30
Nodes (10): ShiftFormDialog(), timesOf(), computeShiftTimes(), maskTime(), normalizeTime(), parseTime(), ShiftTimesInput, ShiftTimesResult (+2 more)

### Community 77 - "auth.ts"
Cohesion: 0.32
Nodes (8): loginAction(), LoginState, logoutAction(), initial, LoginPage(), createSession(), destroySession(), verifyPassword()

### Community 78 - "/procesar-reunion"
Cohesion: 0.17
Nodes (11): Fase 0 — Inventario, Fase 1 — `00-transcripcion-limpia.md`, Fase 2 — `02-resumen.md`, Fase 3 — `03-hallazgos.md`, Fase 4 — `04-implicaciones-modelo-datos.md`, Fase 5 — `05-punch-list.md`, Privacidad, /procesar-reunion (+3 more)

### Community 79 - "Infraestructura"
Cohesion: 0.17
Nodes (11): Alternativas de proveedor consideradas y descartadas, Decisión de arquitectura general, Estado actual: servidor de desarrollo/pruebas, Firewall de Hetzner (Cloud Firewall) — estado en servidor de test, Infraestructura, Networking — el punto más delicado, Plan de migración a producción (pendiente), Por qué Nuremberg para desarrollo pero NO para producción (+3 more)

### Community 80 - "Modelo de datos — schema Postgres / Prisma"
Cohesion: 0.10
Nodes (20): 1. Convenciones, 2. Tablas de protocolo (ya existen — recap), 3. Enums de dominio, 4.1 Grupos, empresas y sedes, 4.2 Personas y vínculo laboral, 4.3 Categorización de cargo, 4.4 Horarios y turnos, 4.5 Biométrico a nivel empleado (+12 more)

### Community 81 - "Importación de empresas, empleados y contratos desde Adempiere"
Cohesion: 0.17
Nodes (12): 1. El archivo de entrada, 2.1 Leer y normalizar (antes de tocar la base), 2.2 Aplicar (una transacción por archivo), 2.3 Los que ya no están (`--cerrar-ausentes`), 2.4 Al terminar: sincronizar equipos, 2. Qué hace el script, paso a paso, 3. Qué NO hace, 4. Reporte de salida (+4 more)

### Community 82 - "16 — Motor de asistencia (Hito 4)"
Cohesion: 0.17
Nodes (12): 16 — Motor de asistencia (Hito 4), Correcciones manuales (paso 4, 2026-10-19), Cuándo se calcula, Código, Datos, Estados, Historial de horario por contrato (2026-10-19), Pantallas (+4 more)

### Community 83 - "Ventana: Empleado"
Cohesion: 0.17
Nodes (11): Estructura y valores reales — Tab 1: "Socio del Negocio", ⚠️ Hallazgo crítico: un Socio del Negocio puede tener múltiples "Contrato de Empleado", Hallazgo de modelo de datos: Empleado es un rol sobre "Socio de Negocio", Pendiente, Preguntas abiertas (→ `cuestionario-alco.md`), Tab 2: "Contrato de Empleado" (este ejemplo: scoped a UNIDAD EDUCATIVA COLEGIO ILUSTRE...), Tab 3: "Atributo" — registro real de cálculo de nómina, Tab 4: "Cuenta Bancaria" — vacío (+3 more)

### Community 84 - "Ventana: <nombre exacto como aparece en Adempiere>"
Cohesion: 0.17
Nodes (11): Acciones, Barra de herramientas (iconos arriba), Botones de proceso (dentro del formulario o en un menú "Procesos"), Capturas asociadas, Filtros y búsqueda, Observaciones libres, Pestaña 1: <nombre> — <cabecera | hija de "Pestaña X">, Pestaña 2: <nombre> — hija de "Pestaña 1" (+3 more)

### Community 85 - "Handoff — estado del proyecto para retomar en otra sesión"
Cohesion: 0.17
Nodes (11): 1. Qué es esto, en un párrafo, 2. Qué puede y qué no puede hacer una sesión en la nube, 3. Mapa del código (lo que más se toca), 4. Qué se hizo en la última tanda (2026-10-12 → 10-16), todo en `main`, 5. Hechos de hardware que hay que saber (verificados con equipos reales), 6. Pendiente (en orden sugerido), 7. Cómo trabaja el usuario (convenciones), 8. Trucos que ahorran tiempo (+3 more)

### Community 86 - "attendanceEngine.test.ts"
Cohesion: 0.18
Nodes (7): ced(), created, db, engine, person(), queries, SEED

### Community 87 - "companyAttendance.test.ts"
Cohesion: 0.17
Nodes (4): ca, created, db, SEED

### Community 88 - "EmploymentFormDialog.tsx"
Cohesion: 0.42
Nodes (6): EmploymentDefaults, EmploymentFields(), EditableEmployment, EmploymentFormDialog(), todayYmd(), EmploymentLookups

### Community 89 - "OperationsTracker.tsx"
Cohesion: 0.24
Nodes (10): CMD_LABEL, Entry, OperationsTrackerProvider(), RESULT_TONE, stepLabel(), stepOutcome(), TrackerContext, TrackerContextValue (+2 more)

### Community 90 - "Caso real: dispositivo mudo (2026-08-05)"
Cohesion: 0.18
Nodes (11): Caso real: dispositivo mudo (2026-08-05), El equipo, El síntoma, Formato real del body, Herramientas de diagnóstico disponibles, Las respuestas del servidor también van framed, Lo que quedó DESCARTADO (con evidencia, no por suposición), Lo que se intentó sin éxito (+3 more)

### Community 91 - "export/route.ts"
Cohesion: 0.24
Nodes (14): bad(), GET(), parseAssign(), companyAttendance(), companyAttendanceSites(), buildGalepsoXlsx(), FOOTER_BRAND, galepsoFileName() (+6 more)

### Community 92 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, lang, name, scope, short_name (+2 more)

### Community 93 - "AccountProfileFields.tsx"
Cohesion: 0.29
Nodes (8): ProfileInput, AccountValues, AccessCompany, AccountProfile, AccountProfileFields(), Profile, PROFILE_HINT, PROFILE_LABEL

### Community 94 - "CommandPalette.tsx"
Cohesion: 0.29
Nodes (9): CommandPalette(), Highlight(), KIND, loadRecents(), norm(), ORDER, saveRecent(), SearchHit (+1 more)

### Community 95 - "Preguntas para Grupo ALCO"
Cohesion: 0.20
Nodes (9): A. Empresas y grupos, B. Empleados, C. Huellas y dispositivos, D. Categorías de empleado, E. Horarios, turnos y asistencia, F. Reportes y archivo para nómina 🔴 TODO ESTE BLOQUE ES URGENTE, G. Usuarios de la plataforma (los 4 de ALCO), H. Del sistema viejo — para descartar (+1 more)

### Community 96 - "Ventana: Organización (= Empresa Cliente)"
Cohesion: 0.20
Nodes (9): Campos observados (registro: FARMALYDO, C.A.), Estructura observada, ⚠️ Nota de alcance: admin/super-usuario por empresa — posible conflicto contractual, Pendiente para completar esta vista, Preguntas abiertas (→ `cuestionario-alco.md`), Sección "General", Sección "Talento Humano (Venezuela)" — mayormente fuera de alcance de Fase 1, Tab 2: "Información de Empresa" (+1 more)

### Community 97 - "apply.ts"
Cohesion: 0.29
Nodes (8): applyPlan(), ApplyResult, Log, resolveIds(), BIRTH_FIELD, STATUS_FIELD, ymdToDate(), CompanyImportPlan

### Community 98 - "search.ts"
Cohesion: 0.52
Nodes (5): GET(), globalSearch(), inScope(), n(), normalize()

### Community 99 - "attendanceCorrections.test.ts"
Cohesion: 0.20
Nodes (6): { companyAttendance }, corrections, created, db, engine, SEED

### Community 100 - "device-identity.test.ts"
Cohesion: 0.24
Nodes (9): body(), db, DEVS, handlers, identity, { NextRequest }, ops, poll() (+1 more)

### Community 101 - "Configuración requerida en el dispositivo — en este orden"
Cohesion: 0.22
Nodes (8): 1. `Net Mode` → `Internet` (no `Local`), 2. IP y puerto del servidor, 3. Sincronizar reloj (`SET_TIME`), 4. Campo "ID del equipo" (`Comm Set → ID del equipo`) — estandarizado, no crítico, Conectividad del dispositivo en producción, Configuración requerida en el dispositivo — en este orden, Herramientas de diagnóstico disponibles, Modelo de conexión — corregido

### Community 102 - "DeviceAssignDialog.tsx"
Cohesion: 0.24
Nodes (10): assignDeviceAction(), assignDeviceToSite(), assignDeviceToSiteAction(), renameDeviceAction(), DeviceAssignDialog(), GroupFormValues, ImpactPreview(), RenameDeviceDialog() (+2 more)

### Community 103 - "18 — Perfiles de acceso"
Cohesion: 0.22
Nodes (8): 18 — Perfiles de acceso, A futuro, Alta de personas por un socio, Cómo se valida, Datos, Eliminar una persona, Perfiles, Pruebas

### Community 104 - "Cuestionario para Grupo ALCO — lo que Adempiere no responde solo"
Cohesion: 0.22
Nodes (8): 1. Empresas cliente, 2. Empleados, 3. Vínculo con el biométrico, 4. Categorización, 5. Horarios y asistencia, 6. Reportes y export a nómina, 7. Usuarios de la plataforma (los 4 de ALCO), Cuestionario para Grupo ALCO — lo que Adempiere no responde solo

### Community 105 - "styleguide/page.tsx"
Cohesion: 0.20
Nodes (12): COLORS, dynamic, TYPE_SCALE, StyleguideDialogDemo(), StyleguideFiltersDemo(), buildClasses(), CommonProps, DisabledBtn() (+4 more)

### Community 106 - "employeeDeletion.test.ts"
Cohesion: 0.12
Nodes (9): access, created, db, del, SEED, created, db, es (+1 more)

### Community 107 - "AdminShell.tsx"
Cohesion: 0.21
Nodes (10): AdminLayout(), dynamic, metadata, ADMIN_ITEMS, AdminShell(), isNavActive(), NAV_ITEMS, titleFor() (+2 more)

### Community 108 - "Ventanas: Importar Registro de Asistencia (batch y por empleado)"
Cohesion: 0.25
Nodes (7): Grilla (tabla de staging/importación), Hipótesis fuerte (29/ago, sin confirmar con ALCO todavía), Popup de filtro al abrir ("Encontrar registro: Importador"), Preguntas abiertas (→ `cuestionario-alco.md`), Ventana 1: "Importar Registro de Asistencia" (batch, todos los empleados), Ventana 2: "Importar Registro de Asistencia (Por Empleado)", Ventanas: Importar Registro de Asistencia (batch y por empleado)

### Community 109 - "names.ts"
Cohesion: 0.39
Nodes (7): GIVEN_NAMES, key(), NameSplit, nameTokens(), PARTICLES, splitFullName(), cleanPersonName()

### Community 110 - "test-db-setup.ts"
Cohesion: 0.43
Nodes (7): guard(), isDockerDev(), main(), redact(), sameDb(), swapDb(), testDbName

### Community 111 - "Plantillas de salida — /procesar-reunion (Grupo ALCO)"
Cohesion: 0.29
Nodes (6): §00 — `00-transcripcion-limpia.md`, §02 — `02-resumen.md`, §03 — `03-hallazgos.md`, §04 — `04-implicaciones-modelo-datos.md`, §05 — `05-punch-list.md`, Plantillas de salida — /procesar-reunion (Grupo ALCO)

### Community 112 - "1. Catálogo de entidades del dominio"
Cohesion: 0.12
Nodes (16): 1.10 `attendance_log` — marcaje crudo (ya existe), 1.11 `attendance_day` — día procesado, 1.12 `attendance_correction` — corrección auditada, 1.13 `app_user` — usuarios de la plataforma, 1.14 `audit_log` — auditoría de acciones sensibles, 1.15 `export_run` — corrida de exportación, 1.1 `client_company` — empresa cliente (superado — ver §0), 1.2 `site` — sede (superado — ver §0) (+8 more)

### Community 113 - "fingerprintQuota.test.ts"
Cohesion: 0.29
Nodes (5): db, devs, employees, fpLib, q

### Community 114 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 115 - "Configuración del dispositivo"
Cohesion: 0.33
Nodes (6): 1. Acceso a la interfaz de administración, 2. Configurar dirección del servidor, 3. Sincronizar reloj del dispositivo, 4. Nombre del dispositivo — NO se configura, Configuración del dispositivo, dev_id placeholder (faciales)

### Community 116 - "Checklist de implementación"
Cohesion: 0.33
Nodes (6): Antes de conectar, Checklist de implementación, Conectar dispositivo, Producción, Pruebas, Registrar usuarios

### Community 117 - "Guía: Conexión de Dispositivo Biométrico Real"
Cohesion: 0.33
Nodes (6): Contacto y ayuda, 📋 Contenido, Flujo típico de sincronización, Flujo típico de una marcación, Guía: Conexión de Dispositivo Biométrico Real, Recursos adicionales

### Community 118 - "Reunión 3 con Ezequiel — resumen legible"
Cohesion: 0.33
Nodes (6): Cosas importantes que se dijeron (lista rápida), De qué se trató la reunión, Decisiones cerradas en la reunión, Lo que sigue (acciones grandes), Los temas que se tocaron, Reunión 3 con Ezequiel — resumen legible

### Community 119 - "prisma/ — schema y migraciones"
Cohesion: 0.33
Nodes (5): Agregar SQL que Prisma no expresa (CHECK, triggers, unique parcial), Comandos habituales, Levantar la base localmente, Notas de diseño (no cambiar sin leer `docs/02-architecture.md`), prisma/ — schema y migraciones

### Community 120 - "access.test.ts"
Cohesion: 0.33
Nodes (3): access, created, { prisma }

### Community 121 - "Toaster.tsx"
Cohesion: 0.22
Nodes (7): SyncHoldActions(), KIND_CLASS, KIND_LABEL, ToastContext, ToastContextValue, ToastItem, ToastKind

### Community 122 - "cedula/route.ts"
Cohesion: 0.46
Nodes (4): GET(), GET(), GET(), sniffImageMime()

### Community 123 - "ingestCache.test.ts"
Cohesion: 0.33
Nodes (4): db, employees, fp, SEED

### Community 124 - "Glosario de reconocimiento de voz — Grupo ALCO"
Cohesion: 0.40
Nodes (4): Glosario de reconocimiento de voz — Grupo ALCO, Patrones de ruido a descartar, Personas y entidades, Términos

### Community 125 - "Troubleshooting"
Cohesion: 0.40
Nodes (5): El dispositivo conecta pero no es reconocido, El dispositivo no conecta al servidor, El dispositivo se desconecta, Los logs no se sincronizan, Troubleshooting

### Community 126 - "Requisitos previos"
Cohesion: 0.40
Nodes (5): Hardware, Información del dispositivo, Red, Requisitos previos, Software en servidor

### Community 127 - "generate-pwa-icons.ts"
Cohesion: 0.40
Nodes (3): OUT_DIR, SIZES, SRC

### Community 128 - "17 — Reportes del período (Hito 5)"
Cohesion: 0.25
Nodes (7): 17 — Reportes del período (Hito 5), Consolidado — definiciones, Código, Dónde está, Incidencias — definiciones, Inicio (2026-10-20), Pendiente de confirmar con ALCO

### Community 129 - "Verificación de conectividad"
Cohesion: 0.50
Nodes (4): 1. Verificar que el servidor está escuchando, 2. Verificar que el dispositivo puede alcanzar el servidor, 3. Ver en el panel admin, Verificación de conectividad

### Community 130 - "Casos especiales"
Cohesion: 0.50
Nodes (4): Casos especiales, Dispositivo con múltiples localizaciones, Migración de dispositivo antiguo, Reset de dispositivo

### Community 131 - "Monitoreo en tiempo real"
Cohesion: 0.50
Nodes (4): Cola de comandos, Dashboard de tiempo real, Inspector de tráfico, Monitoreo en tiempo real

### Community 132 - "Primeros pasos"
Cohesion: 0.50
Nodes (4): Fase 1: Registro de usuarios (0-1 horas), Fase 2: Prueba de asistencia (15 mins), Fase 3: Sincronización de datos (30 mins), Primeros pasos

### Community 133 - "Soporte y debugging"
Cohesion: 0.50
Nodes (4): Inspeccionar petición HTTP cruda, Logs del servidor, Simular petición desde línea de comandos, Soporte y debugging

### Community 134 - "Relevamiento de Adempiere — kit de trabajo"
Cohesion: 0.50
Nodes (3): Atajos para llenar las plantillas más rápido, Qué entregar (en este orden), Relevamiento de Adempiere — kit de trabajo

### Community 135 - "package.json"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 150 - "19 — Estado del proyecto y contexto para retomar"
Cohesion: 0.25
Nodes (7): 19 — Estado del proyecto y contexto para retomar, Comercial (sin cerrar), Cómo se trabaja aquí, Decisiones recientes que conviene recordar, Lo último que se subió a main, Problemas abiertos, Sin verificar contra un equipo real

### Community 151 - "access.ts"
Cohesion: 0.43
Nodes (6): Access, canSeeEmployee(), Check, checkAccess(), companyOf(), SessionUser

### Community 152 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 153 - "seed-demo-activity.ts"
Cohesion: 0.53
Nodes (5): clear(), ioTime(), main(), PEOPLE, seed()

### Community 154 - "dashboard.test.ts"
Cohesion: 0.40
Nodes (4): created, { dashboard }, db, SEED

### Community 155 - "search.test.ts"
Cohesion: 0.40
Nodes (4): created, db, DIGITS, search

### Community 156 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 157 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 158 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

## Knowledge Gaps
- **968 isolated node(s):** `{ prisma }`, `access`, `created`, `ROOT`, `OPEN` (+963 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `prisma` to `operations/index.ts`, `worker/index.ts`, `advance.ts`, `usuarios/page.tsx`, `access.ts`, `seed-demo-activity.ts`, `engine.ts`, `reconcile.ts`, `reconcile.test.ts`, `empresas/actions.ts`, `batch.ts`, `syncLogs.ts`, `allow`, `empresas/[id]/asistencia/page.tsx`, `DaysView.tsx`, `admin/empleados/actions.ts`, `EmployeeTabs.tsx`, `import/plan.ts`, `db.ts`, `corrections.ts`, `auditLog.ts`, `writeAudit`, `attendance/reports.ts`, `attendance.ts`, `requirePage`, `empresas/page.tsx`, `service.ts`, `horarios/actions.ts`, `cuentas/actions.ts`, `auth.ts`, `EmploymentFormDialog.tsx`, `export/route.ts`, `apply.ts`, `DeviceAssignDialog.tsx`, `AdminShell.tsx`, `cedula/route.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Why does `writeAudit()` connect `writeAudit` to `empresas/actions.ts`, `operations/index.ts`, `service.ts`, `horarios/actions.ts`, `allow`, `DeviceAssignDialog.tsx`, `syncLogs.ts`, `cuentas/actions.ts`, `admin/empleados/actions.ts`, `corrections.ts`, `attendance/reports.ts`, `export/route.ts`, `reconcile.ts`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Why does `allow()` connect `allow` to `empresas/actions.ts`, `service.ts`, `horarios/actions.ts`, `DeviceAssignDialog.tsx`, `admin/empleados/actions.ts`, `db.ts`, `corrections.ts`, `usuarios/page.tsx`, `CompanyFormDialog.tsx`, `writeAudit`, `attendance/reports.ts`, `access.ts`, `CompanyImportPanel.tsx`, `cedula/route.ts`, `export/route.ts`, `requirePage`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `{ prisma }`, `access`, `created` to the rest of the system?**
  _968 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `runAsync` be split into smaller, more focused modules?**
  _Cohesion score 0.08355367530407191 - nodes in this community are weakly interconnected._
- **Should `cx` be split into smaller, more focused modules?**
  _Cohesion score 0.10685483870967742 - nodes in this community are weakly interconnected._
- **Should `operations/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09192546583850932 - nodes in this community are weakly interconnected._