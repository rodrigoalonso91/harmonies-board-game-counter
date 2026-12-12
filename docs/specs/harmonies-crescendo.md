# Plan de integración de Harmonies Crescendo

Plan · 12 de diciembre de 2026 · [Especificación técnica](harmonies-crescendo-tecnica.md) · Sin implementación

## Objetivo

Puntuar de 1 a 4 jugadores con cualquier combinación válida de tablero y módulos, tanto por jugador como por categoría. Mantener la carga manual. Quien cuenta verifica las condiciones en el tablero físico y la app calcula los puntos a partir de cantidades válidas. Quedan fuera la simulación de turnos, el reconocimiento de patrones y la digitalización del tablero.

## 1. Configurar la partida

Mantener los estilos actuales de la app. Integrar la estructura desplegable de Crescendo y los iconos aprobados de Santuarios y Susurros sin rediseñar la pantalla.

En la preparación, separar la elección de cara de la selección de módulos. La configuración es común a todos los jugadores. Mostrar primero el juego base y desplegar las opciones adicionales al tocar Crescendo. Ver [experiencia de configuración y bocetos](crescendo-configuracion.md).

| Control | Opciones | Comportamiento propuesto |
|---|---|---|
| Cara | A · Río, B · Islas, C · Edificios, D · Riego | Una sola opción. Identificar C y D como parte de Crescendo. |
| Módulos | Espíritus de la Naturaleza, Santuarios, Susurros | Tres interruptores independientes. Identificar los dos últimos como parte de Crescendo. |
| Inicio rápido | Dos jugadores sin nombre, cara A | Propuesta de un único botón «Empezar a puntuar» que respete la configuración visible. |

Para una partida nueva, proponer los mismos valores iniciales que en el inicio rápido. Permitir desactivar Espíritus. Elegir C o D no activa módulos adicionales. Las cuatro caras y los ocho conjuntos de módulos dan **32 configuraciones**.

Conservar el cambio de cara con confirmación durante la carga. Mostrar la configuración activa al puntuar y al reanudar. En ambos modos de carga, permitir editar los módulos para toda la mesa. Al desactivar un módulo, excluir sus puntos del total y conservar las cantidades guardadas, incluso al reanudar. Al reactivarlo, recuperar las cantidades y recalcular los totales.

**Criterio de aceptación.** Se puede iniciar, por ejemplo, B con Santuarios solamente, D sin módulos y A con los tres. Ninguna combinación obliga a cargar un módulo inactivo.

## 2. Preparar el modelo y la recuperación de partidas

- Ampliar la cara de la sesión y guardar los tres módulos elegidos. Agregar a cada hoja tres cantidades enteras no negativas, inicialmente en cero. Guardar las cantidades y derivar los subtotales al calcular.
- Mantener los datos de las partidas A/B anteriores. Si faltan las opciones, activar Espíritus, desactivar Santuarios y Susurros e inicializar sus cantidades en cero. Conservar nombres, puntajes, jugador, modo, paso y estado de la partida. Aplicar la compatibilidad antes de descartar una sesión por versión.
- Al agregar un jugador o reiniciar una hoja, respetar la configuración común. Solo B comienza con una isla. A, C y D comienzan con río de longitud cero.
- Al cambiar de cara, conservar el río entre A, C y D. Al pasar de río a islas o viceversa, restablecer el agua según la cara de destino. Si se entra o sale de C, pedir revisar edificios. Si se entra o sale de D, pedir revisar árboles y campos. Mostrar antes de confirmar qué cantidades perderían validez. Propuesta para evitar puntajes incorrectos, poner en cero solo los conteos afectados y conservar el resto. Cancelar mantiene todo intacto.

**Criterio de aceptación.** Una partida anterior con puntos de Espíritu se reanuda con el mismo total y paso. Una partida nueva conserva la configuración y las cantidades después de recargar.

## 3. Centralizar el cálculo y las ayudas

Usar las mismas reglas para las dos vistas de carga, el resumen de reanudación, los totales y la clasificación. Mantener separados paisajes, animales, espíritus, santuarios y susurros. Un módulo desactivado aporta cero, aunque existan datos guardados.

| Cara | Agua | Árboles por altura 1 / 2 / 3 | Cada campo válido | Cada edificio válido |
|---|---|---|---|---|
| A | Río | 1 / 3 / 7 | 5 | 5 con 3 o más colores |
| B | Islas | 1 / 3 / 7 | 5 | 5 con 3 o más colores |
| C | Río | 1 / 3 / 7 | 5 | 8 con 4 o más colores |
| D | Río | 2 / 4 / 9 | 6 | 5 con 3 o más colores |

Las montañas mantienen sus reglas. En C, contar colores distintos de las fichas superiores vecinas, incluido el rojo. En D, el agua adyacente vuelve normal un espacio seco. Contar solo árboles en espacios normales. Un grupo conectado de dos o más fichas amarillas puntúa una vez si al menos una está en un espacio normal.

