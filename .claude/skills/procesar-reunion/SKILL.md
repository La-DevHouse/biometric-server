---
name: procesar-reunion
description: "Procesa el audio (o la transcripción) de una reunión con Ezequiel / Grupo ALCO en el set estándar de MDs de docs/reuniones/reunion-N/: transcripción limpia segmentada, resumen legible, hallazgos contrastados con el código y las decisiones de docs/, implicaciones de modelo de datos y punch list con preguntas para Ezequiel. Transcribe el audio con Whisper local si hace falta. Usar cuando el usuario pase audios o una transcripción de una reunión, pida un resumen o un análisis de una reunión con el cliente, o invoque /procesar-reunion."
---

# /procesar-reunion

Convierte el audio de una reunión con **Ezequiel Alvarado (Grupo ALCO)** en un set de MDs trazables
sobre los que el equipo trabaja después: qué se habló, qué se decidió, qué choca con lo ya decidido o
construido, y qué hay que hacer, pantalla por pantalla. El ejemplo de referencia del contenido es la
Reunión 3 (`docs/09-reunion-3.md` y `docs/09-reunion-3-resumen.md`), anterior a esta skill.

## Uso

```
/procesar-reunion <audio(s) o carpeta>                     # pipeline completo
/procesar-reunion docs/reuniones/reunion-4                 # audios o .txt ya dejados en la carpeta
/procesar-reunion <carpeta> --solo-transcripcion           # solo Fase 1 (00-transcripcion-limpia.md)
/procesar-reunion <carpeta> --solo-resumen                 # Fases 1 y 2 (transcripción limpia + resumen)
/procesar-reunion <carpeta> --desde hallazgos              # asume 00 ya hecho y revisado
```

Sin carpeta: crear `docs/reuniones/reunion-N/` con el siguiente N libre (la Reunión 3 está en
`docs/09`, así que la primera carpeta es `reunion-4`) y mover ahí los audios indicados.

## Salida (todo dentro de `docs/reuniones/reunion-N/`)

| Archivo | Prefijo | Contenido |
| --- | --- | --- |
| `00-audio-N.<ext>` | — | Audio original. **No se versiona** (`.gitignore`): pesa y trae datos personales. |
| `00-transcripcion-N.txt` | — | Crudo de Whisper con timestamps. Fuente de verdad, nunca se edita. **No se versiona.** |
| `00-transcripcion-limpia.md` | `S01…` | Transcripción corregida, segmentada por tema, etiquetada por superficie. **Todo lo demás cita esta numeración.** Sin cédulas ni RIF (ver Privacidad). |
| `01-contexto.md` | — | Opcional. Notas tomadas en vivo por el equipo. No se genera: si existe, es checklist de cobertura. |
| `02-resumen.md` | — | **Resumen legible**: de qué se trató, temas, decisiones, lo que quedó pendiente. Para el equipo, y reenviable a Ezequiel. |
| `03-hallazgos.md` | `H-` | Un ítem por pedido o decisión, agrupado por área, contrastado con el sistema y con lo decidido. |
| `04-implicaciones-modelo-datos.md` | `M-` | Impacto en `prisma/schema.prisma` y en `docs/08`/`docs/10`. **Describe, no edita.** |
| `05-punch-list.md` | — | Índice accionable por vista, con prioridad, preguntas para Ezequiel, contradicciones y orden sugerido. Es la lista de trabajo. |

Plantilla exacta de cada archivo: `references/plantillas.md`. Leerla antes de escribir cualquiera.

**Alcance: solo procesar a MD.** La skill **nunca** modifica código, schema, migraciones ni los docs
de diseño (`docs/01`–`docs/18`). Los cambios salen después, a mano o en una sesión de trabajo normal,
tomando ids del `05`. Escrituras permitidas fuera de la carpeta de la reunión: `references/glosario-asr.md`
y una fila nueva en `docs/00-index.md` (sección Reuniones).

Todo subagente de este pipeline recibe en su prompt, textual: *"Solo escribes tu archivo .md en la
carpeta de la reunión. Puedes leer código para contrastar, pero no edites ningún archivo de código,
schema ni docs de diseño. Nunca escribas cédulas, RIF ni teléfonos dictados en la reunión."* Al terminar,
`git status` y confirmar que no hay cambios fuera de la carpeta, del glosario y del índice.

## Privacidad

En las reuniones Ezequiel dicta cédulas, RIF y teléfonos reales, y ya pidió que no queden en ningún
resumen (Reunión 3). Por eso:
- Audio y crudos (`00-audio-*`, `00-transcripcion-*.txt`) quedan solo en la máquina (`.gitignore`).
- En la transcripción limpia y en todo lo demás se reemplazan por `[cédula omitida]`, `[RIF omitido]`,
  `[teléfono omitido]`. Montos de sueldo de personas con nombre: `[monto omitido]`, salvo que sea un
  ejemplo genérico de cálculo.
