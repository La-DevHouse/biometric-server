# Transcripción limpia — Reunión 4 con Ezequiel (Grupo ALCO)

Normalización de `00-transcripcion-1.txt` (Whisper local, modelo `medium`, un solo audio sin solapes).
Paráfrasis fiel, no literal: se corrigió el reconocimiento de voz, se puntuó y se segmentó por tema en
el orden real. Lo que no se pudo recuperar va como `[inaudible]`. Cédulas, RIF y teléfonos dictados se
omitieron a propósito. Se limpió en tres tramos en paralelo y se renumeró a `S01…S68`.

**E** = Ezequiel Alvarado. **Eq** = equipo La DevHouse (Eibar, Jesús). Sin marca si no se distingue.
En varios tramos habla también una persona de ALCO que opera la nómina (no se dice su nombre).
Fecha: 2026-11-20 · Duración: 1:45 · Lugar: presencial (demo del panel y de un equipo en vivo).

## Fuentes

| Archivo | Duración | Tramo | Notas |
| --- | --- | --- | --- |
| `00-transcripcion-1.txt` | 1:45:29 | 0s–6329s | La grabación empieza con la reunión ya en curso. Tramos casi ininteligibles en S07, final de S23 y 3779s–3809s (S41). |

## Correcciones de reconocimiento aplicadas

| Reconocido | Corregido |
| --- | --- |
| Galexo / Galex / Alexa / lexo | Galepso |
| Andientear / Ademp… | Adempiere |
| Farmalio / Farmalidos / farmalía | Farmalido |
| "grupo factory" / "el Factory" | Perfume Factory |
| RIP / "subir RIP en PDF" | RIF |
| métrico / metrón / número métrico | biométrico |
| Oriol / Orion | Orión (empresa del grupo Paraíso) |
| Cariagua / Cariwa / Carijua / Acaribo | Acarigua (sede de Farmalido) |
| IMAH | la IA (lectura de cédula por foto) |
| paraficales | parafiscales |
| Yendazclip / Clic | librería Clip (tienda del grupo Farmalido) |
| Amilé / Demile | Yamilé |
| idea / la ida (en contexto de equipo) | ID (usuario del equipo) |
| Eivar / Eivor | Eibar |

---

# Parte 1 — Equipos: borrado de usuarios y conexión de un equipo nuevo

## S01 — Qué usuarios se borran solos de un equipo y cuáles no · [EQUIPOS]
⏱ 0s–164s · Pantalla en demo: —

(La grabación arranca a mitad de tema, ya hablando de borrar usuarios de los equipos.)

**Eq:** El sistema solo borra automáticamente los ID que sabe que son cédulas. Si una persona estaba creada como empleado en un equipo y la transfieren a otro, su usuario se copia al nuevo y se borra del anterior, porque existe en la base de datos como empleado y eso es seguro. Un ID que no sea la cédula de un empleado asociado no se borra solo, porque puede ser un ID puesto a mano para un administrador u otro uso y borrarlo sería problemático. Los que sí son empleados se borran automáticamente; los que no se sabe qué son, se dejan quietos.
**E:** Esos ID los crea la misma empresa, se manipulan directamente en el biométrico. De todas formas se pueden borrar a mano. Pero tiene que poder hacerse por un sistema, no tener que ir al equipo. Hoy yo tengo que ir físicamente a borrar cuando queda un conflicto.
**Eq:** ¿Qué conflicto?
**E:** Cuando alguien llega al biométrico a registrar una huella y le sale el ID arriba, si no lo sabe manipular se enreda. Ejemplo: la cédula de una trabajadora empezaba por 20 millones; alguien borró el número y quedó solo un "2"; le recogieron la huella como "2". Entonces sale el nombre de la persona sin huella, pero marcada como "2", y el equipo dice que ese ID no está registrado. [inaudible] parcial.

> Nota de contraste: coincide con la regla del sistema de borrar solo IDs que son cédula de un empleado; los demás quedan intactos (ver el borrado manual en S11).

## S02 — Cómo se conecta un equipo al sistema: IP y puerto en el dispositivo · [EQUIPOS]
⏱ 164s–232s · Pantalla en demo: Equipos (lista de equipos conectados)

**Eq:** En la lista de equipos están todos los que se han conectado al sistema. Conectar uno es sencillo: se le pone la IP y el puerto del servidor en el propio dispositivo y ya aparece aquí. Cualquiera que tenga esa IP y un biométrico puede apuntarlo; el sistema no puede controlar eso, por lo que es importante resguardar esa información.
**E:** ¿Cómo se ingresa? ¿En el dispositivo físicamente? ¿No se puede desde el sistema?
**Eq:** Se hace en el dispositivo; el sistema lo reconoce automáticamente. No hace falta registrar el equipo antes. Lo único que hay que hacer después es enlazarlo a la empresa y a la sede que corresponda.

## S03 — Importancia de que asistencia y nómina queden en un sistema centralizado · [NÓMINA]
⏱ 232s–297s · Pantalla en demo: —

**E:** [parcialmente inaudible] Esto es muy importante: si el sistema de marcación se va a integrar con el sistema de nómina, lo que se registre aquí tiene que terminar apareciendo en la nómina. Es un sistema centralizado: la asistencia se crea en un lado y la nómina sale de ahí, sin pasar datos de una parte a otra.
**Eq:** Claro.

> Nota de contraste: la Fase 1 no incluye cálculo de nómina, solo exportación para que ALCO la cargue a su sistema actual (docs/01-requirements.md); aquí Ezequiel plantea la visión de un sistema centralizado.

## S04 — Demo en vivo: apuntar un equipo al servidor y verlo aparecer pendiente · [EQUIPOS]
⏱ 297s–500s · Pantalla en demo: Equipos

**Eq:** Tomemos un biométrico cuyo serial termina en 5394. Lo apunto al servidor desde el menú del equipo: en la configuración de red se ingresan la IP del servidor y el puerto (el puerto se dictó como "80, 90"; las cifras de la IP no son confiables en el crudo). Se confirma con OK en cada campo.
**E:** ¿Eso se hace con las flechas? ¿Y el puerto es 80, 90?
**Eq:** Sí.
Al poco tiempo el equipo aparece en línea, sin nombre, en estado pendiente de asignar, con su serial (5394). Luego se abre el equipo para asignarlo. [inaudible] tramo largo sin voz recuperable (475s–500s).

---

# Parte 2 — Empresas, grupos y sedes

## S05 — Crear grupos y empresas; la empresa se crea subiendo el RIF · [PANEL]
⏱ 500s–585s · Pantalla en demo: Empresas (botones "+" y "Nuevo grupo")

**Eq:** En la vista de empresas, con el botón de más está la opción "Nuevo grupo", para grupos de empresas como Perfume Factory o Farmalido, que ya están creados. No hay límite de empresas ni de grupos: depende de lo que vayan necesitando. El servidor se va ampliando a medida que se necesite.
**E:** Ok.
**Eq:** Para crear una empresa se sube el RIF en PDF, o una foto del RIF tomada desde el teléfono, y con eso se crea la empresa automáticamente.