| Cantidad que carga el jugador | Cálculo |
|---|---|
| Coincidencias de todos los santuarios completados | 3 por coincidencia |
| Susurros solos | 2 por espacio |
| Susurros con Animal o Espíritu | 5 por espacio en total |

**Santuarios.** Usar un único contador acumulado por jugador en ambos modos de carga. Mostrar «Coincidencias de color» y la ayuda «Por cada santuario completado, sumá 1 por cada espacio vecino cuya ficha superior sea de uno de sus dos colores». Si un espacio cumple la condición para dos santuarios, cuenta una vez para cada uno. El límite de seis vecinos corresponde a cada santuario. El contador acumulado puede superar seis.

Un santuario incompleto no puntúa por sí mismo ni penaliza. Los santuarios quedan fuera de los paisajes ordinarios, pero su ficha superior cuenta para edificios y santuarios vecinos, incluso si están incompletos.

**Susurros.** Usar dos contadores por jugador en ambos modos de carga, «Susurros solos» y «Susurros acompañados». Mostrar un único subtotal de Susurros. Contar cada espacio ocupado una sola vez. Los cubos que quedan en cartas no suman ni penalizan. Si Espíritus está apagado, la ayuda solo menciona la combinación con Animal. Los santuarios admiten únicamente cubos de Animal.

**Criterio de aceptación.** Los ejemplos de la sección 5 producen los mismos subtotales en todas las pantallas.

## 4. Adaptar la experiencia de carga y los resultados

1. **Por jugador.** Actualizar las ayudas y los valores por cara, habilitar solo el agua correspondiente y mostrar las secciones activas con su subtotal. Mantener la entrada manual de puntos de animales y espíritus.
2. **Por categoría.** Reemplazar los 11 pasos fijos por una lista con 10 pasos comunes y, en este orden, uno de Espíritus, uno de Santuarios y dos de Susurros cuando correspondan. Derivar el progreso, los límites de navegación y el último paso de la lista real. Al reanudar, ajustar cualquier índice inválido.
3. **Resultados.** Usar el mismo desglose en la planilla y en la tabla final. Mostrar los módulos activos aunque valgan cero. Mantener el criterio actual de empates y permitir volver a corregir puntajes.
4. **Idiomas y accesibilidad.** Actualizar español, inglés y francés, incluidos textos que hoy solo mencionan A/B. Verificar en móvil que se puedan leer las cuatro caras, las ayudas y el progreso. Usar nombres visibles y controles operables con teclado.

**Criterio de aceptación.** Alternar modos conserva lo cargado. El recorrido tiene 10 pasos sin módulos, 11 en una sesión anterior y 14 con todos activos. Se puede finalizar desde el último paso de cada variante.

## 5. Verificar antes de publicar

| Caso | Resultado esperado |
|---|---|
| A y B, mismas hojas que antes de la actualización | Totales y clasificación idénticos |
| C con un edificio rodeado de tres colores y otro de cuatro | Solo el segundo es válido, 8 puntos |
| D con un árbol normal de cada altura y otro seco | 15 puntos por árboles |
| D con un campo mixto y otro enteramente seco | 6 puntos por campos |
| Dos santuarios completados con 4 y 3 coincidencias y uno incompleto | 21 puntos |
| Tres susurros solos y dos acompañados | 16 puntos |
| D con los ejemplos anteriores, 10 de animales, 4 de Espíritu y el resto en cero | 15 + 6 + 21 + 16 + 10 + 4 = 72 puntos |
| Módulos apagados con cantidades residuales guardadas | Sin filas ni puntos de esos módulos |

Ejecutar `pnpm test` con Node 24 o superior para verificar cálculos, composición de pasos para las 32 configuraciones y recuperación de sesiones anteriores.

En desarrollo, probar con uno y cuatro jugadores, alternar modos, agregar un jugador, reiniciar una hoja, cancelar y confirmar cambios de cara, recargar en el último paso y corregir resultados. Ejecutar `pnpm lint` y `pnpm build` al implementar.

## Orden de entrega

1. Modelo, compatibilidad con partidas anteriores y cálculo, con casos de referencia.
2. Configuración y caras C/D en ambos modos, con ayudas y traducciones.
3. Santuarios y Susurros, selección de módulos, navegación dinámica y desglose final. Habilitar cada opción al completar su recorrido de principio a fin.
4. Verificación integral y revisión móvil en los tres idiomas.

## Fuentes

La [presentación oficial de Libellud](https://www.libellud.com/game/harmonies-crescendo/) confirma la independencia de los módulos. El [reglamento en español](https://cdn.svc.asmodee.net/production-libelludv2/uploads/2026/08/HC_RULES_ES_compressed.pdf) detalla las combinaciones en las páginas 2–3, Santuarios en 4–7, caras C/D en 8–9 y Susurros en 10–12. Los valores iniciales, la carga acumulada y el tratamiento de correcciones son decisiones de diseño de la app.
