# 19 — Estado del proyecto y contexto para retomar

Punto de entrada para una conversación nueva: qué está hecho, qué falta, qué está abierto y cómo se
trabaja en este repo. **Al 2026-12-02.** Actualizar cuando cambie algo de esto, como parte del mismo cambio.

Para preguntas sobre el código, usar primero el grafo: `python -m graphify query "<pregunta>"` (ver
`CLAUDE.md` → Graphify). Para decisiones de dominio, `docs/00-index.md`.

## Lo último que se subió a main

| Commit | Qué |
| --- | --- |
| `8263a3d` | Huellas: **hasta 2 por persona y equipo**, 10 % de reserva, sin reintentos en bucle; "Recortar huellas"; avisos de equipo lleno; `raw_traffic` 7 días |
| `84dd49c` | **Cambiar ID** de un usuario del equipo a la cédula de un empleado (solo administradores) |
| `a826ea7` | Skill `/procesar-reunion` para reuniones con Ezequiel (Whisper local) |
| `3dbb7ca` | Eliminar empleados sin contrato vigente (solo admin) · sede del contrato (informativa) · buscador de empresa legible |
| `2c86f92` | Estatus de la persona (activo / vacaciones / desactivado) |
| `b45ebca`, `f838ed1` | Marcaciones en lotes trimestrales, último año |
| `bb03857` | Importación: una persona con varios puestos ya no bloquea |

## Sin verificar contra un equipo real

- **Recortar huellas** (`8263a3d`). Probar primero en **un** equipo de Farmalydo, fuera de horario, antes
  de lanzarlo en todos desde la lista de Equipos.
- **Cambiar ID** (`84dd49c`): la cadena completa. Cada paso suelto sí está verificado.
- Si el arreglo de `8263a3d` cortó el bucle: en "Procesando" ya no deberían aparecer lotes de "Agregar
  empleados" que terminan en "el equipo no aplicó el cambio".

## Problemas abiertos

| Tema | Estado |
| --- | --- |
| Disco del servidor | Dos llenadas: 2026-11-02 (imágenes de Docker) y 2026-12-02 (`raw_traffic` 7,8 GB por el bucle de huellas; se vació). **Falta** activar la limpieza automática de Docker en Coolify y revisar `df -h /` antes de cada despliegue (regla: ≥5 GB libres). App y worker con **Dockerfile** desde 2026-12-02; se borró el caché de Railpack (10,8 GB): el disco quedó en 18 GB libres de 38 (50 %). (`docs/06` → "Build con Dockerfile"). |
| Servidor de producción | Se llama `grupo-alco-test-ubuntu-4gb-nbg1-1` (¿pruebas, Nuremberg?). Los equipos tienen la IP fija: confirmar si es el definitivo antes de conectar más. |
| Panel lento (2026-12-03) | Medido: las consultas de Inicio tardan ~25–65 ms en la base de producción (no son el cuello de botella); cada ida y vuelta Venezuela ↔ Nuremberg cuesta ~190 ms y el servidor (2 vCPU / 4 GB) comparte máquina con Coolify, Postgres, worker y builds. Se agregó `app/admin/loading.tsx` (esqueleto instantáneo, Next lo precarga) y `components/admin/NavigationProgress.tsx` (barra superior; los `router.push/replace` llaman `startNavigationProgress`). Lo que más ayudaría después: servidor en Ashburn (~85 ms) y separar builds/worker de la app. |
| Respaldos de la base | No se ha confirmado que existan fuera del servidor ni que se puedan restaurar. |
| Facial `FK_DEV` | Sin diagnóstico: o el equipo aplicó el nombre y el rekey falló porque el destino existía, o el equipo vuelve solo a `FK_DEV`. Hace falta mirarlo con el equipo conectado. |
| Historial incompleto de Cleveland, Humboldt y El Castillo | `GET_LOG_DATA` se corta mucho antes de `total_log_count` (Cleveland: entrega 3 754 de 18 880, hasta 13/04/2024); con rango no devuelve lo posterior. Recuperarlo de una exportación del sistema anterior. `docs/05` → GET_LOG_DATA. |
| 7 usuarios quitados del equipo Cleveland (2026-11-02) | Quedaron con contrato en TECNO CLEVELAND (otra empresa) tras una importación. Sus huellas siguen en el servidor. Preguntar si marcan en ese equipo. |
| Base `biometric_test` en el servidor de producción | Vacía, creada por error por un script de pruebas. Se puede borrar con `DROP DATABASE biometric_test;`. |
| Clave de la base de producción | Se imprimió en sesiones con Claude. Recomendado rotarla. |
| `docs/audios-reuniones/` | Carpeta local para audios sin procesar, ignorada por `.gitignore`. El audio de la Reunión 4 ya se procesó: está en `docs/reuniones/reunion-4/` (audio y crudo, solo locales). |

