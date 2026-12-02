# Plantillas de salida — /procesar-reunion (Grupo ALCO)

Referencia de contenido: `docs/09-reunion-3.md` (análisis) y `docs/09-reunion-3-resumen.md` (lectura).

Convenciones comunes:
- Cada archivo abre con un **preámbulo** de 3–5 líneas: qué cubre, prefijo de id, fuente, y qué
  archivos hermanos tienen lo que este excluye.
- Vocabularios (tipo, prioridad) se declaran **una vez arriba** como leyenda.
- Ids estables sin huecos (`H-01`, `M-01`). Para citar otra reunión: `R4/H-05`. Preguntas globales:
  `Q15`, `Q16`… Decisiones de docs: `docs/10 R4`, `docs/09 §7.1`.
- Rutas como `ruta/archivo.ts:línea` (código) o `docs/NN-nombre.md §sección`.
- Español en prosa; identificadores técnicos tal cual están en el código (`employment`, `site_id`).
- **Privacidad:** nunca cédulas, RIF, teléfonos ni sueldos de personas con nombre (`[cédula omitida]`).

---

## §00 — `00-transcripcion-limpia.md`

```markdown
# Transcripción limpia — Reunión N con Ezequiel (Grupo ALCO)

Normalización de `00-transcripcion-1..k.txt` (Whisper local, modelo <medium>). <Formato y orden de
las fuentes, solapes>. Paráfrasis fiel, no literal: se corrigió el reconocimiento de voz, se puntuó y
se segmentó por tema en el orden real. Lo que no se pudo recuperar va como `[inaudible]`. Cédulas,
RIF y teléfonos dictados se omitieron a propósito.

**E** = Ezequiel Alvarado. **Eq** = equipo La DevHouse (Eibar, Jesús). Sin marca si no se distingue.
Fecha: <AAAA-MM-DD> · Duración: <h:mm> · Lugar: <presencial / llamada>.

## Fuentes

| Archivo | Duración | Tramo | Notas |
| --- | --- | --- | --- |
| `00-transcripcion-1.txt` | 1:12:30 | 0s–4350s | … |

## Correcciones de reconocimiento aplicadas

| Reconocido | Corregido |
| --- | --- |

---

# Parte 1 — <tema>

## S01 — <Tema en una línea> · [PANEL]
⏱ 0s–74s · Pantalla en demo: <Empresa → Empleados / —>

**E:** …
**Eq (Jesús):** …

> Nota de contraste: <solo si algo choca a simple vista con lo que hace el sistema>

---

## Temas que quedaron solo en `01-contexto.md`
<solo si existe y hay notas sin respaldo en la transcripción>
```

Etiquetas: `[PANEL]` · `[EQUIPOS]` · `[NÓMINA]` · `[COMERCIAL]` · `[TRANSVERSAL]` · `(contexto)`. Un
segmento puede llevar dos (`[PANEL] / [NÓMINA]`).

---

## §02 — `02-resumen.md`

```markdown
# Reunión N con Ezequiel — resumen

<Fecha · duración · presencial/llamada · quiénes estuvieron>. El detalle con referencias está en
[`03-hallazgos.md`](./03-hallazgos.md) y la lista de trabajo en [`05-punch-list.md`](./05-punch-list.md).

## De qué se trató
<un párrafo; si hay una frase que resume lo que pide, citarla>

## Los temas
**1. <Tema>.** <qué se habló y qué quedó decidido, en 2–5 oraciones>
**2. …**

## Lo que se decidió
- …

## Lo que queda pendiente
- **De Ezequiel:** <material, respuestas, aprobaciones>
- **Del equipo:** <lo más importante; el detalle está en el 05>
```

Sin ids `S..` en el cuerpo. Tono claro y neutro; si se va a reenviar a Ezequiel, tratarlo de "usted".

---

## §03 — `03-hallazgos.md`

