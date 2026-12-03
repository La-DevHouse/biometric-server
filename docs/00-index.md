# Índice de documentación

Orden pensado como ruta de onboarding: de por qué existe el proyecto, a cómo está construido, a cómo se conecta con el mundo real, a dónde corre.

| #   | Documento                                                    | Contenido                                                                                                                                                                                                                   |
| --- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | [`01-requirements.md`](./01-requirements.md)                 | Alcance contractual de Fase 1 — qué incluye, qué no, hitos, supuestos (de la propuesta comercial a Grupo ALCO)                                                                                                              |
| 02  | [`02-architecture.md`](./02-architecture.md)                 | Estado del código, decisiones de stack ya tomadas, plan de separación en servicios                                                                                                                                          |
| 03  | [`03-device-network.md`](./03-device-network.md)             | Cómo se conecta el dispositivo en producción: modelo de red, configuración requerida en el equipo, implicaciones de IP/puerto fijos                                                                                         |
| 04  | [`04-device-protocol-real.md`](./04-device-protocol-real.md) | Reverse-engineering del protocolo verificado contra hardware real: framing, formato de bytes, caso "dispositivo mudo" resuelto                                                                                              |
| 05  | [`05-commands-catalog.md`](./05-commands-catalog.md)         | Catálogo completo de comandos, con gotchas verificados contra hardware (fiabilidad de `cmd_return_code`, límites reales de campos, comportamiento no documentado)                                                           |
| 06  | [`06-infrastructure.md`](./06-infrastructure.md)             | Hetzner, Coolify, networking, firewall — estado del servidor de desarrollo y plan de migración a producción                                                                                                                 |
| 07  | [`07-admin-ux-spec.md`](./07-admin-ux-spec.md)               | **Borrador (2026-08-29).** Dominio, vistas y flujos para administración de empresas/empleados/horarios/reportes (Hitos 3–5), sintetizado del relevamiento de Adempiere (`adempiere/`). Referencia de UX/dominio — sin integración con Adempiere.                     |
| 08  | [`08-data-model.md`](./08-data-model.md)                     | **Borrador para firmar (2026-08-30).** Schema Postgres/Prisma completo: 8 tablas de protocolo + entidades de dominio (modelos, enums, constraints crudos, orden de migraciones). Se firma antes de escribir código.        |
| 09  | [`09-reunion-3.md`](./09-reunion-3.md)                       | **Análisis de la Reunión 3 con Ezequiel (≈2026-09-10).** Segmentación del transcript, resumen, verificación de las notas internas, gap analysis contra el código, decisiones, preguntas abiertas y action items priorizados. Versión de lectura en [`09-reunion-3-resumen.md`](./09-reunion-3-resumen.md). |
| 10  | [`10-reestructura-dominio-sync.md`](./10-reestructura-dominio-sync.md) | **Plan aprobado (2026-09-26), sin implementar.** Reestructura post-Reunión 3 (`plan.md`): `company_group` propio, empresa 1..N sedes, contrato sin sede, reconciliador de huellas (alta + baja) y crons de asistencia en worker `pg-boss`, plan de pruebas con 2 equipos. **Prevalece sobre 07/08/09 donde choquen.** |
| 11  | [`11-ui-y-reportes.md`](./11-ui-y-reportes.md) | **Implementado (PR 4–6, 2026-09-27).** Ajustes de UI/UX (patrón de detalle con pestañas + íconos, filas clickeables, "Equipos", grupos colapsables, detalle de equipo con Usuarios/Marcaciones, fuera Enrolamiento/Usuarios de equipo/Asistencia global, "Editar contrato"), export a nómina en formato Galepso (por empresa, por contrato) y buscador global ⌘K. |
| 12  | [`12-importacion-adempiere.md`](./12-importacion-adempiere.md) | **Reemplazado por `14`.** ~~Diseño, sin implementar.~~ Script manual de importación del reporte de Adempiere (Organización, RIF, Cédula, Socio del Negocio, Departamento, Puesto): upsert de empresa por RIF, empleado por cédula, contrato por persona×empresa, departamentos y puestos; simulación, reporte, bajas opcionales. **Bloqueado:** el export no trae apellidos ni fecha de inicio (§6). |
| 13  | [`13-pruebas-sincronizacion-equipos.md`](./13-pruebas-sincronizacion-equipos.md) | **Por ejecutar.** Plan de pruebas con los 2 equipos físicos: seguro anti-lockout (admin `9001`), un dedo = una persona de prueba, y todos los casos de alcance (equipos/sedes, contratos, grupos, empresas), salvaguardas, duplicados, límite de 10, cron/worker, equipos desconectados y asistencia. Retoma T6, T7, T10–T14 de `10` §7.2. |
| 14  | [`14-importacion-excel.md`](./14-importacion-excel.md) | **Implementado (2026-09-29).** Importación de trabajadores **por empresa** desde el export de Galepso (Empresa → Empleados → Importar): crea la persona si no existe y su contrato con la fecha de ingreso; cargo → puesto (con alias que se recuerdan); separación de nombres y apellidos con vista previa editable; todo o nada, una transacción, sincronización de equipos. Reemplaza a `12` y a la plantilla de 3 hojas. |
| 16  | [`16-motor-asistencia.md`](./16-motor-asistencia.md) | **Hito 4, hecho (2026-10-19).** Motor de asistencia: reglas acordadas (tolerancias 10 min, tardanza, salida anticipada, ausencia, turnos nocturnos, día libre trabajado, sin horario), estados del día, cálculo nocturno y "Recalcular", vista "Por día", horario por contrato con fecha de vigencia, y correcciones manuales con motivo. |
| 17  | [`17-reportes.md`](./17-reportes.md) | **Hito 5 (2026-10-19).** Reportes del período: Consolidado por contrato e Incidencias, en pantalla y `.xlsx`, con atajos de quincena/mes; definiciones de cada columna. |
| 19  | [`19-estado-proyecto.md`](./19-estado-proyecto.md) | **Punto de entrada para retomar (2026-12-02).** Qué se subió, qué falta verificar en hardware, problemas abiertos, decisiones recientes, propuesta de nómina y cómo se trabaja (pruebas, QA, túnel a producción). |
| 18  | [`18-perfiles-acceso.md`](./18-perfiles-acceso.md) | **2026-10-19.** Perfiles de acceso: Administrador, Solo lectura y Socio (solo ciertas empresas, sin crear empresas ni editar huellas). Qué puede cada uno, cómo se valida (`lib/access.ts`) y pruebas. |

