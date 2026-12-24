# FORGE — MHGU Set Optimizer

[**Abrir FORGE**](https://pedronadales.github.io/mhgu-optimizer/) · [Avisos y créditos](NOTICE.md)

FORGE es una herramienta gratuita, en español, para diseñar conjuntos de equipamiento en **Monster Hunter Generations Ultimate**. Combina armaduras, joyas y talismanes según las habilidades, el arma y las restricciones que elijas. Funciona directamente en el navegador, desde PC o móvil, sin registro.

## ¿Qué puedes hacer?

- Buscar sets para las 14 clases de armas, con más de 5.600 piezas de armadura, 242 joyas y 205 árboles de habilidades.
- Comparar los sets que utilizan **tus propios talismanes** con combinaciones que usan talismanes teóricos.
- Consultar el resultado con ataque, afinidad, elemento o estado, filo, defensa, resistencias y estadísticas específicas del arma. Visualizar cuánto cambia cada valor con las habilidades.
- Simular efectos condicionales como Maza, Espíritu, Atacante constante o Plena forma sin confundirlos con las estadísticas permanentes.
- Ver los puntos de habilidad por pieza, las joyas que debes colocar y sus descripciones.
- Guardar y consultar tus sets en el navegador.
- **Constructor manual:** equipa las piezas y joyas que quieras, elige o crea un talismán hipotético y consulta los puntos y estadísticas en directo.
- **Calculadora de daño:** selecciona un set, monstruo y parte del cuerpo; ajusta valores de movimiento, condiciones, filo y explosiones de viales. Incluye movimientos iniciales de hacha cargada y entrada personalizada para todas las clases.
- **Comparador:** revisa dos sets lado a lado, con diferencias de ataque, afinidad, físico efectivo, defensa, habilidades, resistencias y equipo.
- **Optimización asistida:** fija piezas, excluye armaduras o monstruos concretos y recibe propuestas de habilidades adicionales que puedes aplicar con las ranuras sobrantes.
- **Bestiario interactivo:** consulta 129 monstruos, con zonas de impacto disponibles, materiales por rango, misiones, hábitats y estados. Abre la calculadora de daño desde una zona concreta.
- **Árbol de armas interactivo:** explora las ramas de las 14 clases, busca evoluciones, consulta recetas y envía el nivel elegido al optimizador, constructor o planificador de farmeo. Las 1.585 familias publicadas de las 14 clases tienen una referencia visual de Kiranico asignada (10.877 niveles): arrastra, usa las flechas o activa el giro automático, acerca el arma y amplía el visor. Las referencias muestran la apariencia de la familia, no un modelo 3D libre. La carga de cada imagen depende del servicio externo.
- **Planificador de farmeo:** reúne recetas, niveles de mejora del arma, joyas repetidas y fuentes de materiales. Marca piezas que ya tienes y cantidades conseguidas; el progreso se conserva localmente.

## Navegación

FORGE organiza las herramientas en cuatro áreas:

- **Taller:** optimizador, constructor, comparador y espacio de trabajo del set activo.
- **Caza:** calculadora de daño y planificador de farmeo.
- **Enciclopedia:** bestiario, armas, armaduras, habilidades, joyas y materiales.
- **Mi cazador:** inventario y sets guardados.

En móvil, la navegación principal está abajo. Abre el buscador global con la lupa o Ctrl+K en PC. Las fichas se enlazan entre sí y puedes compartir su URL. Desde un resultado, usa **Abrir espacio de trabajo** para cambiar entre estadísticas, equipo, habilidades, daño, comparación y materiales sin seleccionar de nuevo el conjunto. Las páginas visitadas mantienen su estado durante la sesión; la configuración del optimizador también se guarda localmente. Los resultados sin guardar no sobreviven a recargar la web.

El botón **Compartir** genera un enlace portable con los identificadores del arma, las piezas, las joyas y los puntos/ranuras del talismán. El receptor reconstruye el set a partir de la base de datos. No incluye el nombre del personaje, identificadores del talismán de la partida, el archivo de guardado ni inventario. El talismán compartido se considera personalizado, no se afirma que el receptor lo posea.

Los materiales muestran su tipo de icono y color registrados en la base de datos (escamas, minerales, huesos, etc.), también en las recetas, el buscador y el planificador. Los iconos son referencias externas; varios materiales comparten iconos cuando la base los registra así.

## Cómo crear tu primer set

1. Entra en [FORGE](https://pedronadales.github.io/mhgu-optimizer/).
2. Selecciona la clase, el arma y su nivel.
3. Añade las habilidades deseadas y decide cuáles son obligatorias u opcionales.
4. Selecciona tu progreso y las restricciones de equipamiento.
5. Pulsa **Calcular sets** y compara las pestañas **Mi inventario** y **Potencial teórico**.
6. Revisa las estadísticas finales y abre el espacio de trabajo para ver las piezas y joyas. Guarda el set si quieres volver a consultarlo.

### Tu inventario

Desde **Inventario**, importa un archivo de partida `system` descifrado de MHGU para Switch o introduce tus talismanes manualmente. Selecciona el personaje correspondiente. FORGE utiliza tus talismanes durante el cálculo; también puedes limitar la búsqueda a las armaduras que ya posees.

**Tu partida no se sube a ningún servidor ni se modifica.** Los cálculos se realizan localmente en tu navegador y los datos extraídos, junto con los sets guardados, se conservan en su almacenamiento local. Borrar esos datos o cambiar de navegador elimina el acceso a esos sets.

## Las herramientas del taller

Después de calcular o abrir un set guardado, utiliza los botones **Editar set**, **Calcular daño**, **Comparar** o **Planificar farmeo**. También están disponibles en la navegación. El constructor manual conserva tu borrador y permite guardar un equipo completo como cualquier set.

En daño, el valor de movimiento es la suma de los porcentajes físicos de todos los golpes; el campo de golpes elementales cuenta los impactos que aplican elemento. Los resultados son medias estimadas, no DPS ni daño exacto. Los ataques especiales, estados alterados, ciertos estilos, munición, revestimientos y redondeos requieren un modelo más específico. La misión puede aplicar un multiplicador de defensa distinto.

En farmeo, selecciona una receta directa del arma para definir por dónde empieza la cadena, marca los pasos ya fabricados y las cantidades conseguidas. Las probabilidades corresponden a cada fuente individual. Algunas recetas o fuentes pueden faltar, y las cantidades de materiales por puntos no equivalen a unidades de un objeto. Los talismanes y las mejoras de defensa de armadura no se contabilizan. La base incluye los nombres españoles disponibles; algunas partes de monstruos y condiciones conservan el inglés.

### Optimiza con tus propias reglas

Abre **Optimización asistida** en la configuración del optimizador. Busca una pieza de cada parte para fijarla o excluirla, o fija toda la armadura de un resultado anterior. Añade monstruos que no quieras farmear. Las exclusiones por monstruo se basan en materiales específicos de caza de las recetas registradas: solo se excluye una pieza o joya si todas sus alternativas conocidas requieren alguno de esos materiales. No cambia el arma seleccionada ni garantiza cubrir todas las fuentes alternativas. Si una pieza fijada no está disponible con los demás filtros, se informa del conflicto.

Las sugerencias de habilidades buscan joyas directas con las ranuras que quedaron libres, respetando rango, inventario y restricciones. No sustituyen joyas existentes ni quitan habilidades activas. Son alternativas independientes y la búsqueda es limitada, no un segundo cálculo exhaustivo.

### Explora el bestiario y las armas

En **Bestiario** selecciona un monstruo y cambia entre hitzones, materiales, misiones, hábitat y estados. Puedes ordenar las zonas por vulnerabilidad y enviar una zona específica a daño. Los números elementales superiores son máximos de las zonas registradas, no debilidades medias. Hay 93 monstruos con hitzones registradas; los demás mantienen las fichas y los datos disponibles sin simular zonas inexistentes. El mapa anatómico permite seleccionar el tipo de daño y la parte (incluidos estados especiales), y comparar sus vulnerabilidades por color. Hay 128 vistas públicas de referencia (93 monstruos grandes y desviados, y 35 pequeños), todas las que ofrece Hunterpedia para MHGU. El Gran Insectrueno es el único que no dispone de vista en la fuente. Hay 17 monstruos con marcadores revisados visualmente; los marcadores son orientativos, no límites exactos de las hitboxes. Las imágenes se enlazan a Hunterpedia; los monstruos pequeños sin hitzones registradas muestran su vista sin inventar zonas ni valores. Si falla la carga de una imagen, se puede reintentar o abrir su ficha original.

En **Armas** elige la clase, la familia o busca el nombre del arma. Cada tarjeta agrupa los niveles de una misma serie; las conexiones entre tarjetas indican el nivel exacto de la evolución de origen. Pulsa un nivel para ver sus estadísticas y recetas. Los puntos verdes indican que ese nivel se puede fabricar directamente.

Alterna entre **Árbol de familias** y **Ruta de fabricación**. Esta última empieza en la receta directa más próxima al nivel objetivo, permite elegir otro inicio y distingue puntos de materiales de unidades. No calcula la ruta más barata ni la más rápida en tiempo real. Por ejemplo, Cera Cediment puede partir de Cera Strongarm nivel 2 sin recorrer todas las armas anteriores. Los niveles sin cruce inequívoco se identifican como tales; sus conexiones no se inventan.

## Interpretar los resultados

- **Estadísticas finales:** valores estimados con las habilidades permanentes. Las condiciones de combate son opcionales y se muestran separadas. El físico efectivo estimado no representa DPS ni daño exacto contra un monstruo.
- **Defensa máxima:** potencial máximo de mejora de las piezas, antes de restricciones por progreso o materiales; no es necesariamente tu defensa actual.
- **Optimización:** cumple las habilidades obligatorias, maximiza las opcionales activadas y luego prioriza la defensa máxima o las ranuras libres. La búsqueda de talismanes teóricos no es exhaustiva.
- **Limitaciones:** Habilidad +2 y Talismán doble aún no están disponibles en el optimizador; algunas estadísticas especiales (p. ej., afinidad doble de armas caóticas, munición y modificadores específicos de ataques) no pueden modelarse por completo con la base actual. La traducción de nombres de equipo es parcial. Los filtros de rango son aproximados y la lectura de inventario se ha validado con una partida de Switch; no todos los formatos de guardado están soportados.

## Ayuda a mejorar FORGE

¿Has encontrado una habilidad, un valor o un nombre incorrecto? Abre una [incidencia](https://github.com/PedroNadales/mhgu-optimizer/issues). Indica el arma y nivel, las habilidades activas y qué valor aparece en tu partida. No publiques tu archivo de guardado.

Consulta [NOTICE.md](NOTICE.md) para conocer las fuentes de datos y los créditos. Los iconos de armas, armaduras, talismanes, joyas y elementos utilizan referencias gráficas de MHGU alojadas por proyectos comunitarios. Los de equipamiento tienen variantes de rareza ampliadas por su fuente. Las estadísticas emplean referencias del manual de Monster Hunter Generations y objetos de MHGU. Si un icono externo no está disponible, se prueba una fuente alternativa; de fallar ambas se mantiene el texto de la interfaz sin sustituir el icono por un dibujo distinto. Se solicita únicamente la imagen genérica correspondiente al tipo y, si procede, rareza del equipo; el archivo de partida y los datos del personaje nunca se envían.

## Ajustes, idiomas y copias de seguridad

Abre los **Ajustes de FORGE** desde el icono de la esquina superior derecha.

- **Apariencia:** español e inglés, cuatro temas oscuros, densidad de interfaz y reducción de animaciones. Se guardan en este navegador. Los datos sin traducción confirmada mantienen su texto original.
- **Copias de seguridad:** descarga un JSON con tus sets guardados, talismanes, personajes importados, borrador manual, restricciones, progreso de farmeo y preferencias. Para restaurarlo, selecciona el archivo, revisa el resumen y confirma la sustitución. La copia no incluye el archivo de partida original y nunca se envía al servidor.
- **Auditoría:** revisa estadísticas, identificadores, recetas, traducciones y referencias visuales. Se pueden probar imágenes externas por muestra o grupo, sin cargar todo el catálogo automáticamente. Los nombres iguales en ambos idiomas se señalan para revisión, no como errores. El contraste numérico de armas se basa en una instantánea de la fuente original.

## Desarrollo

Código fuente con licencia GPL-3.0. React, Vite y GLPK (WebAssembly); requiere Node.js 22 recomendado.

```sh
npm ci
npm run dev
npm test
npm run build
```

La web se publica automáticamente mediante GitHub Actions y GitHub Pages.

FORGE es una herramienta de la comunidad, no oficial ni afiliada con Capcom. Monster Hunter Generations Ultimate y sus marcas son propiedad de sus respectivos titulares.

## Organiza tus sets, diseña aspectos y explora mapas

- En **Mi cazador → Sets guardados** puedes renombrar, duplicar, eliminar con confirmación, marcar favoritos, asignar una carpeta y etiquetas, añadir notas y consultar el historial de cambios de organización. Filtra por arma, carpeta o favoritos. Los sets antiguos siguen funcionando.
- En **Mi cazador → Transmog** puedes preparar y guardar aspectos de cinco piezas, cambiar el tipo de personaje, filtrar por rareza o inventario y copiar un set guardado sin modificar sus estadísticas. Las fichas de armadura permiten añadir piezas al transmog. En el **Visor 3D**, pulsa **Elegir carpeta** y selecciona `romfs/nativeNX/arc/player/com` de tu copia extraída de MHGU para Switch. Debe contener las carpetas `m` y `f`. Puedes usar solo una de ellas si únicamente necesitas ese personaje. Selecciona piezas y pulsa **Vestir conjunto de origen** si quieres partir de un set completo. Arrastra para girar, usa la rueda o dos dedos para acercar y pulsa **Centrar cámara** para recuperar el encuadre. El visor usa WebGL 2 y requiere un navegador con selección de carpetas y descompresión nativa. Procesa los archivos localmente en la pestaña y los vuelve a pedir al recargar. Las copias de seguridad solo incluyen las referencias del aspecto. 
- **Postura y movimiento** permite elegir entre reposo, respiración, mirada alrededor y pose en T. Los movimientos se generan en FORGE y la iluminación es aproximada. Las cinco piezas de Chakra y nueve piercings carecen de modelo propio. Si falta un archivo de una pieza visible, el visor lo indica por separado.
- **Arma visual** permite conectar también `romfs/nativeNX/arc/weapon`. Elige una de las 14 clases y busca el nombre de la última mejora. Puedes girar el conjunto o examinar el arma por separado. Su posición y escala en la espalda se ajustan de forma aproximada. Al guardar el aspecto se recuerda la selección sin cambiar tus estadísticas. Los modelos y texturas siguen en tu dispositivo.
- En **Enciclopedia → Mapas** puedes recorrer las zonas del catálogo, seleccionar un rango y método de recolección, buscar materiales en todos los mapas y consultar las misiones de una localización. El planificador y las fichas de materiales llevan directamente a la zona y rango registrados. Los 15 mapas principales tienen un plano completo de referencia con marcadores clicables, zoom y resaltado de materiales; las cuatro variantes nocturnas reutilizan el plano diurno. Las zonas sin posición comprobada y las localizaciones sin plano general conservan un selector de zona. No se muestran coordenadas inventadas de nodos de recolección.
- Las copias JSON incluyen los metadatos de sets, aspectos guardados y el borrador visual. Las copias anteriores al transmog siguen siendo válidas y no sobrescriben los nuevos aspectos si no contienen esas claves.

### Estudio de vistas giratorias

En [Transmog con el estudio activado](https://pedronadales.github.io/mhgu-optimizer/?estudio=1#/transmog), conecta las carpetas del visor local y elige las piezas y el arma. Pulsa **Probar selección** para revisar ocho ángulos antes de guardar nada. Arrastra la imagen o usa las flechas. La posición relativa de capas superpuestas puede variar respecto al 3D libre.

**Exportar selección** crea en la ubicación elegida una carpeta nueva con imágenes WebP transparentes y un índice `gallery.json`. **Exportar todo** procesa todas las piezas de las carpetas conectadas. Empieza por una selección pequeña y comprueba el espacio disponible. Para exportar usa Chrome o Edge de escritorio. Conserva la carpeta fuera del repositorio. Con **Abrir galería local** puedes revisar sus combinaciones sin cargar el juego. El estudio procesa los archivos en tu navegador y no publica las vistas.