## S06 — Detalle de empresa: logo y sedes (sede única o varias) · [PANEL]
⏱ 585s–660s · Pantalla en demo: Empresa → detalle y Sedes

**Eq:** Dentro de una empresa (se mostró una llamada "Cleveland" en el crudo, nombre dudoso) se ve toda su información y se puede subir el logo. En Sedes aparece, en este caso, "sede única". También se pueden crear empresas con varias sedes y, en ese caso, se asigna un dispositivo a cada sede.
**E:** [inaudible] comentario sobre una empresa con muchas sedes (alguien recuerda una con 12) y sobre que están separadas.

## S07 — Pedido de video tutorial para el personal de ALCO · [COMERCIAL]
⏱ 660s–760s · Pantalla en demo: —

(Tramo muy confuso en el crudo; lo recuperable:)
**E:** Quiere que, con el equipo, se haga un video tutorial, o bien que se tome otro biométrico para generarlo y dárselo al personal, porque a ella le falta ver cómo se hace y necesita migrar todo al sistema nuevo. Se menciona a Susana como quien lo usaría. [inaudible] el resto, intercambio sobre ubicación y quién tiene el equipo.

## S08 — El equipo pertenece a la sede, no a la empresa; varios equipos por sede · [EQUIPOS] / [TRANSVERSAL]
⏱ 758s–814s · Pantalla en demo: Empresa → Sedes

**Eq:** Se pueden agregar las sedes que hagan falta y asignar los equipos. Se estableció que el equipo está asignado a la sede de la empresa, no a la empresa como tal, porque una empresa puede tener varias sedes.
**E:** Correcto, porque el dispositivo normalmente está limitado a un espacio físico.
**Eq:** Incluso se pueden asignar varios equipos a una sede, por ejemplo si hay una puerta a la que solo accede un gerente y solo esa persona debería tener acceso.

> Nota de contraste: confirma la decisión de docs/10 (dispositivo asignado a sede).

---

# Parte 3 — Empleados y limpieza de usuarios sin empleado en los equipos

## S09 — Lista de empleados de la empresa: cédula, cargo, huellas y equipos · [PANEL]
⏱ 814s–859s · Pantalla en demo: Empresa → Empleados (un colegio; nombre dudoso en el crudo)

**Eq:** En la pestaña Empleados sale toda la lista con su cédula, el cargo, las huellas que se tienen de cada empleado y los equipos en los que están esas huellas.
**Eq:** Si un empleado no tiene huella en el dispositivo, también aparece, para que se le tome.
**E:** Se señala el caso de una empleada sin huella que marca por otra vía ([inaudible]).

## S10 — Usuarios en el equipo que no son empleados: el caso de un equipo con 100 usuarios y 33 sin empleado · [EQUIPOS]
⏱ 859s–990s · Pantalla en demo: Equipos → detalle de un equipo (usuarios sin empleado)

**E:** Cuenta que en el biométrico anterior había demasiados trabajadores y se pidió depurar. Al pasar a este sistema se cargó solo a los trabajadores activos, pero no se borraron los usuarios anteriores del equipo.
**Eq:** Los usuarios que ya están en el equipo se quedan ahí. Lo que el sistema limpia es la asistencia: quienes no son empleados no aparecen en el reporte, aunque en el biométrico sí siguen apareciendo.
**E:** Para sacarlos hay que ir con una lista.
**Eq:** Esa lista ya está. Se ve en el equipo de una empresa del grupo Paraíso (Orión, nombre dudoso): en la pestaña de usuarios dice 100 usuarios y 33 de ellos no son la cédula de ningún empleado, es decir, personas a las que no se les toma la asistencia porque no son empleados de esa empresa.
**E:** Ah, esa es la lista de trabajadores que hay que sacar.
**Eq:** Exacto.

## S11 — Borrado manual de un usuario sin empleado desde el panel, con confirmación · [EQUIPOS] / [PANEL]
⏱ 990s–1163s · Pantalla en demo: Equipos → detalle → usuarios "sin empleado" → Eliminar usuario

**E:** Se revisa que los que aparecen ahí ya se fueron de la empresa y son los que se quieren sacar del biométrico. Se toma un ejemplo de la lista (cédula [cédula omitida]).
**Eq:** Esa es la lista de personas que tienen huella en el equipo pero no existen como empleado en el sistema. Se busca el usuario, se hace clic en Eliminar usuario y el sistema pide una confirmación, porque es una acción sensible: para no borrar a quien no corresponde. Al confirmar, el borrado se manda al dispositivo y toma un tiempo, porque el equipo tiene que recibir la orden. Se borra uno de prueba y desaparece.
**E:** No se puede buscar con Ctrl+F dentro de la lista porque no se está en el navegador (aplicación de escritorio / vista que no deja buscar).
**Eq:** Habría que poner un buscador para encontrarlo fácil.

## S12 — Buscador en la lista de usuarios sin empleado; la lista se va depurando al borrar · [PANEL]
⏱ 1163s–1231s · Pantalla en demo: Equipos → usuarios "sin empleado"

**E:** ¿Se puede agregar eso como buscador? Y mientras voy eliminando trabajadores de esa lista, ¿la lista se actualiza para que no siga mostrándolos?
**Eq:** Sí, se puede poner un buscador, incluso arriba en esa lista, y es más cómodo. Y sí se actualiza: ahora dice 31 porque ya se borraron 2 y esos ya no están en la lista.
**E:** Excelente. [inaudible] diálogo sobre una persona concreta que no aparecía en la lista y que alguien prefirió borrar por su cuenta.

---

# Parte 4 — Asistencia: marcaciones, vista por día, correcciones

## S13 — Marcaciones: lista cruda del equipo y filtros por fecha con atajos de período · [PANEL]
⏱ 1231s–1279s · Pantalla en demo: Empresa → Asistencia → Marcaciones

**Eq:** La asistencia se saca a partir de las marcaciones. Lo primero que se ve es la lista general de marcaciones: no está filtrada, son las que vienen del equipo. A la derecha hay un botón de Filtros para filtrar por fecha.
**E:** Ahí es donde colocamos la fecha para poder bajar la asistencia.
**Eq:** Correcto. Y hay botones de acceso rápido: quincena en curso, quincena anterior, mes en curso y mes anterior; básicamente hacen lo mismo, filtran por fecha.

## S14 — Asistencia por día: reporte diario por empleado, sin horario, y marcaciones duplicadas · [PANEL]
⏱ 1279s–1314s · Pantalla en demo: Empresa → Asistencia → Por día

**Eq:** Arriba está la vista "Por día": saca las marcaciones y arma el reporte diario de cada empleado. No hace falta que haya un horario establecido: simplemente dice que la persona vino tal día de tal hora a tal hora. Si hay marcaciones muy cercanas, se toman como duplicadas: si hay menos de tres minutos entre dos, se toma la más reciente.

