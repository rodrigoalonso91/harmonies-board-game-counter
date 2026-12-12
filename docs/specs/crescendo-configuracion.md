# Nueva partida con Harmonies Crescendo

Propuesta de experiencia móvil · [Plan de integración](harmonies-crescendo.md)

## La mesa ya terminó de jugar

Quien abre la app tiene delante los tableros y las cartas. Debe poder reconocer la cara por su letra, marcar lo que usaron y empezar a contar. El resto de la mesa comparte esa selección.

## Recorrido

Mantener la pantalla actual de Nueva partida, su encabezado, el logo y el idioma. Ampliar el selector de cara existente cuando se despliegue Crescendo. Actualizar la explicación que solo contempla A y B.

- **Jugadores.** De 1 a 4, con 2 preseleccionados. Mostrar nombres genéricos y un enlace «Editar nombres» que despliega los campos opcionales. No abrir el teclado al entrar. Conservar los nombres escritos si se reduce y vuelve a aumentar la cantidad antes de empezar.
- **Tablero.** Elegir una sola cara. Mostrar debajo una frase que cambia con la selección. La letra coincide con la impresa en el tablero. Elegir otra cara conserva los jugadores y los módulos.
- **Módulos.** Se puede marcar cualquier combinación, incluso dejar todo apagado. Cada fila completa es pulsable. Activar Susurros con Espíritus apagado es válido.
- **Empezar a puntuar.** Abrir la planilla del primer jugador con lo que se ve en pantalla. Evitar una confirmación adicional. Con los valores iniciales se puede empezar con un toque.

### Ayudas del tablero

| Opción | Texto al seleccionarla |
|---|---|
| A · Río | Contá el río más largo. |
| B · Islas | Cada isla vale 5 puntos. |
| C · Edificios | Cada edificio con 4 o más colores vecinos vale 8 puntos. El agua se cuenta como río. |
| D · Riego | Revisá los espacios secos antes de contar árboles y campos. El agua se cuenta como río. |

### Inicio rápido

Hoy «Empezar rápido» ignora los nombres y la cara elegida. Con los nuevos módulos podría descartar aún más decisiones. Proponemos unificarlo con «Empezar a puntuar». La combinación inicial mantiene dos jugadores, cara A y Espíritus activo. Al cambiar cualquier opción, el mismo botón usa la configuración visible. Mantenerlo al alcance del pulgar al pie de la pantalla sin tapar el último campo ni el teclado.

## Alcance visual aprobado

La aplicación actual es la referencia visual. Conservar sus componentes, tipografía, colores, fondos, espaciados y estados de selección. Los únicos recursos gráficos nuevos son los iconos de Santuarios y Susurros. La maqueta previa queda descartada como guía de estilos.

Los bocetos siguientes describen opciones y comportamiento. No fijan la posición de los controles existentes. Al desplegar Crescendo aparecen C y D en el selector de cara y los dos módulos en el bloque desplegable. La selección inicial se mantiene hasta que el usuario la cambie.

## Boceto en celular

Al entrar, el juego base está listo para puntuar.

```text
Harmonies                       ES ▾
Nueva partida

Jugadores              Editar nombres
 [ 1 ]   [✓ 2 ]   [ 3 ]   [ 4 ]

¿Qué cara usaron?
 (●) A  Río          ( ) B  Islas
 Contá el río más largo.

 [✓] Espíritus de la Naturaleza

 ▸ Crescendo
   Caras C y D, Santuarios y Susurros

       [ Empezar a puntuar ]
```

Al tocar «Crescendo», ampliar el mismo selector de cara y revelar los dos módulos nuevos. Ejemplo con B y Santuarios, sin Espíritus.

```text
¿Qué cara usaron?
 ( ) A  Río          (●) B  Islas
 ( ) C  Edificios    ( ) D  Riego
 Cada isla vale 5 puntos.

 [ ] Espíritus de la Naturaleza

 ▾ Crescendo
   [✓] Santuarios
   [ ] Susurros

       [ Empezar a puntuar ]
```

