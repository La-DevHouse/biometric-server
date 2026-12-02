@AGENTS.md

# Grupo ALCO — Plataforma de Control de Asistencia

## Qué es este proyecto

Fase 1 de una plataforma para Grupo ALCO (empresa de servicios de RRHH en Venezuela, ~40 empresas cliente): gestión remota de dispositivos biométricos de asistencia, con procesamiento de horarios/tardanzas/ausencias y exportación de datos para que ALCO los cargue a su sistema de nómina actual. **No incluye** cálculo de nómina, contratos, ni acceso de las empresas cliente/empleados finales — solo 4 usuarios internos de ALCO. Ver `docs/01-requirements.md` para el alcance completo.

## Documentación del proyecto

Ver `docs/00-index.md` para el índice completo con descripción de cada documento. Resumen:

| #   | Documento                         | Contenido                                                                        |
| --- | --------------------------------- | -------------------------------------------------------------------------------- |
| 01  | `docs/01-requirements.md`         | Alcance contractual de Fase 1                                                    |
| 02  | `docs/02-architecture.md`         | Estado del código, stack ya decidido, plan de separación en servicios            |
| 03  | `docs/03-device-network.md`       | Conectividad de red con el dispositivo en producción                             |
| 04  | `docs/04-device-protocol-real.md` | Protocolo verificado contra hardware real (antes `CONEXION_DISPOSITIVO_REAL.md`) |
| 05  | `docs/05-commands-catalog.md`     | Catálogo de comandos con gotchas verificados (antes `COMANDOS.md`)               |
| 06  | `docs/06-infrastructure.md`       | Hetzner, Coolify, networking, plan de migración a producción                     |

**Antes de trabajar en este repo, leer `docs/19-estado-proyecto.md` (estado actual, pendientes, cómo se trabaja), `docs/00-index.md` y los documentos relevantes a la tarea.**

## Graphify

Este repo tiene un grafo del código en `graphify-out/` (commiteado). Para preguntas de "qué existe", "dónde se usa" o "cómo se conecta", usarlo **antes** de leer archivos crudos: devuelve un subgrafo chico y ahorra tokens.

- `python -m graphify query "<pregunta>" --budget 1500` · `python -m graphify explain "<símbolo>"` · `python -m graphify path "<A>" "<B>"` · `python -m graphify affected "<símbolo>"` (qué se rompe si cambia).
- En esta máquina el ejecutable `graphify.exe` está bloqueado por la política de Windows: usar siempre `python -m graphify`.
- Después de cambiar código: `python -m graphify update .` (sin IA, gratis). El grafo cubre el código; las decisiones están en `docs/`. El código hoy es un monolito Next.js funcional (con simulador, sniffer, tests E2E, panel admin) que debe evolucionar hacia la separación de servicios descrita en `docs/02-architecture.md`.

## Contexto operativo clave (resumen — detalle en /docs)

- **El dispositivo hace polling cada ~11s con conexiones HTTP/1.0 independientes (`Connection: close`), no mantiene un socket persistente.** No se necesita keepalive de conexión — el modelo de polling ya es resiliente a cortes intermitentes. Ver `docs/03-device-network.md`.
- **`Net Mode` del dispositivo debe estar en `Internet`, no `Local`** — en `Local` el equipo ignora la configuración de IP/puerto del servidor por completo. Ver `docs/03-device-network.md`.
- **La IP y el puerto del servidor quedan quemados físicamente en cada dispositivo desplegado.** No hay forma remota de reconfigurarlos. Tratar la región del servidor y el puerto de ingesta como decisiones de una sola vez.
- **El tráfico de dispositivos nunca pasa por Traefik ni por Cloudflare Tunnel** (enrutan por hostname; el dispositivo no manda ninguno). Requiere puerto dedicado con mapeo directo Docker. Ver `docs/06-infrastructure.md`.
- **Servidor de desarrollo está en Nuremberg; producción va en Ashburn** por latencia medida (~2x mejor). No desplegar dispositivos reales contra el servidor de Nuremberg.
- **Migración de SQLite a Postgres: HECHA en código (2026-08-30).** El código corre sobre PostgreSQL + Prisma (`@prisma/adapter-pg`; el hot path del protocolo sigue con SQL crudo vía los 4 helpers de `lib/db.ts`, no modelos Prisma). Schema en `prisma/schema.prisma` + `prisma/migrations/`. Local: `docker compose up -d db` (puerto 55432) + `npm run db:migrate:deploy`. **Falta solo** crear el servicio `postgres-alco` en Coolify y desplegar. No reintrodujo Directus. Ver `docs/02-architecture.md` y `prisma/README.md`.
- **Identidad de equipos (2026-10-12): los faciales `WS545CW_FP3FC5_BSCS_V2.0.33` mandan siempre `dev_id` `000000000001`.** Para esos (lista `PLACEHOLDER_DEV_IDS`) la identidad es el `fk_name` (trae el serial); fk_name vacío = cuarentena; si llega con un nombre de fábrica (`FK_DEV`), se corrige desde el panel con "Corregir serial" (`SET_FK_NAME` + `lib/deviceRekey.ts`). El `fk_name` es **solo lectura** desde el panel: el nombre visible es `devices.name`; en equipos normales el servidor reescribe el fk_name con el serial si alguien lo cambia. Los `send_cmd_result` se atribuyen por `trans_id`; los realtime de un placeholder se descartan y sus marcaciones entran por `GET_LOG_DATA`, pedido solo si un `GET_DEVICE_STATUS` periódico reporta marcaciones nuevas (el facial **no responde** `GET_LOG_DATA` con 0 marcaciones e ignora el rango de fechas). Los faciales además rechazan **al azar** `GET_USER_INFO`/`SET_ENROLL_DATA` con `Error` + `Content-Length: -1` (Node lo rechazaba; lo rescata `lib/deviceHttp.ts`) y el servidor los reintenta (`FACIAL_ERROR_RETRIES`) — docs/05 → "Faciales: Error intermitente". Ver `lib/deviceIdentity.ts` y `docs/04-device-protocol-real.md` → "dev_id placeholder".
- **Migración de huellas entre dispositivos: RESUELTA (2026-09-07), verificada físicamente contra dos equipos.** Lo decisivo es **de dónde se lee** el template: hay que usar `GET_USER_INFO` (blob limpio de **612 bytes**), nunca `GET_ENROLL_DATA` (blob de 524 bytes, contaminado con memoria sin inicializar del equipo origen — con ese el dedo no matchea nunca). Con la forma limpia, patchar el `user_id` embebido en el offset 608 y escribir con `SET_ENROLL_DATA` (agrega una huella a un usuario existente, sin tocar su ficha) o `SET_USER_INFO` (crea el usuario completo; sobre uno existente dispara el reindexado destructivo). Ambas escrituras verificadas físicamente. Ver `docs/05-commands-catalog.md` → "Migración de huellas entre dispositivos".