> Nota de contraste: el código conserva la primera marcación de la ráfaga, no la más reciente (`lib/companyAttendance.ts:99`, ventana `ATTENDANCE_DEDUP_SECONDS`, 180 s). Se le explicó "la más reciente"; el efecto para el usuario es el mismo (queda una), pero la hora que se muestra es la de la primera.

## S15 — Pedido: filtrar la asistencia por trabajador individual · [PANEL]
⏱ 1314s–1400s · Pantalla en demo: Empresa → Asistencia → Por día

**E:** ¿Podrían ampliar el filtro para colocar un trabajador? Porque a veces las empresas piden "pásame la asistencia de [una persona]". Hoy se baja la asistencia, se arregla en Excel, se ordena y se manda solo la captura de ese trabajador. También pasa cuando hay retiros de trabajadores (liquidaciones): las empresas piden la nómina de esa persona para pagar. Hoy es un trabajo manual; el filtro individual sería muy útil.
**Eq:** Sí, eso se puede hacer. Agregaremos el filtro por trabajador en el reporte por día.

## S16 — Filtros más completos: por estado y otras columnas · [PANEL]
⏱ 1400s–1425s · Pantalla en demo: Empresa → Asistencia → Por día

**Eq:** También se podría agregar filtro por estado: hay varias columnas, una de extra (si trabajó horas extra o no) y una de estado.
**E:** Ahí mismo en la tabla; que el filtro sea más robusto, que se pueda filtrar por lo que se quiera.
**Eq:** Ok.

## S17 — Corregir una marcación (lápiz) cuando falta la salida · [PANEL]
⏱ 1425s–1461s · Pantalla en demo: Empresa → Asistencia → Por día (ícono de lápiz junto a la marcación)

**Eq:** Junto a la marcación hay un lápiz para corregirla cuando haga falta. Por ejemplo, a un trabajador se le olvidó marcar la salida: se edita la marcación para que el reporte definitivo salga bien, y queda registrada la corrección.
**E:** Sí, eso no lo podemos hacer a mano en el sistema actual; [inaudible].

---

# Parte 5 — Galepso y turnos que pasan de la medianoche

## S18 — Por qué Galepso no sirve con trabajadores que marcan mal: cierre de días y nóminas grandes · [NÓMINA]
⏱ 1461s–1560s · Pantalla en demo: —

**E:** Galepso es uno de los sistemas más limitados que existen: uno quiere hacer algo y no se puede. Rubén, el técnico de Galepso, logró que leyera el biométrico después de unos 7 años de pedirlo; antes decía que no se podía. Se le pidió además que cuando un trabajador no marcara, el sistema cerrara el día; a veces lo hace y a veces no. En nóminas pequeñas (15 o 20 trabajadores) es fácil, pero con 74 trabajadores que marcan mal se vuelve un caos: marcan en la mañana y no en la tarde, o al día siguiente marcan solo la mañana, el sistema cuenta 18 días en una quincena de 15, o lo toma como nocturno, o como hora extra. La lectura del biométrico no sirve y hay que irse a Excel, revisar a mano y contar a mano.

## S19 — Turnos que cruzan la medianoche: día de 26 horas o jornada que inicia a las 3–4 a. m. · [PANEL] / [NÓMINA]
⏱ 1560s–1760s · Pantalla en demo: —

**E:** Caso de una empresa del grupo Paraíso (Orión): hay gente que sale después de las doce de la noche. Con Yamilé y el sistema anterior intentaron cerrar el día a las 3 o 4 de la mañana: quien entra a las 7 de la noche y sale a las 7 de la mañana queda mal asignado. Rubén lo intentó, pero no es efectivo: a veces lo toma y a veces no. Propone poder configurar, por empresa, que la lectura del día no termine a las 24 horas sino a las 26, de modo que una salida a la 1 o 1 y media de la mañana cuente como la segunda marcación del día anterior; o que el día, en vez de comenzar a las 12 de la noche, comience a las 3 o 4 de la mañana. Dice que Galepso nunca terminó de implementarlo.
**Eq:** Entendemos el problema y hay que buscarle una solución. Por defecto el sistema ya admite que un turno pase de un día al otro, después de las doce. Lo que habría que lograr es que el sistema sea lo bastante inteligente para entender que alguien con turno de 4 de la tarde a 10 de la noche que salió a la una de la mañana lo que hizo fue extender el turno.

> Nota de contraste: `docs/16-motor-asistencia.md` ya trata la salida de madrugada como del día en que empezó el turno (hasta 6 h después del fin), con la bandera `crosses_midnight` en docs/07; no hay un "día de 26 horas" configurable por empresa.

## S20 — Validación de la tolerancia de 3 minutos para marcaciones repetidas · [PANEL]
⏱ 1760s–1830s · Pantalla en demo: Equipos → Marcaciones, luego Empresa → Asistencia

**Eq:** En Equipos → Marcaciones las dos primeras marcaciones salen duplicadas, y está bien, porque son las que trae el equipo. En Asistencia el sistema hace el filtrado y sale una sola de las dos, con tolerancia de 3 minutos.
**E:** Más que suficiente. Hay gente que deja el dedo pegado, o marca de nuevo por si acaso; no son más que dos o tres minutos.

## S21 — Quien marca de nuevo más tarde por duda: se toma la primera y la última del día · [PANEL]
⏱ 1830s–1913s · Pantalla en demo: Empresa → Asistencia → Por día (detalle de marcaciones de un empleado)

**E:** Otro caso: alguien que entra a las 10 de la mañana, a las 11:30 duda de si marcó y vuelve a marcar; luego marca la salida, y eso crea un problema con el turno.
**Eq:** Si hay más de dos marcaciones en el día, el sistema toma la más temprana y la última. Además, en el detalle por día se ven todas las marcaciones de esa persona (por ejemplo cuatro), y el sistema indica cuál fue la primera y cuál la última.
**E:** Lo hemos ido conversando y el sistema se ha ido adaptando a esa conversación; correcto.

## S22 — Consolidado e incidencias: horas, tardanzas y un resumen de problemas · [PANEL]
⏱ 1913s–1986s · Pantalla en demo: Empresa → Asistencia → Consolidado / Incidencias

**Eq:** En el consolidado salen las horas totales que trabajó cada persona en el período, filtrable por período (quincena en curso, etc.): días trabajados, horas extra, tardanzas y salidas. Aquí sale en blanco porque esta empresa no tiene horario asignado; con horario esas filas se llenan. Sin horario no hay regla, entonces tampoco hay incidencias. Con horario, las incidencias muestran las tardanzas, la falta de una salida y todo lo que puede ser problema para sacar bien la asistencia, como lugar resumen para no tener que revisar uno por uno.
**E:** Perfecto.

---

# Parte 6 — Carga de horarios y migración

## S23 — Pedido: subir los horarios que manda el cliente desde Excel (no PDF) · [PANEL] / [NÓMINA]
⏱ 1986s–2083s · Pantalla en demo: —