## Reunión 4 (2026-11-20)

Procesada en `docs/reuniones/reunion-4/` (resumen en `02-resumen.md`, lista de trabajo en
`05-punch-list.md`). Eibar aprobó el 2026-12-02: filtro de asistencia por persona (se le había
prometido a Ezequiel para el 21–22/11), descarga desde la ficha del empleado, buscador en Equipo →
Usuarios, resaltar marcaciones hechas en otra empresa del grupo, verificar Farmalido en producción y
la guía `docs/guias/conectar-equipo.md`. Lo demás de esa lista sigue sin aprobar.

## Decisiones recientes que conviene recordar

- **Contrato:** la sede es **informativa** (no cambia en qué equipos está la persona); obligatoria si la empresa tiene varias. Revierte en parte `docs/10` R4.
- **Huellas:** un mismo dedo enrolado en dos sedes es otra plantilla; por eso el límite de 2 (`docs/10` R10, revisado).
- **Eliminar personas:** solo admin y sin contrato abierto (vigente o por empezar); borra también sus contratos cerrados.
- **Cambiar ID:** borra primero el ID viejo y después crea el nuevo; las marcaciones del ID viejo se asignan a la persona sin reescribir el ID (`device_user_alias`).
- **COLEGIO PRUEBA** y sus 7 equipos de prueba se borraron de producción (2026-11-15). Las pruebas E2E de producción (`e2e/prod-colegio.spec.ts`) ya no tienen empresa donde correr.

## Comercial (sin cerrar)

Ezequiel quiere **reemplazar Galepso por completo** con un sistema de nómina propio, extensión de este.
Propuesta conversada (sin enviar): etapa de descubrimiento de 2–4 semanas (~$1.500) y luego mensualidad
con hitos. Tres alcances, todos reemplazan Galepso: Sencillo 6–8 meses, Avanzado 8–11, Completo 12–15
(a $3.000/mes de ejemplo). Faltan del equipo: horas reales de la Fase 1, horas por mes disponibles y
tarifa mínima. Aclarar antes de firmar quién es dueño del código (`docs/01` vs `docs/09`).

## Cómo se trabaja aquí

- **Pruebas:** `npm test` con `DATABASE_URL` y `TEST_DATABASE_URL` apuntando **explícitamente** al
  Postgres de Docker (`localhost:55432`), nunca al túnel de producción. Docker: `docker compose up -d db`.
- **Pruebas en el navegador:** servidor aparte en el puerto 3100 (`NEXT_DIST_DIR=.next-qa PORT=3100
  DEVICE_PORT=0 npx tsx --env-file=.env server.ts`), Playwright con `E2E_BASE_URL=http://localhost:3100`.
  Al terminar: matar el proceso del puerto 3100 y `git checkout tsconfig.json`. No tocar el servidor del
  usuario en el puerto 3000.
- **Producción:** acceso a la base por un túnel SSH que abre el usuario (`localhost:5432`). Si da
  `ECONNRESET`, cambió la IP interna del contenedor de Postgres: hay que reabrir el túnel con la nueva
  (`docker inspect`). Solo lectura salvo que el usuario autorice escribir; nunca imprimir la clave.
- **Commits desde PowerShell:** mensajes con `git commit -F <archivo>`; las comillas en here-strings
  rompen el comando.
- Se despliega solo con cada push a main (Coolify), con `prisma migrate deploy` al arrancar.
