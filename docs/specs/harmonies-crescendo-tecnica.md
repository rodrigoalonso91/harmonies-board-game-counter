# Especificación técnica de Harmonies Crescendo

**Estado** · Implementación local en verificación
**Fecha** · 12 de diciembre de 2026  
**Documentos relacionados** · [Plan y reglas](harmonies-crescendo.md) · [Experiencia de configuración](crescendo-configuracion.md)

## 1. Historia de usuario y alcance

Como anfitrión, quiero elegir el tablero y los módulos usados por la mesa, contar en cualquier orden y corregir una selección olvidada sin perder los puntajes de los jugadores.

La app procesa cantidades que la mesa valida sobre el tablero físico. Admite de 1 a 4 jugadores, una cara común y tres módulos independientes. Las cuatro caras y los ocho conjuntos de módulos dan 32 configuraciones. Se mantienen los modos por jugador y por categoría. Quedan fuera el registro de turnos, la validación espacial, el reconocimiento de hábitats y otras expansiones.

**Decisiones de producto acordadas.** Crescendo empieza plegado. Los módulos se pueden editar durante el recuento. Cada jugador carga un acumulado de coincidencias de Santuarios y dos cantidades de Susurros. Ocultar un módulo conserva sus datos.

**Propuestas técnicas.** Usar la versión 2 del guardado, conservar el índice de navegación y resolver los cambios de lista mediante identificadores estables. El tratamiento de los cambios de cara de la sección 4 es una propuesta para evitar que se reutilicen conteos incompatibles.

## 2. Contrato de datos

Mantener los tipos compartidos en `src/types`. Exponer los cambios desde los índices existentes. Los nombres siguientes definen el contrato propuesto.

| Tipo | Campo | Dominio e inicialización |
|---|---|---|
| `BoardSide` | — | A, B, C o D. Inicial A |
| `GameModules` | `natureSpirits`, `sanctuaries`, `whispers` | Booleanos independientes. Iniciales verdadero, falso, falso |
| `ScoringConfig` | `boardSide`, `modules` | Vista de esos dos campos de la sesión, sin copia persistida |
| `GameSession` | `modules` | Una selección compartida. Mantener `boardSide` en la raíz |
| `PlayerScoreSheet` | `sanctuaryMatches` | Cantidad acumulada de coincidencias, inicialmente 0 |
| `PlayerScoreSheet` | `soloWhispers`, `pairedWhispers` | Espacios con Susurro solo o acompañado, inicialmente 0 cada uno |
| `PlayerScoreSheetPatch` | Los tres campos anteriores | Opcionales e independientes. Omitir uno conserva su cantidad |
| `ScoreBreakdown` | `sanctuaries`, `whispers` | Subtotales derivados, separados de `landscapes`, `animals` y `natureSpirits` |

Los tres contadores nuevos aceptan enteros seguros no negativos. Validar en la entrada, al aplicar cambios y al leer almacenamiento. Rechazar un cambio inválido sin reemplazar el último valor válido. El contador de Santuarios admite más de seis coincidencias. Conservar la estructura actual de árboles, montañas, campos, edificios y agua.

La sesión guarda cantidades, puntos manuales de cartas y configuración. Calcular subtotales, clasificación, lista de pasos y progreso al leerlos. El estado del desplegable Crescendo y los borradores de edición pertenecen a la pantalla.

## 3. Reglas de puntuación y responsabilidades

Centralizar en `src/lib` una tabla de reglas por cara compartida por `scoring.ts`, `initial-score-sheet.ts`, `scoring-steps.ts` y las ayudas de ambas vistas. El tipo de agua debe determinar tanto la puntuación como la inicialización y los campos habilitados. Hoy la normalización considera isla cualquier cara distinta de A y la planilla solo deshabilita islas en A. Corregir ambos supuestos antes de habilitar C y D.

| Cara | Agua | Árboles de altura 1 / 2 / 3 | Campo válido | Edificio válido | Colores mínimos |
|---|---|---|---|---|---|
| A | Río | 1 / 3 / 7 | 5 | 5 | 3 |
| B | Islas | 1 / 3 / 7 | 5 | 5 | 3 |
| C | Río | 1 / 3 / 7 | 5 | 8 | 4 |
| D | Río | 2 / 4 / 9 | 6 | 5 | 3 |