**E:** ¿Hay alguna manera de que el cliente me envíe el horario y yo lo pueda subir? No en PDF.
**Eq:** Creo que eso va para la fase 2. ¿Cómo lo mandan normalmente?
**E:** En Excel. Es incluso mejor, porque una tabla es más fácil que una imagen. El problema es que cada empresa lo manda distinto. Cuando lleguemos a los horarios le explico cómo los quiero: no voy a meter todos los horarios mensuales a mano.
**Eq:** Hecho como se sube el RIF (escanear o meter la imagen), es sencillo; esto sería subir un archivo.
**E / Eq:** Se compara con la migración de empleados: se migró una empresa de 10 [inaudible] en unos 5 minutos. [inaudible] La idea es crear una empresa aparte; no se trata de una persona sino de la migración completa de la nómina.

> Nota de contraste: la carga de horarios desde archivo no está en el alcance de Fase 1; el equipo lo mencionó como "fase 2". El tema sigue en S24 y S26.

---

# Parte 7 — Histórico salarial, marcaciones antiguas y horarios que cambian a diario

## S24 — Migrar el histórico de salarios de todos los trabajadores desde Excel o PDF · [NÓMINA]
⏱ 2083s–2146s · Pantalla en demo: —

**Eq:** el histórico de salarios de toda la vida de los trabajadores de esa empresa se puede migrar igual que se están migrando hoy los trabajadores activos: con un archivo Excel o PDF que se sube al sistema y el sistema lo lee solo.
**E:** necesita el histórico de ese listado de trabajadores. Lo ideal es que la carga sea así, para que a todos se les facilite.

> Nota de contraste: la importación de activos ya existe (viene del export de Galepso). Que el mismo mecanismo cubra histórico salarial no está verificado: el schema tiene `payroll_ref` y `payroll_type` en `employment`, pero no una tabla de salarios históricos.

---

## S25 — Marcaciones antiguas guardadas en el equipo y equipo lento al ponerse al día · [EQUIPOS]
⏱ 2146s–2235s · Pantalla en demo: —

(contexto) Hubo un caso con un biométrico que estaba apuntando a una configuración vieja ([inaudible]) y nadie tenía asistencia. El viernes recorrieron las tiendas y cambiaron los equipos.
Ventaja del sistema: lee del equipo y recoge hacia atrás decenas de miles de marcaciones (se mencionan 90 mil, 100 mil), así que no se pierden las marcaciones de antes. El procesador del equipo es muy básico: el primer día puede no traer todo, y poco a poco se va poniendo al día en uno o dos días.

> Nota de contraste: `CLAUDE.md` indica que los faciales ignoran el rango de fechas de `GET_LOG_DATA` y no responden con 0 marcaciones; la recuperación hacia atrás depende del modelo de equipo.

---

## S26 — El horario real cambia a diario: no se puede depender de cargar un horario · [NÓMINA]
⏱ 2235s–2420s · Pantalla en demo: —

Persona de ALCO que opera la nómina (no se dice el nombre): las empresas mandan los horarios dos o tres días antes de la nómina, no al inicio, porque la operación los cambia todos los días (alguien avisa que no viene, se pide a otro que redoble, se mueve gente de la tarde a la mañana). Por eso el horario que mandan nunca es el real y sirve solo como base.
Cargar horarios en otros sistemas implicaba 3 o 4 horas de vaciado; prefieren usar ese tiempo revisando el biométrico, donde ven de una vez a todos los trabajadores. Hoy llega el Grupo Farmalido con más de 100 trabajadores y Orión con 67, con alta rotación, así que necesitan algo automatizado o confiar en el ojo.
Solo aceptan cargar el horario si es en foto o imagen y el sistema lo lee de forma inteligente. A veces ya pasaban las imágenes por Gemini para que armara un cuadro resumen.
**Eq:** sí, se sube el archivo, el sistema lo lee y tarda un minuto. Eso es lo que se plantea.

---

## S27 — En qué tipos de cliente sirve cargar horario y en cuáles no · [NÓMINA]
⏱ 2420s–2580s · Pantalla en demo: —

(contexto) Ezequiel y la persona de nómina explican que en farmacias y supermercados el horario varía de un día a otro (un día mañana, otro tarde, un sábado distinto) y no dura una quincena igual. Contaron su experiencia previa en otra empresa ([inaudible]) donde las incidencias eran una locura y recursos humanos llenaba el Excel con fórmulas sin poder recibir un horario cierto.
Los colegios son la excepción: los horarios son muy estables, hay pocas incidencias y un cambio de profesor a mitad de año se evita para no afectar a los niños. Ahí cargar el horario sí sirve. ALCO tiene varios colegios.
Si el sistema lee e interpreta el archivo, está bien en esos casos.

---

## S28 — Pedirle a las empresas formatos de horario de muestra · [NÓMINA]
⏱ 2580s–2598s · Pantalla en demo: —

**Eq:** pidan a las empresas que les manden por ahora el horario como lo mandan, con sus distintos formatos. Con todos los formatos de muestra la solución es más sencilla.

---

# Parte 8 — Empleados, contratos, traslados entre sedes y grupo de empresas

## S29 — Registrar empleado y contratos de trabajo; qué es obligatorio · [PANEL]
⏱ 2598s–2668s · Pantalla en demo: Empleados (buscador) → ficha del empleado → contratos de trabajo

**Eq:** igual que en empresas, un empleado se puede registrar con IA: se le toma foto a la cédula, se sube y se crea el empleado. En el empleado se busca por nombre y adentro, en la segunda ventana, se crean los contratos de trabajo. Cada contrato se asigna a una empresa, y opcionalmente sede, horario, departamento y puesto. Es opcional todo excepto la empresa y la fecha de inicio.
**E:** pregunta cómo indicaría la empresa al registrar un empleado desde Empleados.

> Nota de contraste: no se verificó en código la lectura de cédula por foto. El schema confirma empresa y fecha de inicio como únicos campos obligatorios de `employment` (`site_id`, `schedule_group_id`, `position_id`, `department_id` son opcionales).

---

## S30 — Traslados de trabajadores entre empresas del grupo: regla de cambios a inicio de mes · [NÓMINA]
⏱ 2668s–2790s · Pantalla en demo: Empleados → contrato de trabajo

**E:** las empresas avisan los cambios cuando ya ocurrieron, con unos 15 días de retraso. Por los parafiscales ALCO fijó una regla: los cambios de empresa se registran una vez al mes, al inicio del mes siguiente, aunque se hayan hecho el día 12. Cambiar a mitad de mes obliga a sacar y meter al trabajador y a pagar doble cotización de pensiones (una empresa en la primera quincena, otra en la segunda). ALCO lo decidió así y no se lo limita a las empresas.
El problema: a veces no avisan el traslado (de Farmalido Las Lágrimas a la sede de Acarigua; Whisper: "Cariagua/Cariwa"). Al bajar el listado de asistencia de la sede de origen no aparece, lo buscan en el horario y, como no marcó allí, tienen que cargarlo manualmente.