- Abrir o cerrar el bloque solo cambia la vista. Al abrirlo, anunciar que C y D están disponibles y mantener el selector a la vista. Las cuatro caras forman un único grupo.
- Si se pliega con C o D elegida, mantener visible esa cara seleccionada junto a A y B. Para ver la otra cara de Crescendo, volver a desplegar. Si se vuelve a A o B con el bloque cerrado, ocultar las dos caras adicionales.
- El bloque plegado resume las opciones activas, por ejemplo «Crescendo · Cara D y Susurros». Si no hay ninguna, recuperar la descripción inicial. Ninguna selección se pierde al plegar.

## Corregir módulos durante el recuento

**Decisión aprobada.** En ambos modos de carga, «Editar módulos» permite corregir la selección para toda la mesa sin reiniciar la partida. Se abre desde el resumen y muestra los tres módulos con las acciones «Cancelar» y «Guardar cambios».

- Activar un módulo agrega sus campos. Si nunca se usó, arrancan en cero.
- Al desactivar uno con puntos, avisar antes de guardar. Por ejemplo, «Los puntos de Susurros dejarán de contar para todos. Si volvés a activarlo, recuperás lo cargado». Conservar esas cantidades también al reanudar. Limpiarlas al reiniciar la hoja o jugar una revancha.
- Al guardar, actualizar totales, resultados y pasos. Mantener la categoría actual por su nombre interno. Si desaparece, ir a la siguiente disponible o, si era la última, a la anterior. Cancelar deja todo intacto.

## Continuidad de la partida

- **Al puntuar y reanudar**, mostrar la cara y los módulos activos en texto, por ejemplo «Cara B · Islas» y «Santuarios». Si no hay módulos, mostrar «Sin módulos». El resumen se mantiene al cambiar el modo de carga.
- **Al cambiar de cara**, indicar el efecto para todos antes de borrar datos. Por ejemplo, de C a D con datos cargados, «Vas a tener que volver a contar edificios, árboles y campos para todos. Se conserva el río». Ofrecer «Cancelar» y «Cambiar a D». Aplicar las reglas de conservación del plan.
- **Revancha** mantiene jugadores, nombres, cara, módulos y modo de carga. Reinicia todas las cantidades según la cara elegida.
- **Nueva partida** vuelve a los valores iniciales. Si hay una partida guardada, pedir confirmación antes de descartarla.

## Diseño y revisión

Comparar la pantalla con la versión actual en el mismo dispositivo. Verificar que los controles existentes conserven su apariencia y que las nuevas opciones sigan las convenciones del proyecto.

Dar protagonismo a las letras del tablero. Una marca de selección y el nombre de la cara permiten reconocerla sin depender del color. Usar controles de al menos 44 × 44 px y foco visible. Verificar a 320 y 390 px de ancho, con texto ampliado, teclado abierto y traducciones en inglés y francés. Permitir que los nombres largos ocupen dos líneas.

## Pruebas con una mesa

1. Abrir la app sin partida guardada y empezar con un toque. Verificar dos jugadores, A y Espíritus.
2. Elegir B, apagar Espíritus y activar solo Santuarios. Verificar islas y un único módulo en la planilla.
3. Elegir D sin módulos. Verificar río, ayudas de riego y diez pasos por categoría.
4. Elegir cuatro jugadores, personalizar los nombres y activar los tres módulos. Verificar catorce pasos, recargar y comprobar el resumen. Jugar una revancha sin volver a configurar la mesa.
5. Desplegar Crescendo, elegir D y Susurros, plegar y empezar. Comprobar que D y Susurros se mantienen visibles y activos.
6. Agregar Susurros después de cargar árboles y montañas. Verificar que los datos anteriores no cambian. Cargar un Susurro solo y uno acompañado. Desactivar el módulo y comprobar que el total baja 7 puntos. Recargar la página, reanudar y reactivar Susurros. Verificar que vuelven ambas cantidades y los 7 puntos.
