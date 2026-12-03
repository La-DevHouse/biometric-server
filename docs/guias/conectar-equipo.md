# Cómo conectar un biométrico al sistema

Guía para el personal de Grupo ALCO. Sirve para un equipo nuevo y para uno que se pasa desde
Adempiere. Toma unos 10 minutos por equipo. Necesita:

- Estar frente al equipo, con su clave de administrador si la tiene.
- Que el equipo tenga internet en la sede (cable de red conectado).
- Una cuenta de **administrador** en el panel, para asignar el equipo y limpiar sus usuarios.
- La **IP y el puerto del servidor**. Se los entrega La DevHouse. No los publique ni los mande por
  grupos: cualquiera que los tenga puede apuntar un equipo al sistema.

> **Antes de cambiar la IP de un equipo, confirme con La DevHouse que es la definitiva.** La IP queda
> grabada en el equipo y no se puede cambiar a distancia: si cambia después, hay que volver a la sede.

## Parte 1 — En el equipo

Los menús pueden estar en inglés o en español según el modelo. Se navega con las flechas y se
confirma cada campo con **OK**.

1. Entre al menú del equipo y vaya a **Comunicación** (`Comm Set`) → **TCP/IP**.
2. En **Modo de red** (`Net Mode`), elija **Internet**.
   **Es el paso que más se olvida.** En `Local` el equipo ignora la IP del servidor y nunca aparece en
   el sistema, aunque todo lo demás esté bien.
3. En **Servidor** (`Server Set`):
   - **IP:** la IP del servidor. Si el equipo la muestra con ceros a la izquierda, como `002.028…`, es
     normal.
   - **Puerto:** el puerto del servidor. No es el puerto propio del equipo (por ejemplo, 5005), que
     no se toca.
   - **DNS:** desactivado.
4. Guarde y salga del menú.
5. **Si es un equipo facial: no le cambie el nombre desde el teclado.** El sistema lo reconoce por ese
   nombre, que de fábrica es su número de serie.

No hace falta poner la hora: el sistema la corrige sola cuando el equipo se conecta.

## Parte 2 — En el panel

1. Entre a **Equipos**. En uno o dos minutos el equipo aparece en la lista, **sin nombre** y
   **pendiente de asignar**, con su número de serie. Compárelo con el de la etiqueta del equipo para
   asegurarse de que es el suyo.
2. Ábralo y use **Asignar a sede**: elija la empresa y la sede donde está físicamente. Si la empresa
   no existe todavía, créela primero en **Empresas**, subiendo el RIF.
3. Póngale un nombre que se entienda, por ejemplo "Farmalido Araure — entrada".
4. Desde ese momento el sistema:
   - **Copia** al equipo a todos los empleados de la empresa (y del grupo, si el grupo comparte
     empleados), con hasta dos huellas por persona.
   - **Trae** las marcaciones que el equipo tenga guardadas. Con muchas marcaciones el equipo es lento
     y puede tardar uno o dos días en ponerse al día.

   El avance se ve en **Procesando**, abajo a la derecha de la pantalla.

## Parte 3 — Limpiar los usuarios que ya no trabajan

Al pasar un equipo desde Adempiere suelen quedar personas que ya no son empleados. El sistema **no
las borra solo**: borra únicamente a quienes reconoce como empleados registrados.

1. En el equipo, abra la pestaña **Usuarios**.
2. En **Mostrar**, elija **Solo sin empleado**. Son los IDs que no son la cédula de ningún empleado
   registrado.
3. Revise cada uno. El buscador encuentra por nombre o por ID.
   - **Ya no trabaja:** **Eliminar usuario** (ícono de la papelera) y confirme. El equipo recibe la orden en unos segundos.
   - **Sí trabaja, pero quedó con un ID que no es su cédula** (por ejemplo, un "2" porque se borró la
     cédula al enrolar): use **Cambiar ID** (ícono de la llave) y elija a la persona. Conserva sus huellas y sus
     marcaciones.
   - **Es un administrador del equipo:** déjelo.

## Si el equipo no aparece en Equipos

Revise en este orden:

1. **Modo de red** está en **Internet**, no en `Local`.
2. La **IP y el puerto** están bien escritos, número por número.
3. El equipo **tiene internet**: el cable está conectado y la red de la sede funciona.
4. Apague y encienda el equipo, y espere dos minutos.

Si sigue sin aparecer, avise a La DevHouse con el número de serie del equipo y una foto de la
pantalla de **Servidor**.

## Si es un facial y aparece con un nombre como `FK_DEV`

No lo asigne todavía. Abra el equipo en el panel y use **Corregir serial** (el ícono de la llave):
escriba el número de serie de la caja. Si hay varios faciales nuevos, conéctelos **de a uno**.