> Nota de contraste: en el schema `employment.site_id` es informativa; cambiar de empresa implica un contrato nuevo. La regla de aplicar el cambio a inicio de mes no está implementada como regla (es práctica de ALCO).

---

## S31 — Pedido: que el trabajador pueda marcar en cualquier sede y lo reconozca el equipo · [EQUIPOS]
⏱ 2790s–2856s · Pantalla en demo: —

**E:** pregunta si a estos trabajadores se les puede hacer el contrato en las cuatro sedes. Lo que quiere resolver es que, aunque el trabajador pertenezca a una sede, pueda marcar en cualquiera de los equipos y que lo reconozca. En el sistema anterior (Adempiere) en teoría se reconocía en cualquiera de las cuatro sedes (ahora son seis), pero no ocurría, a veces la huella no llegaba.
**Eq:** debería ser posible. Aclaran que son distintas empresas del grupo.

> Nota de contraste: la propagación de huellas la hace el reconciliador por empresa/sede (`docs/10`) y copia hasta 2 huellas por persona y equipo; si cubre equipos de otras empresas del mismo grupo no se verificó aquí. El contrato por sede no aplica: `docs/10` dice "contrato sin sede".

---

## S32 — Histórico salarial unificado por trabajador dentro del grupo (utilidades) · [NÓMINA] / [TRANSVERSAL]
⏱ 2856s–2997s · Pantalla en demo: —

**E:** lo plantea pensando en que el sistema será la base de la nómina. Ahora están haciendo las utilidades, que se calculan según lo acumulado. Antes tenía las cuatro empresas del grupo en una sola empresa en Galepso y las diferenciaba por sede, pero con 90 trabajadores (ahora 140 y seis sedes) eso era visualmente difícil, así que se separó por tienda, con nóminas y recibos por tienda.
Eso genera un problema: un trabajador pudo estar de enero a mayo en Araure, de mayo a agosto en Las Lágrimas y de agosto a diciembre en Acarigua, es decir, en tres empresas del mismo grupo. No se pueden calcular las utilidades en una sola empresa porque falta el histórico de las otras dos.
Pedido: para grupos de empresas, la información debe estar unificada por trabajador, no por contrato. Buscar a un trabajador y ver todos los salarios que tuvo en cualquiera de las empresas del grupo, sin pasar salarios a mano.
**Eq:** propone que en el contrato de trabajo, en vez de asignar solo a una empresa, se asigne al grupo de empresas, porque no todos los trabajadores del grupo se mueven. **E:** se marcaría a todos como parte del grupo.

> Nota de contraste: el schema ya separa `employee` (la persona) de `employment` (contrato por empresa), así que la persona única con varios contratos existe. Lo que no existe es consultar salarios acumulados por grupo; el grupo es `company_group` (`docs/10`) y el contrato apunta a empresa, no a grupo.

---

## S33 — Cuando un trabajador marca en varias sedes: a qué empresa va la nómina · [NÓMINA]
⏱ 2997s–3123s · Pantalla en demo: —

**E:** incluso a los gerentes los mandan de una tienda a otra; no se les cuida mucho la asistencia: ALCO espera que la junta directiva diga a quién descontar. Algunos supervisores marcan la entrada en un equipo y la salida en otro.
**Eq:** pregunta cuando alguien se mueve entre sedes en la misma quincena a qué nómina va: **E:** a una sola, donde está asignado. Si el cambio es definitivo, se avisa a la empresa que entra en el mes siguiente (por los parafiscales), no en el actual.
Las marcaciones que hace en la sede nueva durante ese mes entran en la sede anterior, que es donde está asignado. E: quisiera que estuvieran identificadas por separado. Perfume Factory no hace cambios tan locos; es en Farmalido donde pasa.

---

## S34 — Pedido: unificar la asistencia de todos los biométricos del grupo y resaltar dónde marcó · [PANEL] / [EQUIPOS]
⏱ 3123s–3300s · Pantalla en demo: —

**E:** le gustaría que la asistencia de todos los biométricos del grupo se pudiera unir en una vista, con una etiqueta o marca en cada registro que diga dónde marcó el trabajador (propone resaltarlo, por ejemplo en amarillo). Si la empresa es parte de un grupo, se marca que puede marcar en otra sede, pero pertenece a una sola, y el cambio de empresa lo hace ALCO cuando corresponde.
La razón: hoy la persona que arma la nómina de una tienda busca a un trabajador, no está porque marcó en otra, y nadie sabe dónde buscarlo. Además empiezan tarde porque esperan la tasa del día (a veces a las 11 de la noche, y la tasa cambió a las 4 y otra vez a las 5 de la tarde, lo que obliga a recalcular los bonos).
**Eq:** si las empresas pertenecen a un grupo hay que unificar las marcaciones de todos los equipos del grupo. La idea del sistema es que nadie busque en otro lado: todo en un mismo sitio, con las reglas de negocio de ALCO integradas.

> Nota de contraste: `docs/10` define grupo como `company_group` y asocia el dispositivo a una sede; si la vista de Asistencia unifica por grupo no se verificó en este tramo.

---

## S35 — "No me tengo que adaptar a ti, te adaptas a mí": ALCO no puede imponer formatos a sus clientes · [COMERCIAL]
⏱ 3300s–3366s · Pantalla en demo: —

**E:** antes se pensó pedirle a las empresas que hicieran el horario en un formato único; la respuesta de un dueño sería "¿y para qué te pago?". Es un servicio: ALCO se adapta al cliente, no al revés. Por eso el sistema debe absorber los formatos que lleguen.

---

## S36 — Empleado → pestaña de equipos: en cuántos equipos está y si es automático · [EQUIPOS] / [PANEL]
⏱ 3366s–3411s · Pantalla en demo: Empleados → ficha del empleado → Equipos y huellas

**Eq:** esta sección muestra en qué equipo está registrado el empleado. Es informativa y también sirve para ir al equipo con un clic. A veces el empleado aparece en uno, dos, tres o cuatro equipos.
**E:** pregunta si es automático que todos los empleados estén en todos los dispositivos. Dice que antes se suponía así pero no era cierto, a veces no le quedaba una huella.

> Nota de contraste: `CLAUDE.md` indica que se copian hasta 2 huellas por persona y equipo, con reserva del 10 % y reintento a las 24 h si falla; no es "todos en todos" garantizado.

---

## S37 — Asistencia por persona dentro del empleado: se ve, pero no se descarga ahí · [PANEL]
⏱ 3411s–3460s · Pantalla en demo: Empleados → ficha del empleado → Asistencia

**Eq:** esta es la asistencia por persona de la que se habló antes; está en la ficha del empleado y también podría ponerse como filtro en Asistencia de la empresa. La asistencia completa de esa persona se ve desde aquí.
**E:** pregunta por qué no se puede descargar. **Eq:** desde la ficha no, solo desde la empresa (Asistencia de empresa).

---

# Parte 9 — Puestos, departamentos, horarios y turnos