- **Agua.** Conservar la tabla del río para longitudes 0 a 6 (0, 0, 2, 5, 8, 11, 15) y sumar 4 por cada unidad posterior. B da 5 por isla con mínimo una. El contador de agua inactivo queda en cero.
- **Paisajes.** Mantener el cálculo de montañas, incluidas las aisladas. En C cuentan los colores superiores distintos, incluido rojo. En D contar árboles en espacios normales y grupos de al menos dos amarillas conectadas con alguna en espacio normal. Un espacio seco con agua adyacente es normal. La mesa determina qué cantidades ingresar.
- **Santuarios.** Multiplicar `sanctuaryMatches` por 3. Por cada santuario completado, contar las fichas superiores vecinas que coincidan con uno de sus dos colores. Un mismo vecino puede contar para dos santuarios. Excluir los santuarios de paisajes ordinarios. Su ficha superior cuenta para edificios y santuarios vecinos, aun si están incompletos.
- **Susurros.** Sumar `2 × soloWhispers + 5 × pairedWhispers`. Un espacio acompañado por Animal o Espíritu se cuenta una vez. Los cubos sin colocar quedan fuera. Los santuarios solo admiten cubos de Animal.
- **Cartas.** Mantener los puntos manuales de Animales y Espíritus. Desactivar Espíritus excluye sus puntos y cambia la ayuda de Susurros para mencionar solo animales. La app desconoce qué acompañante había en cada espacio. Avisar que se revise el conteo de acompañados si hay datos, sin reclasificarlos automáticamente.

`calculateScore` recibe hoja y `ScoringConfig`. Cada módulo apagado aporta cero aunque tenga cantidades guardadas. El total suma paisajes, animales, espíritus, santuarios y susurros una sola vez. `calculateStandings` y `rankPlayers` reciben la misma configuración. Conservar empates y posiciones actuales. Actualizar los cálculos y sus dependencias en `use-active-player.ts`, además del cálculo directo de `ResumePrompt`.

## 4. Transiciones de la partida

En `game-state-reducer.ts`, `START_SESSION` recibe nombres, cara y módulos. Pasar la selección completa a `createGameSession`. En `game-session-reducer.ts`, resolver cada cambio confirmado en una única transición para todos los jugadores.

### Editar módulos

1. Abrir «Editar módulos» con una copia de la selección actual. Cancelar descarta el borrador sin escribir en la sesión.
2. Si se apaga un módulo con datos en cualquier hoja, explicar que dejará de sumar y que se puede recuperar. Mostrar el aviso antes de guardar.
3. `SET_MODULES` recibe la selección completa. Mantener las hojas, el jugador activo y el modo. Reubicar el paso según la sección 5. Guardar la misma selección no cambia la sesión.
4. Al reactivar, utilizar las cantidades conservadas, incluso después de recargar. Un módulo sin datos empieza en cero. Actualizar ambos modos, los resultados y el resumen con la misma configuración.

### Cambiar de cara

Sustituir `hasWaterProgress` por una función que determine los grupos afectados según origen y destino. Usar el mismo resultado para el aviso en `GameSessionScreen` y la aplicación de `SET_BOARD_SIDE`. Los seis pares cubren las doce direcciones.

| Transición en cualquier sentido | Grupos que vuelven al valor inicial |
|---|---|
| A ↔ B | Agua |
| A ↔ C | Edificios |
| A ↔ D | Árboles y campos |
| B ↔ C | Agua y edificios |
| B ↔ D | Agua, árboles y campos |
| C ↔ D | Edificios, árboles y campos |

Si algún jugador tiene datos distintos del valor inicial en los grupos afectados, enumerarlos y pedir confirmación antes de reemplazarlos. Cancelar conserva toda la sesión. Al confirmar, inicializar solo esos grupos según la cara de destino. Para B, una isla y río cero. Para las demás, cero en ambos contadores al salir de B. Conservar el río entre A, C y D. La misma cara no produce cambios. Mantener siempre montañas, cartas y módulos.