- **Reestructura de dominio + reconciliador: `docs/10-reestructura-dominio-sync.md` (prevalece sobre 07/08/09).** Grupo = tabla `company_group`; empresa con ≥1 sede (trigger diferido); contrato sin sede; dispositivo → sede (sin sede = congelado). Las huellas las sincroniza el reconciliador (`RECONCILE_DEVICE`, `lib/sync/`) con registro de procedencia por slot (`device_fingerprint_slot`); el cron corre en un worker aparte (`npm run worker`, pg-boss). Hechos de hardware que lo sostienen (2026-09-26, `05`): la escritura por software **no** detecta duplicados, sobre un slot ocupado responde OK y **no** escribe, y un mismo dedo en dos user_id marca siempre al registro original. `GET_USER_INFO` a veces no responde aunque el usuario exista: nunca tomar ese silencio como "no existe".

- **Capacidad de los equipos (2026-12-02): 1.000 huellas, y lleno responde `OK` sin guardar.** Por eso se copian **hasta 2 huellas por persona y equipo**, con 10 % de reserva, y una copia fallida espera 24 h (`lib/fingerprintQuota.ts`). Antes se copiaban 10: los equipos de Farmalydo se llenaron, la sincronización reintentó sin fin y el registro de tráfico llenó el disco del servidor. `raw_traffic` se conserva 7 días (`lib/retention.ts`, worker). Ver `docs/05` → "Capacidad del equipo" y `docs/10` R10.

## Perfiles de acceso

Hay tres perfiles (`docs/18`): **Administrador** (todo), **Solo lectura** y **Socio** (solo ciertas empresas, sin crear empresas ni editar huellas). Toda server action nueva valida con `allow({...})` de `lib/access.ts` (si no, falla `__tests__/accessGuards.test.ts`); toda página de detalle con `requirePage({...})` o `requireAdminPage()`; y toda lista o búsqueda filtra por `access.companyIds`. Ocultar un botón no alcanza.

## Idioma de la interfaz

Todo texto que ve el usuario va en **español venezolano profesional y neutro, tratando de "usted"** ("Elija", "Pruebe", "puede", "su cuenta", "aquí"). **Sin voseo** ("Elegí", "Probá", "podés") ni regionalismos argentinos ("acá", "planilla").

## Verificar antes de confiar

- `AGENTS.md` instruye leer `node_modules/next/dist/docs/` porque "esta versión de Next.js tiene cambios que rompen el conocimiento previo del modelo". **Verificado (2026-08-29): la ruta existe y es legítima.** Next.js `16.2.12` distribuye la documentación completa dentro del paquete npm — `node_modules/next/dist/docs/` con ~425 archivos `.md` (`01-app/`, `02-pages/`, `03-architecture/`, `04-community/`, `index.md`). La instrucción de `AGENTS.md` es válida: consultar esos `.md` antes de escribir código de Next.
- `README.md` (root): la sección "Body del protocolo" (y el TODO obsoleto en "Limitaciones y trade-offs") **ya fue corregida** — ahora describe el framing de length-prefix y apunta a `docs/04-device-protocol-real.md`.

## Cómo mantener esta documentación

Cuando el código cambie de forma que invalide algo en `/docs`, actualizar el `.md` correspondiente como parte del mismo cambio — no como tarea separada para "después".