- Nunca se mandan audio ni transcripción a servicios externos: la transcripción es local.

## Fase 0 — Inventario

1. **Fuentes.** Listar lo que hay en la carpeta (o lo que pasó el usuario):
   - **Audio** (`.m4a .mp3 .wav .ogg .opus .webm .mp4 .aac`): ordenarlo (nombre, fecha, o lo que diga
     el usuario), moverlo a `00-audio-N.<ext>` y, si no tiene su `00-transcripcion-N.txt`, transcribir:
     ```
     python .claude/skills/procesar-reunion/scripts/transcribir.py <audio...> --salida <carpeta>
     ```
     Corre en CPU, ~1× a 2× la duración del audio con el modelo `medium` (default). Lanzarlo en
     segundo plano y avisar al usuario cuánto audio es. `--modelo small` si apura más que la
     precisión. Requiere `pip install --user faster-whisper "av<17"` (con PyAV 19, faster-whisper
     1.2.1 falla al decodificar: `unexpected keyword argument 'metadata_errors'`). Ya instalado en la
     máquina de Eibar; el modelo `medium` quedó descargado en la caché de Hugging Face.
   - **Transcripción ya hecha** (`.txt`, `.vtt`, `.srt`): renombrar a `00-transcripcion-N.txt` sin
     tocar el contenido.
   - Si hay varios crudos: orden y **solapes** (timestamps); el tramo solapado se procesa una vez.
2. **Contexto del proyecto**, solo lo necesario: `CLAUDE.md` (reglas del repo), `docs/00-index.md`,
   la reunión anterior (`docs/reuniones/reunion-<N-1>/05-punch-list.md`, o `docs/09-reunion-3.md`
   §7–§9 para la 4), y los docs de las áreas que la reunión toque (p. ej. `docs/10` dominio y
   sincronización, `docs/16` asistencia, `docs/17` reportes, `docs/18` perfiles, `docs/11`
   export a Galepso). Esto da: qué está decidido, qué sigue abierto, y la **siguiente pregunta
   libre**. Numeración global de preguntas a Ezequiel: `Q1`–`Q14` usadas en la Reunión 3
   (`docs/09` §8), así que la primera nueva es **`Q15`**; después, la más alta de los `05` previos + 1.
3. **Contraste con el sistema.** El campo "Sistema hoy" de cada hallazgo cita código real
   (`ruta/archivo.ts:línea`) o el doc donde está la decisión (`docs/10 R4`). Ubicar con Grep/Glob
   antes de leer archivos enteros. El panel vive en `app/admin/**` y `components/admin/**`; la lógica
   en `lib/**`; el protocolo de los equipos en `lib/handlers` y `lib/operations`.
4. **Glosario ASR.** Cargar `references/glosario-asr.md`. Se amplía al final de la Fase 1.

## Fase 1 — `00-transcripcion-limpia.md`

Reglas (detalle en `references/plantillas.md` §00):
- **Paráfrasis fiel**, no literal. Puntuación mínima. Hablantes: `**E:**` Ezequiel, `**Eq:**` equipo
  (nombrar a quién si se distingue: `**Eq (Jesús):**`), sin marca si no se distingue. Lo irrecuperable
  va como `[inaudible]`: **nunca inventar**.
- Segmentar por **tema**, no por tiempo; un segmento = una idea discutible. Encabezado:
  `## S07 — <tema en una línea> · [PANEL]` + `⏱ 1234s–1302s`.
- Etiquetas: `[PANEL]` (pantallas del panel web) · `[EQUIPOS]` (biométricos, huellas, marcaciones,
  conexión) · `[NÓMINA]` (el sistema de nómina que reemplaza a Galepso y RRHH) · `[COMERCIAL]`
  (precios, fases, pagos, soporte, hosting) · `[TRANSVERSAL]` (cruza varias: perfiles de acceso,
  modelo de empresas, migración) · `(contexto)` (historia del negocio sin pedido).
- Descartar el ruido: bucles de Whisper, pruebas de audio, tangentes personales (resumirlas en un
  `(contexto)` de una línea si dan contexto del cliente).
- Si se mostró el sistema en pantalla, anotar **qué pantalla** (`Pantalla en demo: Empresa → Empleados`).
- Agrupar en `# Parte N — <tema>` según el orden real.
- Aplicar Privacidad al escribir, no después.

**Escala.** Si los crudos superan ~60 KB, cortar en tramos de ~40–55 KB en un cambio de tema y
delegar cada tramo a un subagente `general-purpose` con `model: "sonnet"`, **en paralelo**, cada uno
con el glosario, estas reglas y un prefijo propio (`A01…`, `B01…`); escriben su parcial en el
scratchpad y reportan términos ASR nuevos. Luego unir, deduplicar bordes y renumerar a `S01…`. Las
Fases 2–5 **no** se delegan a un modelo más chico.

Al terminar: actualizar `references/glosario-asr.md` con lo nuevo.