### Otras acciones

| Acción | Efecto |
|---|---|
| Agregar jugador | Hoja inicial según la cara común, incluidos los contadores ocultos en cero. Mantener límite de cuatro |
| Reiniciar jugador | Restaurar solo su hoja, incluidos módulos ocultos |
| Revancha | Conservar nombres, colores, cara, módulos y modo. Inicializar todas las hojas, primer jugador y primer paso |
| Volver de resultados | Recuperar la carga con su configuración y posición para poder corregir |
| Nueva partida | Tras confirmar el descarte, volver a la preparación inicial |

## 5. Lista de pasos y navegación

`getScoringSteps` recibe la configuración. Conservar el orden de los diez pasos comunes para mantener compatibles los índices guardados.

| Orden | Identificadores | Condición |
|---|---|---|
| 1–3 | `trees-green-only`, `trees-brown-green`, `trees-double-brown-green` | Siempre |
| 4–6 | `mountains-height-1`, `mountains-height-2`, `mountains-height-3` | Siempre |
| 7–8 | `field-groups`, `valid-buildings` | Siempre |
| 9 | `water-islands` en B, `water-river` en A/C/D | Siempre uno |
| 10 | `animal-points` | Siempre |
| Siguiente | `nature-spirit-points` | Espíritus |
| Siguiente | `sanctuary-matches` | Santuarios |
| Dos últimos | `solo-whispers`, `paired-whispers` | Susurros |

Eliminar la dependencia de `SCORING_STEP_COUNT` en la vista, el navegador, el reductor y la restauración. Derivar el progreso de la longitud real, entre 10 y 14. `activeStepIndex` empieza en cero. Acotar los índices enteros al rango disponible y usar cero cuando falten o no sean enteros.

Al cambiar la configuración, identificar el paso anterior antes de generar la lista nueva. Buscar su identificador en la nueva lista. Tratar río e islas como la misma posición de agua. Si el paso desaparece, elegir el siguiente habilitado en el orden de la tabla o el anterior si no queda ninguno después. Aplicar también al índice recordado en modo por jugador.

**Ejemplo.** Con los tres módulos, Susurros solos ocupa el paso 13. Al apagar Espíritus debe seguir seleccionado en el paso 12. Al apagar también Susurros, se vuelve a Santuarios en el paso 11. «Ver resultados» aparece en el último paso disponible.

## 6. Persistencia y compatibilidad

Conservar la clave `harmonies-points:session`. En `session-storage.ts`, distinguir la versión leída de la versión actual antes de ejecutar el validador final. La versión actual del repositorio es 1.

1. Leer y analizar el registro. Comprobar estructura y versión. Solo migrar registros v1 válidos con cara A/B.
2. **v1 → v2.** Activar Espíritus incluso si su total es cero. Desactivar Santuarios y Susurros. Inicializar en cero los tres contadores de cada jugador. Preservar identificadores, nombres, colores, hojas anteriores, cara, estado, jugador activo y fechas. Para partidas antiguas sin modo o índice usar por jugador y cero. Conservar los índices válidos del recorrido anterior de 11 pasos.
3. **v2.** Validar cara, tres booleanos, entre uno y cuatro jugadores con identificadores únicos, jugador activo existente, hojas y cantidades. Preservar los valores falsos explícitos y los datos ocultos. Normalizar agua y acotar el paso después de conocer la configuración.
4. Ofrecer reanudar incluso en resultados. Calcular la vista previa con la sesión recuperada. Mantener el registro original hasta reanudar y guardar o confirmar su descarte. Una segunda lectura de v2 debe producir los mismos datos.
5. Si falta almacenamiento o falla la escritura, permitir continuar en memoria. Si el registro está corrupto o tiene una versión desconocida, mostrar la preparación con aviso y pedir confirmación antes de reemplazarlo. Distinguir este estado de «sin partida» en la hidratación. Hoy `GameSessionProvider` llama a `clearSession` cuando no hay sesión activa ni ofrecida. Evitar ese borrado automático ante un fallo de lectura.