## Reuniones

Procesadas con `/procesar-reunion` (audio y transcripción cruda quedan solo en local, `.gitignore`).

| Reunión | Carpeta | Contenido |
| --- | --- | --- |
| 3 (≈2026-09-10) | [`09-reunion-3.md`](./09-reunion-3.md) | Anterior a la skill. Jerarquía de empresas, ID = cédula, migración desde Adempiere. |
| 4 (2026-11-20) | [`reuniones/reunion-4/`](./reuniones/reunion-4/05-punch-list.md) | Demo completa con Ezequiel. Filtro de asistencia por trabajador (prometido), buscador de usuarios del equipo, turnos que pasan de medianoche, horarios desde archivo, grupos y traslados, casos de nómina para la próxima fase. Resumen en `02-resumen.md`, lista de trabajo en `05-punch-list.md`. |

## Guías para el personal de ALCO

| Guía | Contenido |
| --- | --- |
| [`guias/conectar-equipo.md`](./guias/conectar-equipo.md) | Conectar un biométrico (nuevo o desde Adempiere): menú del equipo, asignarlo a una sede y limpiar los usuarios que ya no trabajan. Sin la IP del servidor. |

Ver también: `adempiere/` (relevamiento crudo del sistema legacy — mapa de menú, vistas, exports, capturas, y `preguntas-alco.md` con lo pendiente de confirmar). Es material de trabajo para `07`/`08`, no documentación de arquitectura.

En el root del repo: `README.md` (overview técnico general — la sección de formato de body ahora apunta a `04-device-protocol-real.md`, que tiene el detalle completo con dumps de bytes), `CLAUDE.md` (punto de entrada para agentes), `AGENTS.md`.
