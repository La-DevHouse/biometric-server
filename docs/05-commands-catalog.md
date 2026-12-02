# Catálogo Completo de Comandos - Servidor Biométrico

**Última actualización:** 2026-07-29  
**Versión:** 1.0

---

## 📋 Índice de comandos

1. [Gestión de dispositivos](#gestión-de-dispositivos)
2. [Gestión de usuarios](#gestión-de-usuarios)
3. [Gestión de datos biométricos](#gestión-de-datos-biométricos)
4. [Migración de huellas entre dispositivos — RESUELTO](#migración-de-huellas-entre-dispositivos--resuelto-2026-09-07)
5. [Gestión de logs](#gestión-de-logs)
6. [Gestión de información del servidor](#gestión-de-información-del-servidor)

---

## Gestión de dispositivos

### GET_DEVICE_STATUS
**Descripción:** Obtiene el estado actual del dispositivo (conteos de usuarios, logs, etc.)

**Parámetros JSON:** (vacío)
```json
{}
```

**Ejemplo en panel admin:**
- **Device:** SIM001
- **Command:** GET_DEVICE_STATUS
- **Parameters:** `{}`

**Respuesta esperada:**
```json
{
  "totalUserCount": 15,
  "userCount": 12,
  "managerCount": 2,
  "fpCount": 24,
  "faceCount": 0,
  "passwordCount": 5,
  "idcardCount": 3,
  "totalLogCount": 1250
}
```

**Campos de respuesta:**
| Campo | Tipo | Significado |
|-------|------|------------|
| `totalUserCount` | number | Total de usuarios en dispositivo |
| `userCount` | number | Usuarios activos (excluye managers) |
| `managerCount` | number | Usuarios con privilegio MANAGER |
| `fpCount` | number | Fingerprints registrados |
| `faceCount` | number | Rostros registrados |
| `passwordCount` | number | Contraseñas registradas |
| `idcardCount` | number | Tarjetas ID registradas |
| `totalLogCount` | number | Total de marcaciones de asistencia |

**Notas:**
- Útil para verificar estado del dispositivo antes de operaciones masivas
- No modifica estado del dispositivo
- Respuesta es inmediata (no requiere fragmentación)

---

### SET_FK_NAME
**Descripción:** Asigna un nombre/identificador al dispositivo

**Parámetros JSON:**
```json
{
  "fk_name": "Puerta Entrada Principal"
}
```

**Campos requeridos:**
| Campo | Tipo | Máx | Descripción |
|-------|------|-----|------------|
| `fk_name` | string | 64 | Nombre descriptivo del dispositivo |

**Ejemplo en panel admin:**
```
Device: SIM001
Command: SET_FK_NAME
Parameters: {"fk_name":"Oficina Piso 3"}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**Notas:**
- **No se usa desde el panel** (ni en Diagnóstico): el `fk_name` es solo
  lectura. En equipos normales el servidor lo encola solo para mantener
  `fk_name` = serial; en los faciales con `dev_id` placeholder el `fk_name` ES
  la identidad y nunca se reescribe. Ver `04-device-protocol-real.md` →
  "dev_id placeholder". El nombre legible es `devices.name`.

**No existe GET_FK_NAME — no hace falta pedirlo:**
El dispositivo manda su `fk_name` por su cuenta en cada `receive_cmd` (su poll,
cada ~11s en el firmware `WS535BW1_BSCS_v1.5.31`), junto con `fk_time` y
`fk_info`. El servidor lo guarda automático en `devices.fk_name`
([lib/handlers/protocol-handlers.ts](../lib/handlers/protocol-handlers.ts)).
Para leerlo, consulta la tabla `devices` o el dashboard — no encoles ningún
comando. Si el dispositivo nunca tuvo nombre, el equipo manda `fk_name: ""` y
el servidor lo guarda como `null`.

---

### SET_TIME
**Descripción:** Sincroniza el reloj del dispositivo

**Parámetros JSON:**
```json
{
  "time": "20260729143045"
}
```

**Campos requeridos:**
| Campo | Tipo | Formato | Descripción |
|-------|------|---------|------------|
| `time` | string | YYYYMMDDhhmmss | Fecha/hora a establecer |

**Desglose del formato:**
- `YYYY`: Año (2026)
- `MM`: Mes (01-12)
- `DD`: Día (01-31)
- `hh`: Hora (00-23)
- `mm`: Minuto (00-59)
- `ss`: Segundo (00-59)

**Ejemplo en panel admin:**
```
Device: SIM001
Command: SET_TIME
Parameters: {"time":"20260729143045"}
```

**Ejemplo práctico (ahora):**
```json
{"time":"20260729153000"}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**Notas:**
- Crítico para que los logs tengan timestamps correctos
- Se recomienda sincronizar diariamente o cuando cambia zona horaria
- Mejor hacerlo en horario de poco uso para no afectar operaciones

---

## Gestión de usuarios

### SET_USER_NAME
**Descripción:** Cambia el nombre de un usuario existente

**Parámetros JSON:**
```json
{
  "user_id": "U001",
  "user_name": "Juan Pérez García"
}
```

**Campos requeridos:**
| Campo | Tipo | Máx | Descripción |
|-------|------|-----|------------|
| `user_id` | string | 32 | ID único del usuario (ej: U001, EMP123) |
| `user_name` | string | 128 | Nombre completo |

**Ejemplo en panel admin:**
```
Device: SIM001
Command: SET_USER_NAME
Parameters: {"user_id":"U042","user_name":"María López"}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**Notas:**
- No requiere que el usuario exista previamente
- Si no existe, lo crea
- Útil para corregir errores de entrada o cambios de nombre
- **Verificado en firmware `WS535BW1_BSCS_v1.5.31`:** único comando seguro para
  renombrar un usuario existente sin afectar privilegio ni datos biométricos —
  a diferencia de `SET_USER_INFO` (ver advertencia en esa sección)
- **⚠️ El nombre se trunca a 8 caracteres**, sin aviso ni error. Verificado:
  `"Jesus Renombrado"` quedó guardado como `"Jesus Re"`. No confiar en el
  límite de 128 documentado más arriba — ese es el límite teórico del
  protocolo, no el que aplica este firmware

---

### SET_USER_PRIVILEGE
**Descripción:** Asigna nivel de privilegios a un usuario

**Parámetros JSON:**
```json
{
  "user_id": "U001",
  "user_privilege": "MANAGER"
}
```

**Campos requeridos:**
| Campo | Tipo | Opciones | Descripción |
|-------|------|----------|------------|
| `user_id` | string | — | ID único del usuario |
| `user_privilege` | string | MANAGER, REGISTER, OPERATOR, USER | Nivel de acceso |

**Niveles de privilegio:**
| Privilegio | Descripción | Uso típico |
|-----------|------------|-----------|
| `USER` | Usuario regular, solo marcación | Empleados estándar |
| `OPERATOR` | Puede ver logs, reportes | Supervisores, RH |
| `REGISTER` | Puede registrar nuevos usuarios | Administradores de registros |
| `MANAGER` | Acceso total al dispositivo | Administrador del dispositivo |

**Ejemplo en panel admin:**
```
Device: SIM001
Command: SET_USER_PRIVILEGE
Parameters: {"user_id":"U010","user_privilege":"MANAGER"}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**Notas:**
- No dispara el reindexado de `SET_USER_INFO` — verificado en firmware
  `WS535BW1_BSCS_v1.5.31`: no genera eventos `realtime_enroll_data`
  inesperados y las huellas del usuario sobreviven intactas
- Es el comando correcto para cambiar solo el privilegio de un usuario
  existente

**⚠️ Solo `USER` y `MANAGER` se pueden asignar de forma remota con este
comando en este firmware — verificado 2026-09-08 (device `2023081133`):**
tanto `OPERATOR` como `REGISTER` devuelven `cmd_return_code:OK` pero el
usuario queda en `USER`, sin excepción y sin error visible.

**La pantalla física del equipo usa otros nombres para los mismos 4 niveles
del protocolo — mapeo parcialmente confirmado:**

| Pantalla del equipo | String del protocolo | ¿Se puede asignar por `SET_USER_PRIVILEGE`? |
|---|---|---|
| User | `USER` | Sí (confirmado) |
| Admin | `MANAGER` (asumido — nunca confirmado leyendo la pantalla física, solo que el string "MANAGER" aplica y persiste) | Sí (confirmado) |
| Super User | `OPERATOR` — **confirmado 2026-09-08**: se asignó "Super User" físicamente desde el teclado del equipo (`2023081133`, usuario `3`) y `GET_USER_INFO` lo reportó como `"user_privilege":"OPERATOR"` | **No** — `SET_USER_PRIVILEGE("OPERATOR")` no lo aplica (ver arriba). Es un nivel real que el equipo sí entiende y sí reporta correctamente cuando se asigna físicamente — la limitación es solo de escritura remota, no de que el valor no exista. |
| (sin nombre en pantalla confirmado) | `REGISTER` | No probado si se puede asignar físicamente; por este comando tampoco se puede |

**Consecuencia práctica:** si alguien necesita que un usuario quede como
"Super User", hay que asignarlo físicamente en el equipo — no hay forma
conocida de hacerlo de forma remota con este comando. El panel sí puede
**leer y mostrar** correctamente ese privilegio (vía `GET_USER_INFO`) una vez
asignado así, solo no puede escribirlo.

**⚠️ Ni siquiera `MANAGER` se aplica si el usuario todavía no tiene ninguna
huella registrada.** Verificado contra hardware real (dispositivos
`2023081158` y `2023081133`, 2026-09-08): un usuario recién creado (sin
huella) al que se le mandó `SET_USER_PRIVILEGE("MANAGER")` respondió `OK` sin
error, pero un `GET_USER_INFO` posterior lo siguió mostrando como `USER`. Tras
registrarle una huella físicamente (o copiarle una con `SET_ENROLL_DATA`), el
**mismo** comando, sin cambiar nada más, sí lo dejó en `MANAGER` — confirmado
en ambos equipos. Esto también invalida usar `SET_USER_INFO` con
`user_privilege` distinto de `USER` al **crear**: el privilegio pedido en la
creación se ignoró igual, por la misma razón (todavía no hay huella en ese
momento). **Consecuencia práctica:** para dar de alta a alguien con privilegio
elevado, hay que crear primero (o copiarle la huella si ya la tiene en otro
equipo) y recién después mandar `SET_USER_PRIVILEGE` — nunca en el mismo paso
que la creación. Tanto `ADD_EMPLOYEE_TO_DEVICE` como `CREATE_USER` en el panel
ya hacen esto en ese orden (crea → verifica → si `ADD_EMPLOYEE_TO_DEVICE`
tiene huellas ya capturadas, las copia → recién ahí aplica el privilegio
pedido con un `SET_USER_PRIVILEGE` separado y lo vuelve a verificar), y si no
hay huella en el equipo en ese momento, la operación termina en `mismatch`
explicando por qué en vez de reportar éxito falso.

---

### DELETE_USER
**Descripción:** Elimina un usuario del dispositivo (y todos sus datos biométricos)

**Parámetros JSON:**
```json
{
  "user_id": "U999"
}
```

**Campos requeridos:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_id` | string | ID del usuario a eliminar |

**Ejemplo en panel admin:**
```
Device: SIM001
Command: DELETE_USER
Parameters: {"user_id":"U050"}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**⚠️ Advertencia:**
- **Esta acción es irreversible**
- Elimina toda información del usuario (nombre, datos biométricos, foto)
- Los logs históricos se mantienen
- Se recomienda hacer backup antes de borrar usuarios importantes

**⚠️ El `cmd_return_code` de este comando no es confiable — verificado contra
hardware real (firmware `WS535BW1_BSCS_v1.5.31`, dos dispositivos, cuatro
usuarios distintos):** varias eliminaciones devolvieron `cmd_return_code:
"Error"` pero un `GET_USER_ID_LIST` posterior confirmó que el usuario sí había
sido borrado. No asumas que `Error` significa que la eliminación falló — la
única forma confiable de saberlo es volver a consultar con `GET_USER_INFO` o
`GET_USER_ID_LIST` después. El panel admin ya hace esto automáticamente
(`DELETE_USER` siempre verifica antes de reportar éxito o fracaso).

---

### GET_USER_INFO
**Descripción:** Obtiene información completa de un usuario

**Parámetros JSON:**
```json
{
  "user_id": "U001"
}
```

**Campos requeridos:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_id` | string | ID del usuario |

**Ejemplo en panel admin:**
```
Device: SIM001
Command: GET_USER_INFO
Parameters: {"user_id":"U025"}
```

**Respuesta cruda del dispositivo** (capturada del equipo real, usuario con una huella registrada):
```json
{
  "user_id": "1",
  "user_name": "jesus",
  "user_privilege": "MANAGER",
  "enroll_data_array": [
    {"backup_number": 0, "enroll_data": "BIN_1"}
  ]
}
```

Igual que en `GET_USER_ID_LIST`, cada `"BIN_N"` es un placeholder que apunta al
bloque binario adjunto (`user_photo` y cada `enroll_data` de
`enroll_data_array` pueden traer uno). Un fingerprint o rostro es un template
binario propietario del dispositivo — no hay una forma "decodificada" de
mostrarlo como con los IDs numéricos. Lo único objetivo y siempre correcto que
se puede dar es su tamaño real, así que el servidor agrega `<campo>_size`
junto a cada referencia, y `<campo>_text` únicamente cuando esos bytes resultan
ser texto imprimible (el caso real de una contraseña o número de tarjeta, no
una suposición basada en `backup_number`):

```json
{
  "user_id": "1",
  "user_name": "jesus",
  "user_privilege": "MANAGER",
  "enroll_data_array": [
    {"backup_number": 0, "enroll_data": "BIN_1", "enroll_data_size": 612}
  ]
}
```

Así se ve directamente en `/admin/commands` al expandir el comando.

**Campos de respuesta:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_id` | string | ID del usuario |
| `user_name` | string | Nombre completo |
| `user_privilege` | string | Nivel de privilegios |
| `user_photo` | string | Placeholder `"BIN_N"` si tiene foto (opcional) |
| `user_photo_size` | number | **Agregado por el servidor.** Tamaño real en bytes |
| `user_photo_text` | string | **Agregado por el servidor**, solo si la foto fuera texto imprimible (nunca ocurre con JPG/PNG reales) |
| `enroll_data_array` | array | Datos biométricos registrados |
| `enroll_data_array[].enroll_data_size` | number | **Agregado por el servidor.** Tamaño real en bytes del template |
| `enroll_data_array[].enroll_data_text` | string | **Agregado por el servidor**, solo si esos bytes son texto imprimible (típico en password/ID card) |

**Backup numbers (enroll_data_array):**
| Número | Tipo | Descripción |
|--------|------|------------|
| 0-9 | Fingerprint | 10 slots — **no es identidad de dedo, es orden de registro** (verificado 2026-09-08: un índice derecho quedó en el slot 0, el mismo que antes se documentaba como "pulgar derecho") |
| 10 | Password | Contraseña |
| 11 | ID Card | Tarjeta de identificación |
| 12 | Face | Reconocimiento facial |

**Notas:**
- Puede retornar >25KB si hay mucha data biométrica
- Se fragmenta automáticamente en bloques de 8KB si es necesario
- `user_photo`/`enroll_data` siguen siendo binarios — no se pueden visualizar
  en el panel admin, solo inspeccionar su tamaño (y texto, si aplica)

**⚠️ Se cuelga de forma consistente al consultar un `user_id` que no existe.**
Verificado repetidamente contra hardware real (dispositivo `2023081133`,
2026-08-18, re-confirmado en vivo 2026-09-08): en **todos** los intentos de
sondear un ID genuinamente nuevo (nunca usado antes), el comando quedó
entregado (`RUN`) sin que el dispositivo mandara jamás un `send_cmd_result` —
mientras tanto, el equipo seguía haciendo su polling normal como si nada. En
cambio, consultar un ID que **sí** existe siempre respondió en segundos, sin
excepción, en todas las pruebas. Esto no es ocasional: si vas a usar este
comando para "¿existe este usuario?" (como hacen `CREATE_USER` y
`ADD_EMPLOYEE_TO_DEVICE` en el panel), el silencio en sí ES la respuesta ("no
existe") — no hay forma de distinguir "no existe" de "existe pero está
respondiendo lento" salvo por cuánto se tarda en responder, y confundir esos
dos casos aquí dispararía el reindexado destructivo de `SET_USER_INFO` sobre
un usuario real.

**El panel espera `PROBE_TIMEOUT_MS` (30s) una vez que el comando fue
entregado antes de dar el ID por libre** (`lib/operations/advance.ts`,
`sweepStaleOperations`) — no los 3 minutos del timeout genérico de
operaciones "enviadas sin respuesta". 30s es un margen amplio frente a los
"segundos" que tarda un ID que sí existe, y evita que crear un usuario con un
ID recién liberado (el caso más común) se sienta como si estuviera colgado.
Antes de que el comando llegue a entregarse (equipo desconectado, todavía en
cola) sí aplica el margen largo normal — el silencio de un equipo que ni
siquiera ha hecho polling todavía no significa nada.

> **⚠️ Actualización 2026-09-26 — el silencio NO es prueba de que el usuario no
> exista.** En `2023081133` se vio a `GET_USER_INFO` quedarse sin responder,
> de forma intermitente, con usuarios que **sí** existían (usuario 2 y
> `30000001`); un reintento minutos después respondió en 1 s. La regla de
> arriba había dado por "borrado (verificado)" un `DELETE_USER` que en
> realidad falló. Desde entonces el panel: (1) verifica `DELETE_USER` con
> `total_user_count` de `GET_DEVICE_STATUS` antes y después (tiene que bajar
> exactamente 1), nunca por silencio; (2) cuando la sonda de alta no responde,
> la cruza con `GET_USER_ID_LIST` antes de crear: si la cédula aparece
> (existe y tiene huellas), o si la lista no se puede leer, no crea. Ver
> `docs/10-reestructura-dominio-sync.md` §8 O9.

**`GET_USER_ID_LIST` no es una alternativa válida para este chequeo** — ver
su propia advertencia: no enumera usuarios sin huella registrada, así que
"no aparece en la lista" no significa "el ID está libre".

---

### SET_USER_INFO

> ## ⚠️ No usar para editar un usuario existente — usa SET_USER_NAME / SET_USER_PRIVILEGE
>
> **Verificado byte a byte en firmware `WS535BW1_BSCS_v1.5.31` (2026-08-16):**
> mandar `SET_USER_INFO` a un usuario que ya tiene huellas registradas, sin
> incluir `enroll_data_array`, dispara una **reconstrucción interna de toda la
> tabla de usuarios del dispositivo** — no solo del usuario que tocaste.
>
> Evidencia capturada con el sniffer: al enviar
> `{"user_id":"1","user_name":"Jesus Paris","user_privilege":"MANAGER"}`
> (usuario con una huella ya registrada), el dispositivo confirmó `OK` y acto
> seguido, **sin que se lo pidiéramos**, mandó dos eventos `realtime_enroll_data`
> no solicitados para OTROS usuarios (2 y 3), cada uno con su huella completa —
> la firma de un reindexado completo, no de una simple escritura de campo.
>
> Durante esa ventana (en la prueba, ~7 minutos), el propio dispositivo
> reportó al usuario editado con el privilegio reseteado a `USER` y
> `enroll_data_array: []` — es decir, **el dispositivo mismo dijo que sus
> datos estaban borrados**, no fue un problema de caché del servidor. Pasados
> esos minutos, sin mandar ningún comando adicional, el dispositivo se
> auto-corrigió y volvió a reportar `MANAGER` con la huella intacta.
>
> **No hay garantía de que esa reconciliación automática ocurra siempre ni en
> cuánto tiempo.** Para **editar** un usuario existente:
> - Cambiar el nombre → [`SET_USER_NAME`](#set_user_name) (verificado seguro, sin efectos secundarios)
> - Cambiar el privilegio → [`SET_USER_PRIVILEGE`](#set_user_privilege) (verificado seguro, sin efectos secundarios — aunque solo `MANAGER` se confirmó aplicando correctamente)
>
> ## ✅ Actualización 2026-09-26: el alta de un usuario nuevo SIN huella SÍ funciona
>
> Se verificó en los dos equipos (`2023081133` y `2023081158`, firmware
> `WS535BW1_BSCS_v1.5.31`): `SET_USER_INFO {user_id, user_name, user_privilege:"USER"}`
> con IDs nunca usados (`30000001`, `30000002`, `111`) creó el usuario. Lo confirmaron
> `GET_USER_INFO`, el aumento de `total_user_count` y la pantalla del equipo. El
> nombre se trunca a 8 caracteres. El usuario **no aparece** en `GET_USER_ID_LIST`
> hasta que tiene una huella. La advertencia de abajo (fallos del 2026-08-18) queda
> como historia. Detalle en `docs/10-reestructura-dominio-sync.md` §7.3 (T4).
>
> ## ⚠️ (Histórico, 2026-08-18) Tampoco confirmado que sirva para dar de alta usuarios nuevos
>
> Una versión anterior de esta nota recomendaba `SET_USER_INFO` para crear
> usuarios nuevos sin biométricos — esa recomendación **nunca se verificó
> contra hardware real**, era una inferencia ("si es destructivo sobre
> existentes, debe ser para crear"). Al verificarla (dispositivo
> `2023081133`, 2026-08-18): **tres intentos de crear un usuario nuevo con
> IDs nunca antes usados (`10`, `11`, y con pausas reales de 20s entre pasos
> para descartar ráfaga) devolvieron `cmd_return_code: "OK"` los tres, pero
> un `GET_USER_ID_LIST` posterior confirmó que el usuario nunca se creó** —
> ni una sola vez. El `OK` no es fiable para saber si esto funcionó, igual
> que con `DELETE_USER`.
>
> No está confirmado si esto es una limitación general del firmware o
> específica de ese dispositivo — falta probar contra `2023081158`. Hasta
> entonces, no asumas que puedes dar de alta usuarios completamente nuevos
> por software; puede que este firmware solo permita crear el registro de un
> usuario mediante el enrolamiento físico en el equipo (huella o teclado),
> y que `SET_USER_INFO`/`SET_USER_NAME`/`SET_USER_PRIVILEGE` solo sirvan para
> ajustar campos de un usuario que ya existe por ese camino.

**Descripción:** Crea o actualiza un usuario completo con todos sus datos

**Parámetros JSON:**
```json
{
  "user_id": "U050",
  "user_name": "Laura Martínez",
  "user_privilege": "OPERATOR",
  "user_photo": "BIN_1",
  "enroll_data_array": [
    {"backup_number": 0},
    {"backup_number": 1},
    {"backup_number": 10}
  ]
}
```

**Campos requeridos:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_id` | string | ID único del usuario |
| `user_name` | string | Nombre completo |
| `user_privilege` | string | MANAGER, REGISTER, OPERATOR, USER |

**Campos opcionales:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_photo` | BIN_1 | Foto binaria (JPG/PNG) |
| `enroll_data_array` | array | Array de datos biométricos |

**Ejemplo en panel admin (sin foto/biométricos):**
```
Device: SIM001
Command: SET_USER_INFO
Parameters: {
  "user_id": "U100",
  "user_name": "Nuevo Usuario",
  "user_privilege": "USER"
}
```

**Ejemplo en panel admin (completo):**
```
Device: SIM001
Command: SET_USER_INFO
Parameters: {
  "user_id": "U101",
  "user_name": "Usuario Completo",
  "user_privilege": "OPERATOR",
  "enroll_data_array": [
    {"backup_number": 0},
    {"backup_number": 1}
  ]
}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**Notas:**
- Pensado para dar de alta usuarios nuevos, no para editar uno existente —
  ver advertencia arriba
- **"lo actualiza excepto datos biométricos" es la intención original de
  este comando, pero NO es lo que se observó**: en un usuario con huellas ya
  registradas, sí las afecta (al menos transitoriamente, vía el reindexado)
- Los datos biométricos deben enviarse por separado con SET_ENROLL_DATA
- Puede requerir fragmentación si hay mucha data

---

## Gestión de datos biométricos

### GET_ENROLL_DATA
**Descripción:** Obtiene datos biométricos de un usuario (fingerprint, contraseña, etc)

**Parámetros JSON:**
```json
{
  "user_id": "U001",
  "backup_number": 0
}
```

**Campos requeridos:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_id` | string | ID del usuario |
| `backup_number` | number | Tipo de dato (0-12) |

**Backup numbers:**
| Número | Tipo | Descripción | Ejemplo |
|--------|------|------------|---------|
| 0-9 | Fingerprint | 10 slots, orden de registro (no identidad de dedo — ver arriba) | slot 0 = primera huella registrada |
| 10 | Password | Contraseña | "password123" |
| 11 | ID Card | Tarjeta ID | Número de tarjeta |
| 12 | Face | Rostro | Datos faciales |

**Ejemplo en panel admin (obtener fingerprint del dedo 0):**
```
Device: SIM001
Command: GET_ENROLL_DATA
Parameters: {"user_id":"U025","backup_number":0}
```

**Ejemplo (obtener contraseña):**
```
Device: SIM001
Command: GET_ENROLL_DATA
Parameters: {"user_id":"U025","backup_number":10}
```

**Respuesta cruda del dispositivo:**
```json
{
  "enroll_data": "BIN_1",
  "status": "ok"
}
```

Mismo caso que `GET_USER_INFO`: `"BIN_1"` es un placeholder. El servidor agrega
`enroll_data_size` (siempre) y `enroll_data_text` (solo si son bytes
imprimibles — típico de password/ID card):

```json
{
  "enroll_data": "BIN_1",
  "enroll_data_size": 612,
  "status": "ok"
}
```

**Notas:**
- Retorna datos binarios del biométrico — decodificable solo en tamaño (y
  texto, cuando aplica); un fingerprint o rostro no tiene forma legible
- Si el dato no existe, retorna error
- Útil para verificar qué datos están registrados
- Puede ser >25KB para datos de rostro (se fragmenta)

---

### SET_ENROLL_DATA
**Descripción:** Registra datos biométricos para un usuario

**Parámetros JSON:**
```json
{
  "user_id": "U001",
  "backup_number": 0,
  "enroll_data": "BIN_1"
}
```

**Campos requeridos:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_id` | string | ID del usuario |
| `backup_number` | number | Tipo de dato (0-12) |
| `enroll_data` | BIN_1 | Datos binarios |

**Backup numbers y tipos de datos:**
| Número | Tipo | Tamaño típico | Descripción |
|--------|------|--------------|------------|
| 0-9 | Fingerprint | 500-2000 bytes | Template del dedo |
| 10 | Password | 100-500 bytes | Hash de contraseña |
| 11 | ID Card | 100 bytes | Número/datos de tarjeta |
| 12 | Face | 5000-10000 bytes | Template facial |

**Ejemplo en panel admin:**
```
Device: SIM001
Command: SET_ENROLL_DATA
Parameters: {
  "user_id": "U050",
  "backup_number": 0
}
(+ datos binarios del fingerprint capturados)
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**Notas:**
- Los datos binarios deben ser capturados del dispositivo biométrico real
- No es posible capturar desde el panel admin (requeriría hardware)
- Generalmente usado por scripts de migración o sincronización
- Los datos se almacenan en enroll_data tabla

---

## Faciales: "Error" intermitente y `Content-Length: -1` (2026-10-12)

Verificado contra dos `WS545CW_FP3FC5_BSCS_V2.0.33` (`2401058627`, `2401058636`):

- **Formato del error.** Cuando un comando falla, el facial contesta
  `send_cmd_result` con `cmd_return_code:Error`, **`Content-Length: -1`**,
  `blk_len: -1` y sin cuerpo. El parser HTTP de Node lo rechaza antes de llegar a
  la app ("Invalid character in Content-Length"), así que esos errores se perdían
  y la operación quedaba "sin respuesta" hasta vencer. `lib/deviceHttp.ts` los
  rescata en `clientError` (corrige a 0 y los reenvía por loopback); el tráfico
  normal no pasa por ahí.
- **`GET_USER_INFO` falla al azar.** La misma lectura de un usuario existente
  sale bien entre 1 de cada 8 y 1 de cada 3 veces; el resto, `Error`. Error y OK
  tardan lo mismo (~300 ms), no depende del espaciado entre intentos ni del
  servidor (se comparó con el `server.ts` original). Cuando sale, trae la forma
  limpia de 612 B por huella (como los de huella), el rostro en
  `backup_number` 12 (5704 B) y `user_photo`.
- **`SET_ENROLL_DATA` igual**: salió al 5.º intento; los 4 `Error` previos no
  escribieron nada (`fp_count` de `GET_DEVICE_STATUS` no se movió) y el bueno
  sumó 1. Por eso la sincronización nunca llegaba a pasar la huella a otro facial:
  escribía una sola vez.
- **Arreglo:** `protocol-handlers` reencola `GET_USER_INFO` y `SET_ENROLL_DATA`
  que vuelvan con `Error` literal, como comando nuevo, hasta `FACIAL_ERROR_RETRIES`
  (default 10) antes de que la operación vea el fallo (`commands.attempt`).
  `SET_USER_INFO` **no** se reintenta: no está verificado que un `Error` no haya
  escrito, y repetirlo sobre un usuario ya creado reindexa (destructivo).
- `GET_USER_ID_LIST` y `GET_DEVICE_STATUS` responden siempre.

---

## Migración de huellas entre dispositivos — RESUELTO (2026-09-07)

**Verificado contra dos equipos reales** (`2023081133` "Entrada Lateral" y
`2023081158` "Farmacia Farmalido", ambos firmware `WS535BW1_BSCS_v1.5.31`),
con confirmación física: el dedo del empleado fue reconocido por el equipo
destino contra un template que **nunca se enroló físicamente ahí**, generando
marcaciones reales (`realtime_glog`, `user_id=4`, `verify_mode=1`).

### La receta que funciona

**Lo decisivo es de dónde se LEE el template, no con qué comando se escribe.**
La lectura tiene que ser `GET_USER_INFO` (blob de **612 bytes**, limpio). Con esa
forma, **ambos** comandos de escritura funcionan — los dos verificados
físicamente:

```
GET_USER_INFO (equipo origen)  →  blob de 612 bytes
   patchar user_id embebido (offset 608, uint32 LE) al ID del destino
   │
   ├─ SET_ENROLL_DATA (destino)  → AGREGA una huella a un usuario existente.
   │    Params: {user_id, backup_number, enroll_data:"BIN_1"} + el binario.
   │    No toca nombre, privilegio ni las demás huellas del usuario.
   │    ✅ Verificado 2026-09-07: pulgar escrito en el slot 1 de un usuario que
   │       ya existía → reconocido físicamente (marcación real, verify_mode=1).
   │
   └─ SET_USER_INFO (destino)    → CREA/REEMPLAZA el usuario completo.
        Params: {user_id, user_name, user_privilege, enroll_data_array:[...]}
        + el binario. Sobre un usuario que YA existe dispara el reindexado
        destructivo (ver advertencia de SET_USER_INFO) — usar solo para altas.
        ✅ Verificado 2026-09-07: usuario nuevo creado con la huella de otro
           equipo → reconocido físicamente.
```

**Implicación práctica:** para el caso real de ALCO (empleado que cambia de
sede y ya está dado de alta en el equipo destino), usar `SET_ENROLL_DATA`. Es
quirúrgico y evita por completo el reindexado.

### Cambiar el ID de un usuario en el mismo equipo (2026-11-16)

Equipo → Usuarios → "Cambiar ID", solo administradores (`lib/operations/changeUserId.ts`). Sirve
para quien quedó en el equipo con un ID que no es su cédula, y lo pasa a la cédula de un empleado.
No hay un comando que cambie un ID, y `SET_USER_INFO` sobre un usuario existente reindexa. Por eso
se combinan las piezas ya verificadas:

1. `GET_DEVICE_STATUS`, `GET_USER_INFO` del ID viejo (forma de 612 B) y `GET_USER_ID_LIST`. La
   copia de las huellas queda en el plan de la operación. **Se detiene sin tocar nada** en estos
   casos:
   - no puede leer al usuario;
   - el usuario tiene rostro, contraseña o tarjeta (backup 10–12, sin receta verificada);
   - la lectura trae menos huellas de las que el servidor conocía;
   - el ID nuevo ya está en el equipo.

   Tampoco se ofrece en faciales, ni para personas fuera del alcance del equipo, porque la
   sincronización las quitaría enseguida.
2. **Primero `DELETE_USER` del viejo,** verificado por totales. Hay dos razones: si un firmware
   rechazara un dedo ya registrado, así no hay con qué chocar, y mientras el viejo exista el equipo
   sigue marcando con él (T8b).
3. `SET_USER_INFO` del nuevo, sin huellas, y `SET_ENROLL_DATA` de cada huella con el offset 608
   cambiado. Se verifica con los totales y se hacen hasta 3 vueltas.
4. Si el equipo no crea el nuevo, **restaura el viejo** desde la copia. Si se corta después de
   borrar, la operación se puede **reanudar** desde el panel.
5. Las marcaciones del ID viejo pasan a la persona con `attendance_logs.employee_id`, sin
   reescribir el ID. La equivalencia queda en `device_user_alias`, así lo que llegue después con
   ese ID también es suyo, y se recalcula su asistencia en ese período.

**Sin verificar en hardware:** la cadena completa contra un equipo real. Cada paso suelto sí está
verificado (2026-09-07 y 2026-09-26).

### La receta que NO funciona (y por qué)

Leer con `GET_ENROLL_DATA` (blob de **524 bytes**) y copiarlo tal cual. Se probó
tres veces contra hardware y **el dedo nunca fue reconocido**, pese a que la
relectura mostraba solo 1 byte de diferencia.

**Causa:** el blob de 524 bytes está contaminado. Coincide con la forma limpia
solo en los primeros **60 bytes**; a partir de ahí trae **memoria sin
inicializar del equipo origen** — valores tipo puntero (`6c270700`, `c8070f00`,
`f0210700`) donde la forma de 612 bytes tiene ceros. Copiar eso es meterle a un
equipo las direcciones de memoria del otro.

> ⚠️ **Métricas que NO sirven para diagnosticar esto.** Al leer un template con
> `GET_ENROLL_DATA`, la respuesta *siempre* muestra el rango 283..486 en ceros y
> el JSON del propio comando embebido (`{"enroll_data":"BIN_1"}`) — **incluso
> para un template sano que matchea físicamente**. Son artefactos del camino de
> lectura, no señales de un registro roto. Verificado comparando un template
> confirmado funcionando contra uno sin validar: ambos daban idéntico resultado
> en esas métricas.

> ⚠️ **Tampoco sirve comparar byte a byte contra el origen.** El template que
> quedó funcionando coincidía con su origen en solo **28/60** bytes de cabecera,
> mientras que uno recién escrito y sin usar coincidía **60/60**. La hipótesis
> (no confirmada) es que el equipo **refina el template con cada match exitoso**
> (actualización adaptativa, común en lectores biométricos), así que divergir del
> origen es señal de uso, no de corrupción. **La única verificación válida es la
> física: que el dedo sea reconocido.**

### Estructura del blob de 612 bytes (parcialmente decodificada)

| Offset | Contenido | Notas |
|---|---|---|
| 0..59 | cabecera + inicio del template | idéntico en ambas formas (524 y 612) |
| 60..~490 | datos biométricos | donde la forma de 524 mete basura de memoria |
| ~492..521 | campos internos del firmware | **el equipo destino los reescribe solo** — vienen como `aaaaaaaa`/`bbbbbbbb` (centinelas) del origen y el destino los reemplaza por los suyos (`f07a3b00`, `68120700`, `40090f00`, `50ae0300`, iguales entre equipos por ser mismo firmware) |
| 548 | índice de slot interno | device-specific, lo asigna el destino (se observó 0, 2, 7) |
| 556..591 | 36 bytes `0xff` | relleno constante |
| 592..596 | flags | uno de ellos varía (`01`/`00`), significado no confirmado |
| 597..607 | **nombre del usuario en ASCII**, null-padded | verificado: `"JesusPar"`, `"Eibar"`, `"j"` |
| 608..611 | **user_id, uint32 LE** | verificado: 1, 3, 4 |

**Insight central:** no hay que "sustituir a mano" los campos del equipo. El
comando correcto hace que el **destino los regenere él mismo**. El único campo
que sí conviene patchar antes de enviar es el `user_id` embebido (offset 608),
para que coincida con el ID destino.

### Duplicados y conflictos de dedo (verificado 2026-09-26, equipos A y B)

- **Desde el teclado**, enrolar un dedo que ya existe en el equipo en **cualquier**
  usuario da `DUPLICATED`: la revisión es contra todo el equipo, no por usuario.
- **`SET_ENROLL_DATA` NO revisa duplicados**: acepta con `OK` un dedo que ya está en
  otro user_id del mismo equipo, y `fp_count` sube.
- Con el mismo dedo en dos user_id, **el marcaje siempre se asigna al registro
  original o más antiguo, sin importar cuál ID es más bajo**: 45/45 al original en A
  (5 frente a 30000002) y 13/13 en B (999 frente a 111; la copia tenía el ID más
  bajo y perdió). La copia no está rota, solo tapada: al borrar el original, la copia
  empieza a marcar de inmediato. Da una receta de migración para IDs viejos (empujar
  la copia con la cédula → borrar el ID viejo); ver `docs/10` §4.5.
- Máximo 10 huellas por usuario (slots 0–9). Desde el teclado, la número 11 da error.
- **Capacidad del equipo: 1.000 huellas en total** (`WS535BW1_BSCS_v1.5.31`, visto en producción
  el 2026-12-02 en los seis equipos de Farmalydo, todos con `fp_count` 1000). **Lleno, `SET_ENROLL_DATA`
  responde `OK` y no guarda.** Como la copia nunca se confirmaba, la sincronización la reintentaba en
  cada corrida: ~9.000 escrituras diarias por equipo, y el registro de tráfico llenó el disco del
  servidor. Desde entonces (`lib/fingerprintQuota.ts`):
  - hasta 2 huellas por persona y equipo, con 10 % de reserva;
  - nada se copia a un equipo lleno;
  - una copia que falló espera 24 h (`fingerprint_copy_failure`);
  - el panel avisa cuando un equipo llega al 90 %;
  - capacidad configurable con `DEVICE_FP_CAPACITY`.
- **Recortar huellas** (Equipo → Usuarios, solo administradores): no hay comando para borrar una sola
  huella, así que, por usuario, se lee, se borra y se recrea con el mismo ID y 2 huellas. Prefiere las
  enroladas en ese equipo. Es la misma cadena de "Cambiar ID", en `lib/operations/changeUserId.ts`
  modo `trim`. Salta a los administradores del equipo y a quien tenga contraseña, tarjeta o rostro.
  Va de a un usuario en cadena. **Sin verificar contra un equipo real.**
- **`SET_ENROLL_DATA` sobre un slot OCUPADO responde `OK` y no hace nada** (verificado
  2 veces en `2023081158`: `fp_count` igual, bytes del slot sin cambios, el dedo viejo
  sigue marcando). En un slot **libre** sí agrega (+1 `fp_count`, el dedo copiado de
  otro equipo marca). No hay forma de reemplazar una sola huella: solo borrar el
  usuario completo y recrearlo. Siempre hay que verificar releyendo.
- El equipo **encadena comandos**: después de `send_cmd_result` pide el siguiente de
  inmediato (~370 ms por comando). Solo el primero espera al poll de ~11 s.
- `realtime_enroll_data` llega en el momento de un enrolamiento por teclado, con la
  ficha completa y todas las plantillas del usuario (N × (4 + 612 B)).

### Lo que queda sin confirmar

- El significado de los flags en 592..596.
- Si el `user_id` embebido *debe* patcharse o el destino lo corrige solo
  (se patchó en ambas pruebas exitosas; no se probó sin patchar).
- Si un `backup_number` de destino distinto al de origen es válido (en las
  pruebas se escribió el pulgar del slot 0 del origen en el slot 1 del destino
  y **funcionó**, lo que sugiere que el número de slot es solo una etiqueta y el
  matching es 1:N contra todos los templates — pero no se probó de forma
  sistemática).
- Si la actualización adaptativa del template (hipótesis de la advertencia de
  arriba) es real; solo se observó la divergencia, no se aisló la causa.

---

## Gestión de logs

### GET_LOG_DATA
**Descripción:** Obtiene registros de asistencia (marcaciones) del dispositivo

**Parámetros JSON:**
```json
{
  "begin_time": "20260701000000",
  "end_time": "20260731235959"
}
```

**Campos opcionales:**
| Campo | Tipo | Formato | Descripción |
|-------|------|---------|------------|
| `begin_time` | string | YYYYMMDDhhmmss | Fecha/hora inicio (vacío = desde siempre) |
| `end_time` | string | YYYYMMDDhhmmss | Fecha/hora fin (vacío = hasta ahora) |

**Ejemplo en panel admin (todos los logs):**
```
Device: SIM001
Command: GET_LOG_DATA
Parameters: {}
```

**Ejemplo (rango específico):**
```
Device: SIM001
Command: GET_LOG_DATA
Parameters: {
  "begin_time": "20260720000000",
  "end_time": "20260729235959"
}
```

**Respuesta cruda del dispositivo:**
```json
{
  "log_count": "64",
  "one_log_size": "12",
  "log_array": "BIN_1"
}
```

Nota: `log_count` y `one_log_size` llegan como **strings**, no como números —
a diferencia de `user_id_count`/`one_user_id_size` de `GET_USER_ID_LIST`, que sí
llegan numéricos. Es una inconsistencia real del firmware, no un error de esta
documentación.

Igual que en `GET_USER_ID_LIST`, `"BIN_1"` es un placeholder. El servidor
decodifica el binario automáticamente y agrega `logs`, un array con cada
marcación ya legible:

```json
{
  "log_count": "64",
  "one_log_size": "12",
  "log_array": "BIN_1",
  "log_array_size": 768,
  "logs": [
    {"user_id": "1", "verify_mode": "1", "io_mode": 0, "io_time": "20000101071429"},
    {"user_id": "1", "verify_mode": "1", "io_mode": 0, "io_time": "20000101071430"}
  ]
}
```

Así se ve directamente en `/admin/commands` al expandir el comando.

**Campos de respuesta:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `log_count` | string | Total de logs (numérico como texto) |
| `one_log_size` | string | Bytes por registro en el binario — **12**, no 64 |
| `log_array` | string | Placeholder `"BIN_1"`, referencia al binario adjunto |
| `log_array_size` | number | **Agregado por el servidor.** Tamaño real en bytes |
| `logs` | array | **Agregado por el servidor.** Cada marcación ya decodificada: `user_id`, `verify_mode`, `io_mode`, `io_time` |

**Cómo se decodifica (`decodeLogData` en [lib/protocol.ts](../lib/protocol.ts)):**
Cada registro ocupa **12 bytes** (no 64 — ese número era una suposición previa
sin verificar). Estructura confirmada byte a byte contra 64 registros reales
del dispositivo `2023081133`, cruzando contra los mismos logs ya capturados
por `realtime_glog`:

```
bytes 0-3   user_id, uint32 little-endian
byte  4     reservado (siempre 1 en las capturas)
byte  5     io_mode
byte  6     verify_mode
byte  7     segundos (0-59, byte crudo)
bytes 8-11  fecha/hora empaquetada en bits (uint32 LE):
              bits 0-1   reservado (siempre 01)
              bits 2-7   año - 1964
              bits 8-11  reservado (siempre 0001)
              bits 12-15 mes
              bits 16-20 día
              bits 21-25 hora (repartida en dos tramos de bits)
              bits 26-31 minuto
```

Los 64 registros decodificados coincidieron exactamente (usuario, modo,
fecha/hora completa hasta el segundo) contra los logs ya conocidos por
`realtime_glog`. Los bits marcados "reservado" nunca variaron en la muestra
(4 años distintos probados: 2000, 2015, 2025, 2026), pero con un solo
dispositivo de referencia podrían tener un significado que esta muestra no
llegó a activar — no se les asume un valor por decoración.

**Lectura en lotes (`lib/operations/syncLogs.ts`):** el servidor guarda una
respuesta entera o nada, así que una lectura grande que se corta no deja nada.
Por eso la operación `SYNC_LOGS` tiene tres modos:

| Modo | Quién lo usa | Qué pide |
|------|--------------|----------|
| `year` | Primera sincronización de un equipo, botón del panel | Último año en 4 trimestres, del más reciente al más viejo. Lo más viejo no se guarda |
| `since` | Pull diario | Desde `last_sync_at` menos 1 día |
| `full` | "Traer todo el historial" (solo administradores) | Toda la memoria, sin rango |

- Un lote que falla o llega incompleto (`log_count` mayor que lo recibido) se
  divide por meses y se sigue con los demás. Lo que aun así falte queda en la
  nota final de la operación.
- Si el equipo se desconecta, el plan conserva el lote pendiente y la importación
  se retoma al volver.
- Si una respuesta trae marcaciones anteriores al inicio del rango, el equipo
  ignora `begin_time`: esa respuesta ya es toda su memoria y no se le pide más. A
  los faciales con `dev_id` placeholder ni se les divide (`04` → "dev_id
  placeholder").
- **Verificado en producción (2026-11-02, `WS535BW1_BSCS_v1.5.31`):** respeta
  `begin_time`/`end_time`, tanto `YYYYMMDD` como `YYYYMMDDhhmmss`. Un rango sin
  marcaciones **no contesta**: ningún equipo real ha respondido nunca `log_count`
  0. Por eso ese lote vence a los 90 s, se anota como "no contestó" y se sigue; no
  se divide, porque tampoco es un fallo.
- **`total_log_count` no es lo que se puede leer (verificado 2026-11-02):** hay
  equipos cuya lectura se detiene mucho antes del total, y lo posterior tampoco
  sale con rango. `2022085399`: reporta 18 880, entrega 3 754 y termina en
  13/04/2024. `2022085390`: reporta 35 427, entrega 341 y termina en 25/01/2024.
  `2023054246`: reporta 17 498, entrega 13 333 y termina en 24/04/2026. Ese
  `log_count` no delata el corte: coincide con los bytes enviados. Causa
  desconocida. Las marcaciones nuevas sí llegan por `realtime_glog`.
- "Liberar memoria" no usa esto: lee siempre toda la memoria, porque después la borra.
- Las marcaciones de hace más de 35 días no entran solas en los días de asistencia
  (`ATTENDANCE_COMPUTE_DAYS`): hay que usar "Recalcular asistencia" con ese período.

**Notas:**
- Puede retornar MUCHA data (>100MB para un año completo)
- Se **fragmenta automáticamente** en bloques de 8KB
- El servidor ensambla automáticamente los bloques
- Muy útil para sincronización con servidores centrales
- Mejor hacerlo en horario de poco uso

---

### CLEAR_LOG_DATA
**Descripción:** Elimina TODOS los logs de asistencia del dispositivo

**Parámetros JSON:** (vacío)
```json
{}
```

**Ejemplo en panel admin:**
```
Device: SIM001
Command: CLEAR_LOG_DATA
Parameters: {}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**⚠️ Advertencia CRÍTICA:**
- **Esta acción es irreversible**
- Borra TODOS los logs de asistencia del dispositivo
- Se recomienda FUERTEMENTE hacer backup con GET_LOG_DATA primero
- Es normal hacerlo después de sincronizar logs con servidor central
- Libera espacio en memoria del dispositivo

**Recomendación:** Siempre hacer esto:
1. GET_LOG_DATA (backup a servidor)
2. Verificar que los logs llegaron correctamente
3. Recién entonces CLEAR_LOG_DATA

**En el panel (2026-10-30): "Liberar memoria de marcaciones"** (ficha del equipo, solo
administradores; operación `CLEAR_LOGS`, `lib/operations/clearLogs.ts`) hace exactamente esa receta
y no deja saltarla: `GET_DEVICE_STATUS` (conteos de usuarios/huellas/rostros/marcaciones) →
`GET_LOG_DATA` → verifica que **cada** marcación leída está en `attendance_logs` y que se leyeron al
menos tantas como dijo el estado (si no, se detiene **sin borrar**) → `GET_DEVICE_STATUS` justo antes
(si entraron marcaciones nuevas, vuelve a traerlas, hasta 3 veces) → `CLEAR_LOG_DATA` →
`GET_DEVICE_STATUS` y compara: usuarios, huellas y rostros **iguales** que al principio (si no, error
"¡Atención!"), marcaciones en 0. Con 0 marcaciones no pide `GET_LOG_DATA` (un facial no lo responde
vacío). El servidor **nunca** borra `attendance_logs`. Pendiente: verificar en hardware que
`CLEAR_LOG_DATA` no toca usuarios ni huellas (la comprobación del final lo detectaría).

---

## Gestión de datos biométricos completa

### CLEAR_ENROLL_DATA
**Descripción:** Elimina TODOS los datos biométricos del dispositivo

**Parámetros JSON:** (vacío)
```json
{}
```

**Ejemplo en panel admin:**
```
Device: SIM001
Command: CLEAR_ENROLL_DATA
Parameters: {}
```

**Respuesta esperada:**
```json
{"status": "ok"}
```

**⚠️ Advertencia CRÍTICA:**
- **Esta acción es irreversible**
- Borra TODOS los fingerprints, contraseñas, rostros, tarjetas ID
- **Los usuarios siguen existiendo pero sin datos biométricos**
- No se pueden hacer marcaciones sin re-registrar biométricos
- Útil después de migración masiva a nuevo sistema

**Casos de uso:**
- Actualización masiva de firmware
- Migración de datos a servidor central
- Limpieza de datos corruptos
- Reset completo del dispositivo

---

### GET_USER_ID_LIST
**Descripción:** Obtiene un listado de usuarios registrados — **no todos, ver advertencia**

> ## ⚠️ No enumera todos los usuarios — verificado contra hardware real
>
> **Dispositivo `2023081133`, 2026-08-18:** `GET_DEVICE_STATUS` reportó
> `total_user_count: 6` (`user_count: 3` + `manager_count: 3`), pero este
> comando, consultado en el mismo momento, devolvió solo 3 IDs — exactamente
> los 3 con privilegio `MANAGER` (que también son, en esta muestra, los 3
> únicos con huella enrolada). Se confirmó con `GET_USER_INFO` directo que
> los 3 usuarios faltantes (privilegio `USER`, sin huella) sí existen de
> verdad en el equipo — simplemente no aparecen en esta lista.
>
> No se pudo determinar si el filtro es por privilegio, por tener biometría
> enrolada, o ambos a la vez (los 3 casos coincidían en esta muestra). Lo
> que sí queda confirmado: **este comando no sirve como fuente de verdad de
> "qué usuarios existen".** No lo uses para decidir si un `user_id` está
> libre (usa `GET_USER_INFO` sobre ese ID puntual) ni para podar una caché
> local de usuarios que ya no están (una versión anterior del panel lo hacía
> y borraba cuentas reales que seguían existiendo en el equipo).
>
> **Sin nadie con huella responde `ERROR_NO_USER`, no una lista vacía**
> (equipo `2023054254`, 2026-09-27: `GET_DEVICE_STATUS` con `total_user_count: 0`
> y `fp_count: 0`, 15 listados seguidos con `ERROR_NO_USER`). El reconciliador lo
> toma como lista vacía **solo si** el `GET_DEVICE_STATUS` de la misma corrida dijo
> `fp_count: 0`; `SYNC_USERS` y la verificación de la sonda (`probeListVerdict`)
> también lo toman como vacía.

**Parámetros JSON:** (vacío)
```json
{}
```

**Ejemplo en panel admin:**
```
Device: SIM001
Command: GET_USER_ID_LIST
Parameters: {}
```

**Respuesta cruda del dispositivo:**
```json
{
  "user_id_count": 3,
  "one_user_id_size": 8,
  "user_id_array": "BIN_1"
}
```

`user_id_array: "BIN_1"` es solo un placeholder — apunta al bloque binario
adjunto, no son los IDs en sí. El servidor lo decodifica automáticamente antes
de guardarlo, y agrega el campo `user_ids` con la lista legible:

```json
{
  "user_id_count": 3,
  "one_user_id_size": 8,
  "user_id_array": "BIN_1",
  "user_ids": ["1", "2", "3"]
}
```

Así se ve directamente en `/admin/commands` al expandir el comando — no hace
falta decodificar nada a mano.

**Campos de respuesta:**
| Campo | Tipo | Descripción |
|-------|------|------------|
| `user_id_count` | number | Total de usuarios |
| `one_user_id_size` | number | Bytes por registro de usuario en el binario |
| `user_id_array` | string | Placeholder `"BIN_1"`, referencia al binario adjunto |
| `user_ids` | string[] | **Agregado por el servidor.** Lista de IDs ya decodificados |

**Cómo se decodifica (`decodeUserIdList` en [lib/protocol.ts](../lib/protocol.ts)):**
Cada usuario ocupa `one_user_id_size` bytes en el binario; el ID son los
primeros 4 bytes como `uint32` little-endian. Verificado contra el firmware
`WS535BW1_BSCS_v1.5.31` cruzando con los `user_id` en texto plano ("1", "2")
que el mismo equipo manda en `realtime_glog`:

```
01 00 00 00 01 01 08 00   → usuario 1
02 00 00 00 02 01 08 00   → usuario 2
03 00 00 00 01 01 08 00   → usuario 3
```

Los 4 bytes restantes de cada registro varían de forma que no coincide con
privilegio ni con los conteos de `GET_DEVICE_STATUS` — su significado no está
confirmado, así que solo se decodifica el ID.

**Notas:**
- Puede ser >25KB (se fragmenta automáticamente)
- Útil para sincronización de usuarios con servidor central
- No incluye nombre ni privilegio — usar `GET_USER_INFO` por cada ID
- Para obtener datos usar GET_USER_INFO por cada usuario

---

## Resumen de uso en panel admin

### Template: Cómo usar cada comando

Todos los comandos se usan igual en el panel admin:

1. Accede a `http://localhost:3000/admin/commands`
2. Selecciona **Device:** (el dispositivo)
3. Selecciona **Command:** (de la lista)
4. Escribe **Parameters:** (JSON)
5. Haz clic en **"Queue Command"**
6. Ve a `/admin/commands` para ver el estado (WAIT → RUN → RESULT)

### Tabla rápida de referencia

| Comando | Tipo | Parámetros mínimos | Ejemplo |
|---------|------|-------------------|---------|
| GET_DEVICE_STATUS | Info | `{}` | `{}` |
| SET_FK_NAME | Config | fk_name | `{"fk_name":"Puerta 1"}` |
| SET_TIME | Config | time | `{"time":"20260729143000"}` |
| SET_USER_NAME | Usuario | user_id, user_name | `{"user_id":"U1","user_name":"Juan"}` |
| SET_USER_PRIVILEGE | Usuario | user_id, user_privilege | `{"user_id":"U1","user_privilege":"MANAGER"}` |
| DELETE_USER | Usuario | user_id | `{"user_id":"U999"}` |
| GET_USER_INFO | Usuario | user_id | `{"user_id":"U1"}` |
| SET_USER_INFO | Usuario | user_id, user_name, user_privilege | `{"user_id":"U2","user_name":"María","user_privilege":"USER"}` |
| GET_ENROLL_DATA | Biometría | user_id, backup_number | `{"user_id":"U1","backup_number":0}` |
| SET_ENROLL_DATA | Biometría | user_id, backup_number, enroll_data | `{"user_id":"U1","backup_number":0}` |
| GET_LOG_DATA | Logs | (vacío o rango) | `{}` o `{"begin_time":"20260701","end_time":"20260731"}` |
| CLEAR_LOG_DATA | Logs | `{}` | `{}` |
| GET_USER_ID_LIST | Listado | `{}` | `{}` |
| CLEAR_ENROLL_DATA | Biometría | `{}` | `{}` |

---

## Ejemplos prácticos completos

### Caso 1: Crear un nuevo usuario desde cero

```
Step 1: Crear usuario básico
  Device: SIM001
  Command: SET_USER_INFO
  Parameters: {
    "user_id": "U_NUEVO_001",
    "user_name": "Pedro González",
    "user_privilege": "USER"
  }
  → Estado: WAIT → RUN → RESULT ✓

Step 2: Asignar datos biométricos
  (Esto requiere captura real del dispositivo)
  Device: SIM001
  Command: SET_ENROLL_DATA
  Parameters: {
    "user_id": "U_NUEVO_001",
    "backup_number": 0
  }
  + datos binarios del fingerprint

Step 3: Verificar
  Device: SIM001
  Command: GET_USER_INFO
  Parameters: {"user_id": "U_NUEVO_001"}
  → Debería retornar usuario con enroll_data_array
```

### Caso 2: Sincronizar datos con servidor central

```
Step 1: Obtener todos los usuarios
  Device: SIM001
  Command: GET_USER_ID_LIST
  Parameters: {}
  → Retorna lista de IDs (fragmentado si >25KB)

Step 2: Para cada usuario, obtener detalles
  Device: SIM001
  Command: GET_USER_INFO
  Parameters: {"user_id": "U001"}
  
  Device: SIM001
  Command: GET_USER_INFO
  Parameters: {"user_id": "U002"}
  
  ... etc

Step 3: Obtener todos los logs
  Device: SIM001
  Command: GET_LOG_DATA
  Parameters: {}
  → Retorna fragmentado en bloques de 8KB

Step 4: Guardar en servidor central y limpiar
  Device: SIM001
  Command: CLEAR_LOG_DATA
  Parameters: {}
  ✓ Logs borrados del dispositivo
```

### Caso 3: Actualizar privilegios masivos

```
Cambiar múltiples usuarios de USER a OPERATOR:

  Device: SIM001
  Command: SET_USER_PRIVILEGE
  Parameters: {"user_id": "U050", "user_privilege": "OPERATOR"}

  Device: SIM001
  Command: SET_USER_PRIVILEGE
  Parameters: {"user_id": "U051", "user_privilege": "OPERATOR"}

  Device: SIM001
  Command: SET_USER_PRIVILEGE
  Parameters: {"user_id": "U052", "user_privilege": "OPERATOR"}
  
  ... (repetir para cada usuario)
```

---

## Notas importantes

### Formato de fechas
- Siempre usar: **YYYYMMDDhhmmss**
- Ejemplo: 2026-07-29 14:30:45 → `20260729143045`
- Validación: El servidor verifica que sea fecha válida

### Fragmentación automática
- Resultados >8192 bytes se fragmentan automáticamente
- El servidor ensambla bloques automáticamente
- En panel admin verás estado normal (RESULT) cuando esté completo

### Errores comunes
- ❌ `{"time":"20260729"}` → Falta formato completo (needs hhmmss)
- ❌ `{"user_id":"U1","user_name":""}` → Nombre vacío rechazado
- ❌ `{"user_privilege":"admin"}` → Debe ser MANAGER, REGISTER, OPERATOR o USER
- ✅ Usar siempre comillas dobles en JSON
- ✅ Validar JSON antes de enviar (uso de validador JSON online)

### Mejores prácticas
1. **Antes de DELETE_USER o CLEAR_LOG_DATA:** hacer backup con GET
2. **Sincronizar SET_TIME** al menos diariamente
3. **Limpiar logs regularmente** para evitar que se llene la memoria
4. **Usar MANAGER privilege** solo para administradores
5. **Validar respuestas** en `/admin/traffic` para debugging

---

## Soporte

Para más detalles técnicos, ver:
- [README.md](../README.md) — Arquitectura general
- [04-device-protocol-real.md](04-device-protocol-real.md) — Protocolo verificado contra hardware
- `/admin/traffic` — Inspector de tráfico HTTP
- `/admin/logs` — Logs de asistencia
- `scripts/e2e.ts` — Ejemplos de uso en código