## S38 — Puestos y departamentos se generan solos desde el export de Galepso; duplicados de género · [PANEL]
⏱ 3475s–3576s · Pantalla en demo: Empresa → Puestos (nombre, código, departamento y contratos del puesto) y Departamentos

**Eq:** en puestos hay nombre, código opcional, departamento y los contratos que tienen ese puesto. Casi toda esa data salió de los mismos exports de Galepso que Ezequiel mandó y el equipo subió: puestos y departamentos se generan solos, y están para editarlos o configurarlos. Aclara que está adelantando algo de nómina: es la base y falta trabajar sobre ella.
**E:** al principio le pasó que profesor y profesora, maestro y maestra, director y directora, coordinador y coordinadora salían como puestos distintos.
**Eq:** se puede corregir durante la importación: el sistema avisa que ya existe "profesor" y pregunta si crear uno nuevo o unirlo.

> Nota de contraste: la pregunta de unir duplicados durante la importación está descrita por el equipo; no se verificó en este tramo el código que la implementa.

---

## S39 — Horario de la empresa: umbrales de asistencia (tolerancias y regla de ausencia) · [PANEL]
⏱ 3576s–3680s · Pantalla en demo: Empresa → Horarios → Umbrales de asistencia

**Eq:** en Umbrales de asistencia se configura la tolerancia de tardanza, la de salida anticipada, la regla de ausencia y las horas mínimas (opcional).
**E:** da el ejemplo de inversiones con dos turnos (5 a. m.–3 p. m. y 3 p. m.–11 p. m.) y pregunta dónde se ubican; el equipo aclara que eso va en los turnos, no en las tolerancias. Ejemplo de tolerancia: 5 minutos de entrada; salida anticipada: sin tolerancia.
Regla de ausencia: ¿qué significa estar ausente? No marcó la entrada, no marcó nada, o trabajó menos horas. E: lo ideal sería "no marcó, ausente", pero los patronos son flexibles: a veces ALCO propone descontar y ellos dicen que sí asistió. Horas mínimas es opcional.

---

## S40 — Turnos dentro de un horario y asignación al contrato · [PANEL]
⏱ 3680s–3716s, 3843s–3935s · Pantalla en demo: Empresa → Horarios → Turnos

**Eq:** abajo del horario se crean los turnos que se quiera para ese horario. Un turno creado queda disponible para elegirlo en el contrato de trabajo.
**E:** pregunta si un trabajador con dos turnos puede tenerlos en su contrato. **Eq:** sí, a esa persona se le asigna un horario que tiene un turno los lunes, miércoles y viernes y otro los martes y jueves. Las empresas pueden tener distintos turnos y horarios; la asignación va en el contrato de trabajo.
**E:** teme que haya que ponerlo empleado por empleado. **Eq:** no: cuando manden la imagen o el Excel de turnos se cargará automáticamente. La idea es definir esta estructura para que, cuando llegue el horario, se cargue en esa base. E: le sirve y le gusta la parte de tolerancias.

---

## S41 — Hora de descanso o almuerzo: si se marca o no, y campos del turno · [PANEL]
⏱ 3716s–3843s · Pantalla en demo: Empresa → Horarios → Turno (descanso, duración, entrada/salida variable)

(contexto) Ezequiel comenta que no está de acuerdo con la ley sobre ciertos descansos (ejemplo de farmacias).
Pregunta cómo se maneja la hora de descanso: si marca entrada y salida del break. Algunas empresas lo marcan y otras no; algunos descansos son de 15 minutos como máximo. Concluye que es opcional.
Se leen campos del turno: vigencia, duración del turno, "entrada y salida variable". E: no sabe exactamente qué significa entrada y salida variable; el equipo supone que es que el turno no tenga hora fija de entrada o salida. Hay fragmentos [inaudible] en este tramo (3779s–3809s).

---

## S42 — Marcaciones al mediodía y tolerancia de almuerzo que varía por empresa · [PANEL] / [EQUIPOS]
⏱ 3916s–3969s · Pantalla en demo: —

**E:** hay una empresa cuyos trabajadores marcan al mediodía aunque se les pidió marcar solo la entrada y la salida de la jornada; insisten en hacerlo como siempre, así que ALCO tiene que adaptarse. Algunas empresas aceptan 5 o 10 minutos de tolerancia en el almuerzo y otras no permiten salir en la hora de almuerzo.

---

## S43 — Métricas de puntualidad y descansos para informes a las empresas · [PANEL]
⏱ 3969s–3996s · Pantalla en demo: —

**E:** le gustaría que el sistema genere métricas, como las que se muestran, para pasar informes a las empresas sobre la asistencia de sus trabajadores. Permitiría ver, por ejemplo, que un trabajador se toma todos los días media hora de break de más. Menciona que en empresas con mucho volumen de empleados cuesta ver ese gasto ([inaudible]).

---

# Parte 10 — Constancias de trabajo

## S44 — Pedido: formato de constancia de trabajo generado por el sistema con el salario de nómina · [NÓMINA] / [COMERCIAL]
⏱ 3996s–4147s · Pantalla en demo: —

**E:** también le gustaría que el sistema generara constancias de trabajo, porque las piden constantemente (para trámites bancarios y de financiamiento, y cada empleado pide varias). Sería ideal que el sistema tomara el salario que está en la nómina y generara la constancia para imprimir; ALCO la manda a la empresa, que la sella y la firma.
(contexto) Ya probaron con un cliente que es ingeniero y con un sistema de automatización de documentos ("Egaltech" según Whisper; relación con el dominio de ALCO sin confirmar). Ezequiel explica que gerentes, supervisores o dueños que pagan por el servicio no entrarán a un sistema para generar constancias; a lo sumo se la piden a ALCO. Hay empresas que se lo piden a ALCO por estar pagando el servicio, y eso no es un servicio permanente.

> Nota de contraste: `CLAUDE.md` deja fuera de la Fase 1 el cálculo de nómina y contratos; la constancia depende del salario de nómina, así que pertenece a la fase de nómina (RH 2.0), no a la Fase 1.

---

# Parte 11 — Herramienta para clientes no permanentes y pantalla de cuentas

## S45 — Herramienta de contratos para clientes sin servicio permanente · [COMERCIAL]
⏱ 4147s–4201s · Pantalla en demo: —

(Sigue de S44: hablan de un cliente, un negocio tipo pizzería, al que ALCO le hizo un contrato hace tiempo y que lo reutiliza.)

**E:** Lo ideal sería ofrecer, junto con la parte de nómina, una herramienta para los clientes que no se quedan con los servicios permanentes. El cliente contrata a ALCO para instalar la empresa, pero no pretende un servicio permanente. Toma los contratos que ALCO hizo y los aplica por su cuenta o no. ALCO le da acceso a la plataforma por un año para que lo haga de forma automatizada, y al año se verá si se le regala otra anualidad o se le cobra algo.

## S46 — Servicio permanente: correcciones de constancias y documentos devueltos · (contexto)
⏱ 4206s–4259s · Pantalla en demo: —