## 7. Integración visual e idiomas

Implementar la [estructura de Crescendo](crescendo-configuracion.md) con los estilos existentes de la app. Reutilizar `AppHeader`, `Section`, `BoardSideToggle` y los controles actuales. La maqueta generada queda descartada como referencia estética. Solo se incorporan como recursos gráficos los dos PNG aprobados. Las vistas consumen los mismos textos de ayuda, reglas y selección.

| Componentes | Responsabilidad |
|---|---|
| `AppHeader`, `GameSetup`, `BoardSideToggle` | Encabezado sin instrucciones exclusivas de A/B. Dos jugadores, A y Espíritus por defecto. Nombres opcionales. Una sola acción de inicio que respeta lo visible |
| `GameSetup` | Desplegar C/D, Santuarios y Susurros sin cambiar la selección. Al plegar, mantener visible C o D si está seleccionada y resumir los módulos activos |
| `GameSessionScreen`, `ResumePrompt` | Mostrar la configuración. Permitir editar durante la carga y confirmar cambios que afectan datos |
| `PlayerScoreSheet`, `LandscapesSection` | Mostrar agua y ayudas correctas. Condicionar Espíritus y agregar secciones para Santuarios y Susurros con los controles numéricos existentes |
| `CategoryScoringView`, `StepNavigator`, `PlayerStepRow` | Compartir las cantidades con la hoja, calcular progreso y mostrar el último paso real |
| `TotalsPanel`, `GameResults` | Compartir la lista de filas activas. Una fila por módulo habilitado incluso si suma cero. Una sola fila para ambos tipos de Susurro |
| `TokenKind`, `Token` | Usar los iconos aprobados para ambos módulos. Mantener rótulos accesibles y reutilizar el mismo cubo en los dos pasos de Susurros |

### Iconos aprobados

- **Santuarios** · [Segunda versión](visual/santuario-concepto-02.png). Pila de cuatro fichas, dos de agua sobre dos de montaña, con vista elevada y sombras simples. Esta versión reemplaza la pila de la primera lámina.
- **Susurros** · [Cubo violeta de la primera lámina](visual/crescendo-concepto-01.png). Mantener la perspectiva y translucidez del cubo.

Los PNG de [Santuarios](../../src/assets/sanctuary-token.png) y [Susurros](../../src/assets/whisper-token.png) tienen fondo transparente y miden 1024 × 1024 px. Se revisaron junto a las fichas actuales a 20, 50 y 56 px. A 20 px conviene mantener el rótulo de Santuarios para distinguirlo de Agua.

![Agua, Santuarios, Animales, Susurros y Espíritus sobre blanco y azul oscuro](visual/crescendo-comparacion.png)

<details>
<summary>Preparación de los PNG y prompt de ImageGen</summary>

Se conservó el diseño aprobado de Santuarios sin regenerarlo. Para Susurros se usó la herramienta integrada ImageGen con la primera lámina como referencia y fondo transparente. Se exportaron ambos a 1024 × 1024 px con sips.

> Extract the large purple cube on the right of the approved concept sheet as a single standalone game score icon. Preserve that exact rounded silhouette, three-quarter orientation, broad luminous lavender rims, rich amethyst translucent faces, recessed darker rounded square centers and smooth illustrative shading. Remove the other icon, all text, bottom strip, white background, ground shadow and glow outside the silhouette. Center just the cube at 85% of a square canvas with transparent margins. Clean edges, no text, no additional objects.

</details>

Actualizar `src/i18n/locales/{es,en,fr}/translation.json` y los textos descriptivos de la app. Cubrir nombres, ayudas, resumen plegado, avisos de pérdida, reanudación, revancha y resultados. Mantener las mismas claves en los tres idiomas. Interpolar valores desde las reglas. Verificar navegación por teclado, foco al cerrar el editor, estado expandido y controles táctiles a 320 y 390 px de ancho.

## 8. Pruebas y criterios de aceptación

