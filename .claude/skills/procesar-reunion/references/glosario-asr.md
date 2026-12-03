# Glosario de reconocimiento de voz — Grupo ALCO

Errores sistemáticos del reconocimiento de voz (español venezolano, reuniones presenciales con ruido)
y su corrección. El script de transcripción ya le pasa a Whisper los nombres más comunes; esto corrige
lo que igual sale mal. Se amplía al final de la Fase 1 de cada reunión. "Desde" = reunión donde
apareció por primera vez (R3 = la reunión de `docs/09`).

## Términos

| Reconocido | Corregido | Desde |
| --- | --- | --- |
| Adempier / a de empiere / adempiere | Adempiere (sistema anterior de ALCO: biométricos y fichas) | R3 |
| Galexo / Galepzo / Galeso | Galepso (sistema de nómina actual de ALCO) — verificar: en R3 se anotó "Galexo" | R3 |
| Sairet | Sairet (sistema de nómina que Ezequiel mencionó como referencia; nombre sin confirmar) | R3 |
| Performance Factory / Perfume Factor | Perfume Factory (grupo de empresas cliente) | R3 |
| Farmalido / Farma Lido | Farmalido (grupo de empresas cliente) | R3 |
| alco legal tech / alcolegaltec | alcolegaltech.com (dominio de ALCO) | R3 |
| BCB / ve ce ve | BCV (tasa oficial del Banco Central de Venezuela) | R3 |
| la LOT / la lote / LOTT | LOTTT (ley laboral) | R3 |
| biométrico / el bio / el capta huellas | biométrico (el equipo de asistencia) | R3 |
| socio de negocio | socio de negocio (término de Adempiere para persona o empresa) | R3 |
| RH dos punto cero | "RH 2.0" (nombre que Ezequiel le da a la fase de RRHH) | R3 |
| RIP / subir RIP en PDF | RIF | R4 |
| métrico / metrón / número métrico | biométrico | R4 |
| Oriol / Orion | Orión (empresa del grupo Paraíso; la nómina más pesada de Ezequiel) | R4 |
| Cariagua / Cariwa / Carijua / Acaribo | Acarigua (sede de Farmalido) | R4 |
| Las Lágrimas, Araure | sedes de Farmalido | R4 |
| IMAH | la IA (lectura de cédula o RIF por foto) | R4 |
| paraficales | parafiscales | R4 |
| Yendazclip / Clic / Clip | librería Clip (tienda del grupo Farmalido) | R4 |
| idea / la ida (hablando del equipo) | ID (usuario del equipo) | R4 |
| Cleveland / Clive | Cleveland (empresa cliente; también "TECNO CLEVELAND") | R4 |
| Ilustre / ilustreamericano | colegio Ilustre (nombre por confirmar) | R4 |
| Simondía | Simón Díaz (empresa cliente sin biométrico) | R4 |

## Personas y entidades

| Nombre | Quién es |
| --- | --- |
| Ezequiel Alvarado | Cliente, Grupo ALCO — `E:`. Habla casi todo el tiempo. |
| Eibar (Whisper: "Eivar") | Equipo La DevHouse — `Eq (Eibar):` |
| Jesús París | Equipo La DevHouse — `Eq (Jesús):` |
| Yamilé | Persona de ALCO que opera la nómina en Galepso |
| Emanuel | Hizo la web de RRHH de ALCO (preselección, contratación) |
| Rubén | Técnico de Galepso (R4) |
| Susana | Persona de ALCO que usaría el video tutorial (R4, contexto dudoso) |
| Olavi | Persona de ALCO que pasa nóminas en Galepso (R4, nombre por confirmar) |
| Grupo ALCO | Empresa de servicios de RRHH, ~40 empresas cliente |

## Patrones de ruido a descartar

- Bucles de Whisper en silencios ("Sí. Sí.", "Vamos a ver.", "Gracias.", "Subtítulos por…"): descartar.
  El script ya usa filtro de voz para reducirlos, pero pueden quedar.
- Tangentes personales (carros, viajes, edificios): `(contexto)` de una línea o descartar.
- Cédulas, RIF y teléfonos dictados: **nunca** se transcriben (ver Privacidad en `SKILL.md`).