(contexto) Ezequiel explica que lo que sí es servicio permanente es atender correcciones menores en documentos (por ejemplo cambios de apellido o de un número en una constancia). El cliente los devuelve por mínimos errores en vez de editarlos él mismo, y ALCO los corrige porque es parte del servicio.

## S47 — Comunicación con clientes por grupos de WhatsApp · (contexto)
⏱ 4259s–4293s · Pantalla en demo: —

(contexto) **Eq:** pregunta cómo manejan esa comunicación. **E:** por grupos de WhatsApp, con la línea de la oficina; algunos clientes lo hacen por correo. (Sigue una tangente sobre WhatsApp Web en el escritorio, descartada.)

## S48 — Cuentas de usuario y auditoría del panel · [PANEL]
⏱ 4323s–4377s · Pantalla en demo: Cuentas / Auditoría

**Eq:** en Cuentas se crean más usuarios con acceso al sistema; hay una cuenta llamada E2E admin que usa el equipo para sus pruebas automáticas. Muestran también la pantalla de auditoría, que registra qué cambia cada persona por si hace falta revisarlo.
**E:** lo compara con el historial de un drive, que muestra quién modificó los documentos. Le parece bien.

---

# Parte 12 — Equipos: faciales, faltantes y migración

## S49 — Pruebas con el equipo facial en panadería y restaurantes · [EQUIPOS]
⏱ 4377s–4417s · Pantalla en demo: Dispositivos (serial del facial)

**Eq:** se refieren a la fase de subida de los biométricos ya hecha. Muestran el facial, que se identifica por serial, y quieren hacer pruebas con él.
**E:** el facial les serviría en la panadería y el restaurante, donde el personal tiene las manos sucias o con guantes y la huella falla; la marcación sería en la cara. [inaudible parcial: algo sobre marcar primero con huella]

## S50 — Biométricos que faltan por migrar y calendario de visitas · [EQUIPOS]
⏱ 4417s–4448s · Pantalla en demo: —

**Eq:** preguntan cuántos biométricos faltan. **E:** siete, los de Perfume Factory (cuenta confusa: "18 menos 2", sin contexto claro). La migración se haría esta semana: Ezequiel pasa el lunes por dos sedes y el martes por otra, como ya hicieron antes. [inaudible parcial en nombres de sedes]

## S51 — Total de biométricos y empresas sin equipos · [EQUIPOS]
⏱ 4440s–4535s · Pantalla en demo: —

**E:** el total ronda 24 o 25 biométricos. Hay empresas sin biométricos, como American World, que espera a que se consolide la nómina porque hay una migración de trabajadores hacia esa empresa. Tampoco tienen Nueva Esparta, Simón Díaz ni las dos Maracaná. Le gustaría ver cómo lograr que al menos Simón Díaz pudiera marcar. En esas empresas pagan, pero atrasado, y las inasistencias se justifican con excusas (se fue la luz, cansancio, etc.). **Eq:** pregunta si preferirían seguir trabajando con biométricos.

## S52 — Por qué algunas empresas no usan biométrico; nóminas planas que ALCO varía · [TRANSVERSAL]
⏱ 4535s–4630s · Pantalla en demo: —

**E:** el biométrico es práctico porque evita cargar la asistencia a mano, pero hay empresas, sobre todo de dueños portugueses con restaurantes y pollerías, que no lo quieren y prefieren pagar sin marcaje. Para ellos la nómina es "plana" en su mente, pero ALCO la varía: si alguien trabaja de lunes a viernes de noche, le agregan bono nocturno a unos y un domingo a otros, para que los recibos reflejen la realidad, porque el cliente no entrega datos. A veces llegan con datos desordenados (una trabajadora que "comenzó en 2022", sin documentos). **Eq (Jesús):** pregunta si son nóminas planas o no necesariamente.

---

# Parte 13 — Casos de nómina que complican el sistema

## S53 — Nómina paralela: dos nóminas por una misma sede · [NÓMINA]
⏱ 4628s–4770s · Pantalla en demo: —

**E:** hay empresas, por ejemplo Cleveland (nombre por confirmar), con una nómina oficial de unos 20 trabajadores y otra paralela con 40 y tantos. Antes el cliente pagaba sin recibos y ALCO empezó a ordenar y a hacerle recibos a la paralela. Hoy ALCO tiene que hacer dos nóminas para la misma sede: una para efectos parafiscales y otra paralela. Ya documentaron los recibos, pero quieren llevarlo todo ordenado en enero, porque no pueden tener información dispersa. Ezequiel lo cita como caso clásico.

## S54 — Sueldo fijo "todo incluido" y parámetro de ticket de alimentación (Orión y Farmalido) · [NÓMINA]
⏱ 4770s–5006s · Pantalla en demo: —

**E:** en Orión y en las Farmalido el dueño quiere que el trabajador gane un total fijo (por ejemplo 400 dólares) y que ahí entre todo: domingos, feriados, nocturno, extras. Antes ponían un salario nominal bajo en bolívares y pagaban el resto por fuera. Ahora ALCO emite el recibo conforme al marcaje (recargo de domingo, extras, bono nocturno), pero en la práctica el trabajador no gana más del total pactado, así que es solo nominal.
Para cuadrarlo ponen parámetros de ticket de alimentación y de subsidio de transporte: por ejemplo un ticket de 120 dividido en 60 y 60, un salario base (ejemplo genérico: 85 dólares) y el transporte como lo restante hasta el total. La cuenta es al revés: se calcula lo trabajado y lo demás se distribuye entre ticket y transporte, de modo que el total siga siendo 400 aunque una quincena salga 200 y otra 215. Es un requerimiento firme del dueño de Farmalido y es rígido.
**Eq:** confirma que entiende la lógica ("es un requerimiento sólido").

> Nota de contraste: el alcance de Fase 1 excluye el cálculo de nómina (`docs/01-requirements.md`); este caso es del sistema de nómina futuro, no de la asistencia actual.

## S55 — Días y horas extra que el cliente pide pagar aparte del monto fijo · [NÓMINA]
⏱ 5006s–5130s · Pantalla en demo: —

**E:** otro dueño pide que si el mes tiene 31 días se pague un día más, o que se agreguen las horas extra. Ezequiel genera la nómina, ve el monto en bolívares de las horas extra, lo convierte a dólares y lo suma (por ejemplo, 200 pasa a 201). Los domingos todavía no los tratan así. Quiere fijar parámetros para no hacerlo a mano. Una empresa hermana de Farmalido (El Castillo, unas 10 personas) ya aceptó reconocer la incidencia; el dueño de Farmalido exige control de lo que se paga.

## S56 — Cuello de botella: pasar nómina a Excel y de vuelta al sistema · [NÓMINA]
⏱ 5095s–5201s · Pantalla en demo: —

**E:** el proceso actual es generar la nómina en el sistema, vaciar los resultados a un Excel, calcular el ticket (nómina menos ticket = bono de transporte para llegar al total), imprimirlo y pasarlo de vuelta al sistema para los bonos. Es el mayor cuello de botella. Además los decimales de Excel no cuadran con los del sistema (con fórmula o con valor da distinto) y puede perder 5 o 6 horas buscando dónde no cuadra. Quiere optimizar el ida y vuelta.