Ejecutar `pnpm test` con Node 24 o superior. Las pruebas en `src/__tests__/crescendo.test.ts` usan el ejecutor de Node y cubren las 32 configuraciones, los cambios de cara, la navegación, la migración y la recuperación de cantidades ocultas. Completar la verificación con los casos manuales de interfaz de esta tabla.

| Caso | Preparación y acción | Resultado verificable |
|---|---|---|
| 01 · Combinaciones | Recorrer cada cara con los ocho conjuntos de módulos | 32 listas sin identificadores duplicados. Diez pasos más uno por Espíritus, uno por Santuarios y dos por Susurros. Un único paso de agua |
| 02 · Paisajes | Un árbol válido de cada altura, un campo y un edificio válidos, sin montañas. Río de 7 o dos islas | A = 40, B = 31, C = 43, D = 45 |
| 03 · Ayudas | C con edificios de tres y cuatro colores. D con campo mixto, campo seco y árbol seco | La ayuda permite identificar un edificio válido en C (8) y solo un campo válido en D (6) |
| 04 · Módulos | Cuatro y tres coincidencias. Tres Susurros solos y dos acompañados | Santuarios 21, Susurros 16. Ningún punto duplicado en paisajes ni animales |
| 05 · Total integral | D con un árbol de cada altura, un campo, sin otros paisajes, 10 de animales, 4 de Espíritu y caso 04 | 72 en ambas vistas, reanudación y resultados. Apagar Susurros da 56. Recargar y reactivar devuelve 72 |
| 06 · Navegación | Repetir el ejemplo de la sección 5. Cancelar una edición y alternar modos | Paso lógico conservado o reemplazado según el orden. Cancelar no altera datos |
| 07 · Caras | Probar cada par de la sección 4 en ambos sentidos con datos en dos hojas | Cancelar conserva ambas hojas. Confirmar solo cambia los grupos previstos. A/C/D conservan río |
| 08 · Migración | Abrir v1 A sin modo y v1 B en resultados con Espíritu cargado y paso 11 | Mismos totales y clasificación. Modo predeterminado en la primera y paso 11 en la segunda. Guardar y volver a abrir v2 |
| 09 · Recuperación | Probar versión desconocida, registro ilegible y escritura bloqueada | Sin borrado automático ni bloqueo de la carga manual |
| 10 · Reinicios | Ocultar módulos con puntos, reiniciar un jugador y reactivar. Después jugar revancha | Los demás recuperan sus puntos. Revancha limpia todas las hojas y conserva configuración |
| 11 · Clasificación | Dos jugadores empatados, solo uno con Susurros. Apagar y reactivar el módulo | Posiciones recalculadas y empate restaurado sin perder cantidades |

Para verificar la interfaz, ejecutar `pnpm dev` y recorrer inicio, carga, corrección, reanudación y revancha con uno y cuatro jugadores. Revisar las tres traducciones en móvil. Antes de integrar, ejecutar `pnpm lint` y `pnpm build`. Registrar resultados y capturas de los flujos modificados.

## 9. Orden de implementación

1. Definir contratos, reglas puras y casos de referencia. Comprobar la paridad A/B con hojas actuales.
2. Adaptar reductores, migración, cálculo de resultados y recorrido dinámico. Verificar cargas v1 y v2 antes de exponer opciones nuevas.
3. Integrar preparación, selector de caras y ayudas de C/D en ambos modos. Comprobar las doce transiciones.
4. Habilitar módulos, edición reversible, contadores y desglose en los tres idiomas. Comprobar la matriz completa y la recuperación tras recargar.

## 10. Referencias

- [Reglamento oficial en español](https://cdn.svc.asmodee.net/production-libelludv2/uploads/2026/08/HC_RULES_ES_compressed.pdf) · Santuarios en págs. 4–7, caras C/D en 8–9 y Susurros en 10–12.
- [Partidas multijugador](multiplayer-game-session.md) y [modo por categoría](category-scoring-mode.md). Para Crescendo, esta especificación amplía las caras admitidas y reemplaza la cantidad fija de pasos. Se conservan las demás invariantes compatibles.