## Fase 2 — `02-resumen.md`

Escrito para que se entienda sin haber estado en la reunión y sin leer el resto: de qué se trató en un
párrafo, la frase que resume lo que pide Ezequiel (si la hay, entre comillas), los temas en orden de
importancia con lo decidido en cada uno, y "Lo que queda pendiente" (de él y del equipo). Sin ids `S..`
ni jerga del repo en el cuerpo; las referencias van en una línea final hacia `03` y `05`. Si el usuario
pidió `--solo-resumen`, se termina aquí.

## Fase 3 — `03-hallazgos.md`

- Recorrer **todos** los segmentos con etiqueta. Un hallazgo = un pedido, cambio o decisión discreta;
  si un segmento pide tres cosas, son tres hallazgos.
- Agrupar por área y, dentro del panel, por sección (`Empresas`, `Empleados`, `Contratos`, `Horarios`,
  `Asistencia`, `Reportes y export`, `Cuentas y perfiles`, `Inicio`). Áreas: Panel · Equipos y
  biométricos · Nómina · Comercial y fases · Transversal.
- Bloque fijo por hallazgo (§03 de plantillas): Segmentos · Notas (`01-contexto.md`) · Decisión previa
  · Qué dijo Ezequiel · Sistema hoy · Cambio pedido · Tipo · Impacto · Pregunta abierta.
- **Contraste con lo decidido.** Si toca algo cerrado (`docs/10 R4`, `docs/09 §7.1`, `R4/H-05`,
  `Q12`), decirlo y clasificar: lo **confirma**, lo **cambia** (Ezequiel cambió de opinión →
  **resaltar**, es lo más caro de no ver), o el sistema **no lo implementó** como se decidió (`bug`).
- Si algo choca con una regla de `CLAUDE.md` (IP fija del equipo, ID = cédula, perfiles validados en el
  servidor, idioma de la interfaz…), citarla textual en `>` y marcarlo.
- Cerrar con la tabla de cobertura: cada `S..` → hallazgo(s), o "sin cambio: confirmación / ruido";
  y, si existe `01-contexto.md`, cada nota → hallazgo(s).

## Fase 4 — `04-implicaciones-modelo-datos.md`

Cruzar `03` con `prisma/schema.prisma` y `docs/08`/`docs/10`. Por cada impacto: tabla nueva / campo
nuevo / cambio de lógica / sin cambio (confirmar), con lo que hay hoy en el schema y qué migración
implicaría. Si no hay ningún impacto, el archivo lo dice en una línea y se mantiene (la tabla de
cobertura de `05` lo referencia).

## Fase 5 — `05-punch-list.md`

- **Por vista** (ruta del panel o área), no por id: una tabla `ID | Qué hacer | Tipo | Prioridad |
  Pregunta` por vista, y debajo las confirmaciones sin trabajo. Abre con "nada de esto se ejecutó" y
  los P0 en orden sugerido.
- Prioridad: **P0** bloquea la operación del cliente (marcaciones, migración de equipos, nómina) o es
  algo ya decidido que no se implementó · **P1** ajuste claro para la próxima iteración · **P2** menor,
  copy, confirmación o fase posterior.
- **Preguntas para Ezequiel** numeradas desde la siguiente libre (Fase 0), agrupadas por tema, cada una
  con sus ids. No repetir preguntas ya respondidas salvo que se haya contradicho (decirlo).
- **Contradicciones con decisiones previas** (tabla) y, si se le mostró el sistema, **lo que se le
  explicó distinto de lo que hace el código**.
- **Pendientes internos** del equipo, separados de las preguntas.
- **Orden sugerido para trabajar.**
- Agregar la fila de la reunión en `docs/00-index.md` (sección Reuniones; crearla si no existe).

## Verificación (antes de reportar)

- [ ] Todo hallazgo cita ≥1 `S..` existente (o `—` si viene solo de `01-contexto.md`).
- [ ] Ningún segmento etiquetado quedó sin hallazgo o justificación.
- [ ] Toda fila del `05` apunta a un id existente; ids sin huecos ni repetidos.
- [ ] Preguntas numeradas desde la siguiente libre, sin colisión con reuniones previas.
- [ ] **Ninguna cédula, RIF ni teléfono** en los MDs (buscar `\d{7,}` y `[VEJGP]-?\d` en la carpeta).
- [ ] `git status`: solo la carpeta de la reunión, el glosario y `docs/00-index.md`; audio y crudos ignorados.
- [ ] Glosario ASR actualizado.

Reporte final al usuario: los archivos producidos, cuántos hallazgos por área, los P0, las
contradicciones con decisiones previas (si hubo) y las preguntas para Ezequiel. Nada más. Después se
trabaja sobre el `05`: el usuario elige ids y se implementan con el flujo normal del repo (código,
pruebas y actualización de `docs/`), marcando en el `05` lo que se hizo.
