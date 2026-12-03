# Reunión 4 con Ezequiel — resumen

20 de noviembre de 2026 · 1 h 45 min · presencial · Ezequiel Alvarado y una persona de ALCO que opera
la nómina, con el equipo de La DevHouse (Eibar, Jesús). El detalle con referencias está en
[`03-hallazgos.md`](./03-hallazgos.md) y la lista de trabajo en [`05-punch-list.md`](./05-punch-list.md).

## De qué se trató

Fue una demostración del sistema de punta a punta: conectar un biométrico, crear empresas y sedes,
limpiar los usuarios de un equipo que ya no son empleados, ver la asistencia y configurar horarios.
Ezequiel validó casi todo lo que vio. Pidió sobre todo poder **sacar la asistencia de un solo
trabajador**, que es lo que más le piden sus clientes durante el mes y al liquidar a alguien. El equipo
se comprometió a tenerlo ese fin de semana. La segunda mitad la dedicó a contar los casos de nómina que
hoy resuelve a mano con Excel y Galepso: turnos que pasan de la medianoche, traslados entre tiendas de un
mismo grupo, sueldos fijos "todo incluido" y nóminas paralelas. Ezequiel dejó una idea clara: "no me
tengo que adaptar a ti, te adaptas a mí". ALCO no puede imponer formatos a sus clientes, así que el
sistema tiene que absorber lo que llegue.

## Los temas

**1. Asistencia de un trabajador.** Hoy, para mandar la asistencia de una persona, bajan la de toda la
empresa, la ordenan en Excel y recortan. Pidió un filtro por trabajador en la asistencia de la empresa
y poder descargar lo que ya se ve en la ficha del empleado. Pidió además filtros más completos en la
tabla del día (por estado, por horas extra). El equipo prometió el filtro por trabajador para el fin de
semana siguiente.

**2. Usuarios del equipo que ya no trabajan.** Se mostró la lista de usuarios del equipo que no son
empleados (en un equipo de Orión, 33 de 100) y cómo borrarlos uno por uno desde el panel, con
confirmación. Le gustó y pidió un buscador en esa lista. Se confirmó que el sistema solo borra solo a
quienes son empleados registrados; los demás IDs no los toca.

**3. Turnos que pasan de la medianoche.** En Orión hay gente que sale a la una o dos de la mañana, y
Galepso nunca lo resolvió. Propuso que cada empresa pueda definir dónde termina su día, por ejemplo a
las 26 horas, o que la jornada empiece a las 3 o 4 de la mañana. El equipo explicó que con un turno
nocturno cargado el sistema ya lo maneja, y que hay que hacerlo más inteligente para los casos sin
horario.

**4. Horarios.** Las empresas mandan el horario dos o tres días antes de la nómina y nunca es el real,
porque la operación cambia todos los días. ALCO no va a cargar horarios a mano. Solo le sirve si el
sistema lee la foto o el Excel que manda el cliente, y eso es útil sobre todo en los colegios, donde el
horario es estable. El equipo pidió muestras de los formatos que mandan las empresas. Ezequiel validó
las tolerancias, la regla de ausencia y los turnos.

**5. Grupos de empresas y traslados.** En Farmalido (seis tiendas) la gente se mueve de una tienda a
otra y a veces nadie avisa. Ezequiel quiere que el trabajador pueda marcar en cualquier tienda del grupo
y que en la asistencia se resalte dónde marcó. ALCO aplica los cambios de empresa al inicio del mes
siguiente por los parafiscales. Mirando a la nómina, pidió ver el historial de salarios de una persona
en todas las empresas del grupo, porque hoy no puede calcular las utilidades de quien pasó por tres
tiendas en el año.

**6. Casos de nómina para la próxima fase.** Nóminas paralelas, sueldo fijo pactado en el que el ticket
y el transporte se calculan al revés para llegar al total, días u horas extra que el dueño paga aparte,
constancias de trabajo generadas con el salario, y el ida y vuelta entre Galepso y Excel, que le cuesta
horas por decimales que no cuadran. Ezequiel lleva unas 8 nóminas y Yamilé unas 10: no pueden tomar más
sin automatizar.

**7. Equipos.** Faltan unos 7 biométricos por migrar (Perfume Factory), de un total de 24 o 25.
Ezequiel iba a visitar las sedes el lunes y el martes siguientes. Quiere probar el equipo facial en la
panadería y el restaurante, donde la huella falla por manos sucias o guantes. Algunas empresas no tienen
biométrico (Simón Díaz, Maracaná, Nueva Esparta, American World) y le gustaría que lo tuvieran. Pidió un
video tutorial para que su personal sepa conectar y migrar un equipo.

## Lo que se decidió

- El sistema solo borra solo a los usuarios que son empleados registrados. Los demás se borran a mano
  desde el panel.
- El equipo pertenece a la sede, y una sede puede tener varios equipos.
- Repetidas a menos de 3 minutos cuentan como una sola. Con más de dos marcaciones en el día, cuentan la
  primera y la última.
- Cargar horarios desde archivo queda para más adelante y depende de que el sistema lea los formatos
  del cliente.
- El cambio de empresa de un trabajador se aplica al inicio del mes siguiente (práctica de ALCO).

## Lo que queda pendiente

- **De Ezequiel:** muestras de horarios tal como los mandan las empresas. Las fechas de visita para
  migrar los equipos que faltan. Hablar de las propuestas comerciales de la segunda fase.
- **Del equipo:** filtro de asistencia por trabajador (prometido para el fin de semana del 21 y 22 de
  noviembre). Buscador en los usuarios del equipo. Descargar la asistencia desde la ficha del empleado.
  Resaltar las marcaciones hechas en otra sede del grupo. Resolver los turnos que pasan de la
  medianoche sin horario. El video tutorial. Responder la propuesta de la segunda fase.

Referencias: hallazgos `H-01…H-45` en [`03-hallazgos.md`](./03-hallazgos.md); prioridades y
preguntas en [`05-punch-list.md`](./05-punch-list.md).