## S57 — Automatizar con buenos parámetros y sumar IA con cuidado · [TRANSVERSAL]
⏱ 5201s–5250s · Pantalla en demo: —

**Eq:** se puede automatizar mucho con buenos parámetros, sin IA, e integrar la IA junto con esos parámetros. La IA también comete errores si no se parametriza bien, pero hay negocios grandes que la usan de forma confiable. **E:** de acuerdo, el problema es complejo pero se puede hacer.

(En 4637–4660 Ezequiel mencionó que un sistema inteligente que reciba imágenes les ahorraría trabajo para cargar datos; no se desarrolla.)

## S58 — Límite de carga: cuántas nóminas lleva cada analista · [NÓMINA]
⏱ 5250s–5300s · Pantalla en demo: —

**E:** hay un tope: no pueden tomar más nóminas sin automatizar. Él lleva unas 8 (4 Farmalido de las 6 tiendas, Orión que es la más pesada, Ariel Camejo, Humboldt, American World); Yamilé lleva unas 10 (Simón Díaz, Maracaná, Metaflar, Ilustre, Perfume Factory, entre otras). [nombres parcialmente inaudibles]

## S59 — Proporción de empresas con biométrico y tipo de nómina · [TRANSVERSAL]
⏱ 5296s–5345s · Pantalla en demo: —

**E:** cerca del 90 % de las empresas son con biométricos. Las que no: Nueva Esparta y dos de Maracaná (más una cuarta, Simón Díaz, que es por horario, no plana). Maracaná y Nueva Esparta son nóminas "planas" que ALCO varía. A ALCO le gustaría que todas pasaran a biométrico.

## S60 — Cuando hay buen marcaje Galepso lee el biométrico y sale limpio; cuando no, es un desastre · [NÓMINA]
⏱ 5343s–5440s · Pantalla en demo: —

**E:** con marcaje perfecto (por ejemplo la panadería de El Castillo, unas 12 trabajadoras, sin permisos ni reposos), Galepso lee el biométrico de una vez y el bono nocturno y extras salen bien; Olavi (nombre por confirmar) lo pasa casi sin intervención. El problema es cuando no marcan bien, que se vuelve un desorden. En Humboldt también hay buen marcaje y los desajustes son por cortes de luz; ahí la política es que quien no marque no cobra, porque ALCO lleva más la parte financiera.

> Nota de contraste: dice que Galepso "lee el biométrico"; hoy en Fase 1 la asistencia se exporta desde el sistema para cargarla a Galepso (`docs/11`). Por confirmar cómo ocurre esa lectura en la práctica.

## S61 — Docentes del colegio Ilustre: solo marcan entrada · [EQUIPOS]
⏱ 5440s–5545s · Pantalla en demo: —

**E:** en el colegio Ilustre (nombre por confirmar), la gerencia es flexible y los profesores solo marcan la entrada, porque salen por otra puerta y caminarían varias cuadras dentro del colegio para marcar la salida. Trabajan medio turno. (Siguen opiniones personales sobre los docentes y el trabajo, descartadas.)

---

# Parte 14 — Cómo trabajarán juntos y segunda fase

## S62 — Flexibilidad del sistema y familiaridad para el equipo de ALCO · [TRANSVERSAL]
⏱ 5565s–5626s · Pantalla en demo: —

**Eq:** necesitan entender todos esos casos para ir puliendo reglas. Invitan a ALCO a ir probando a medida que avanzan y a decir qué no funciona. La idea, como dijo Jesús al inicio, es no cambiarles del todo el sistema al que ya están acostumbrados: se puede mejorar, pero que sea bastante parecido para que lo adopten.

## S63 — Segunda fase: contrapropuesta en curso · [COMERCIAL]
⏱ 5626s–5660s · Pantalla en demo: —

**E:** pregunta si van a empezar la segunda fase. **Eq:** ALCO les envió una contrapropuesta; aún no la han discutido a fondo. Ambas partes sienten que están muy cerca.

## S64 — Caso de otro cliente de Ezequiel: ecosistema de robots y fuga de información · (contexto)
⏱ 5660s–5750s · Pantalla en demo: —

(contexto) **E:** cuenta que un dueño de Farmalido mandó hacer un ecosistema general con unos 20 robots que manejan inventario, pedidos y proveedores; una empleada pasó información a otra farmacia y el dueño se quejó de que le costó caro. Ezequiel prefiere no tratar eso ahora porque es tema comercial.

## S65 — Presentación del equipo de La DevHouse · (contexto)
⏱ 5750s–5995s · Pantalla en demo: —

(contexto) **E** pregunta quiénes son: cuatro personas; dos ingenieros (uno de ingeniería técnica y otra industrial). **Eq (Eibar):** trabajaron años en una empresa de Estados Unidos haciendo sistemas y páginas web; dos de las integrantes vienen de gerencia de Mercasur (tienda) y aportan la visión del negocio. Están terminando un sistema administrativo para una carnicería, con facturación digital aún no implementada. Aunque no saben mucho de nómina, entienden la flexibilidad de horarios y rotaciones por haberlo vivido; planean participar más en esa parte. Las dos integrantes son hermanas.

---

# Parte 15 — Casos de personal y petición de ajuste en asistencia

## S66 — Homónimos y empleado en la nómina de otra empresa del mismo dueño · [TRANSVERSAL]
⏱ 5995s–6100s · Pantalla en demo: —

**E:** hay dos hermanos con nombres casi idénticos (variantes de "John Alejandro") y números distintos, y los confundieron. Además un empleado trabaja en una tienda del grupo (librería Clip) pero estaba en la nómina de Farmalido, porque la dueña quería ayudarlo a sacar un certificado de aprendiz de farmacia. Para la nómina de Clip, la analista pedía su asistencia al biométrico de Farmalido. Hace unos 15 días pidieron pasarlo a la nómina de la librería.

> Nota de contraste: esto implica una persona con asistencia en una empresa y nómina en otra; el modelo actual asigna cada persona a una empresa/sede (`docs/10`). Por verificar.

(Entre 6100 y 6250: tangente sobre farmacias de Maracaibo y locales; descartada.)

## S67 — Búsqueda de asistencia por trabajador · [PANEL]
⏱ 6256s–6312s · Pantalla en demo: Asistencia

**Eq:** pregunta si tienen dudas sobre el sistema. **E:** no, ya lo entendió. Del biométrico usan sobre todo bajar la asistencia cada quincena o cuando un cliente se la pide durante el mes; por eso pidió el filtro por trabajador. Las métricas las sacan con la nómina. **Eq:** lo agregan este fin de semana y avisan cuando esté listo.

## S68 — Cierre: pendiente hablar de las propuestas · [COMERCIAL]
⏱ 6314s–6328s · Pantalla en demo: —

**Eq:** queda pendiente hablar de las propuestas. **E:** de acuerdo.