```markdown
# Hallazgos — Reunión N

Pedidos, cambios y decisiones de Ezequiel en la Reunión N, por área. Fuente: `00-transcripcion-limpia.md`
(ids `S..`). Se contrasta con el código actual y con las decisiones de `docs/`. Prefijo: **`H-`**.
Impacto en datos: `04-implicaciones-modelo-datos.md`. Lista de trabajo: `05-punch-list.md`.

Tipo: `confirmación` (valida lo construido o decidido) · `cambio` (ajuste a lo existente) · `nuevo`
(no existe) · `bug` (lo decidido no está como se decidió) · `decisión` (cierra algo que estaba abierto)
· `pregunta` (sin definir).

---

# Panel

## Empresa → Empleados

### [H-01] <Título corto, en forma de resultado>
- **Segmentos:** S03, S07
- **Notas:** corrobora "<nota de 01-contexto.md>" | no listado      (omitir si no hay 01)
- **Decisión previa:** `docs/10 R4` — <lo confirma / lo **cambia** / no se implementó>      (omitir si no aplica)
- **Qué dijo Ezequiel:** <síntesis fiel, con citas cortas entre comillas cuando valen>
- **Sistema hoy:** <qué hace hoy, con `app/admin/empresas/[id]/empleados/page.tsx:120`>
- **Cambio pedido:** <concreto>
- **Tipo:** cambio
- **Impacto:** código (`components/admin/EmploymentFields.tsx`) · `M-02` · `docs/10`
- **Pregunta abierta:** <solo si existe, en forma de pregunta>

# Equipos y biométricos
# Nómina
# Comercial y fases
# Transversal

---

## Cobertura

| Segmento | Etiqueta | Hallazgo(s) |
| --- | --- | --- |
| S01 | [PANEL] | H-01 |
| S02 | (contexto) | sin cambio: contexto |

## Cobertura de `01-contexto.md`      (si existe)
| Nota | Hallazgo(s) |
```

---

## §04 — `04-implicaciones-modelo-datos.md`

```markdown
# Implicaciones de modelo de datos — Reunión N

Solo describe impacto: no edita `prisma/schema.prisma` ni `docs/08`/`docs/10`. Prefijo: **`M-`**.
Recordatorio de reglas del repo que aplican: <las de CLAUDE.md que toque: ID = cédula, perfiles
validados con allow(), migraciones con prisma migrate…>

## Resumen
| # | Tabla / campo | Estado (nueva · cambio · lógica · sin cambio) | Origen (ids) |

## Detalle
### M-01 · <cambio>
<qué hay hoy en el schema, qué cambiaría, opciones si hay que decidir y cuál se recomienda>
```

---

## §05 — `05-punch-list.md`

```markdown
# Punch list — Reunión N

Lista de trabajo por vista. Cada id apunta a `03-hallazgos.md` (H-) o `04-implicaciones-modelo-datos.md` (M-).

> **Nada de esto se ejecutó.** No se tocó código, schema ni docs de diseño. Cada cambio se hace
> revisando antes su hallazgo. Al hacerlo, marcar la fila con ✅ y el commit.

**Prioridad:** **P0** = bloquea la operación (marcaciones, migración de equipos, nómina) o es algo ya
decidido que no se implementó · **P1** = próxima iteración · **P2** = menor, copy, confirmación o fase
posterior.

## Resumen
| Área | P0 | P1 | P2 | Confirmaciones |
**Los P0, en orden sugerido:** 1. … 2. …

# Panel

## Empresa → Empleados (`app/admin/empresas/[id]/empleados`)
| ID | Qué hacer | Tipo | Prioridad | Pregunta |
| --- | --- | --- | --- | --- |
| H-01 | <una línea accionable> | cambio | **P0** | Q15 |

Confirmaciones (sin trabajo): H-04 …

# Equipos y biométricos
# Nómina
# Comercial y fases

---

## Contradicciones con decisiones previas
| Decisión previa | Qué dijo ahora | Hallazgo | Doc a actualizar |

Lo que se le mostró o explicó distinto de lo que hace el sistema: <bullets, o "nada">

## Preguntas para Ezequiel
### <Tema>
- **Q15.** <pregunta> (H-01, H-03)

## Pendientes internos del equipo (no son para Ezequiel)
- …

## Orden sugerido para trabajar
1. …
```
