# Créditos y fuentes de datos

Monster Hunter Generations Ultimate pertenece a Capcom. Herramienta de la comunidad, sin afiliación ni respaldo oficial. No redistribuye archivos extraídos del juego; algunas imágenes de referencia se muestran desde fuentes comunitarias externas.

- [ArmoredRaven17/mhgu-set-builder](https://github.com/ArmoredRaven17/mhgu-set-builder): estadísticas factuales de armaduras y armas, identificadores, tablas de habilidades y cobertura de habilidades compuestas. Su fuente original incluye MHGU Collection Tracker y Kiranico.
- [Kiranico MHGU](https://mhgu.kiranico.com/): estadísticas de armas y tablas de talismanes; base comunitaria.
- [JoeLago/MHGUDB-iOS](https://github.com/JoeLago/MHGUDB-iOS) y [gatheringhallstudios/MHGenDatabase](https://github.com/gatheringhallstudios/MHGenDatabase): datos factuales y nombres ingleses.
- [AthenaADP/MHGU-ASS](https://github.com/AthenaADP/MHGU-ASS) (MIT): tablas de disponibilidad, traducción española y descripciones, documentación de generación de talismanes. Su licencia se conserva en THIRD_PARTY_ATHENA.txt.
- [Scrimas/MHGU-Definitive-Edition](https://github.com/Scrimas/MHGU-Definitive-Edition) y [Gicotto/Cotto-MHGU-Editor](https://github.com/Gicotto/Cotto-MHGU-Editor): referencias del formato binario de partida.
- [glpk.js](https://github.com/jvail/glpk.js) (GPL-3.0): optimizador lineal entero. React, Vite y Lucide se utilizan bajo sus respectivas licencias.

La aplicación está licenciada GPL-3.0. Las marcas y nombres de juego pertenecen a sus titulares. Si un mantenedor de datos tiene alguna objeción, por favor abre una incidencia para revisar el origen o corregir los datos.

## Estadísticas y recursos gráficos de la ficha de equipo

- [MHGU Skill Details](https://www.scribd.com/document/1013447337/MHGU-Skill-Details) y [recopilación de guías de MHGU de Pokke](https://pokke.moe/gen/fourth.html): contraste de valores numéricos de habilidades y bonificaciones condicionales. Las fórmulas se implementan en `src/stats.js`.
- [Kiranico — Diablos Strongarm](https://mhgu.kiranico.com/weapon/98773): comprobación de los valores base de Cera Cediment.
- [Game-icons.net](https://game-icons.net/): pictogramas de equipo de Lorc y Delapouite, licenciados bajo [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); los nombres, autores y enlaces de cada recurso se detallan en [public/icons/CREDITS.md](public/icons/CREDITS.md). Se conserva el anvil de la marca FORGE; los demás pictogramas locales son recursos históricos y ya no se presentan en las fichas del equipo. No son sprites de Capcom.

## Iconografía de MHGU (referencias externas)

- [MHGU Equipment Box — ArmoredRaven17](https://github.com/ArmoredRaven17/mhgu-equipment-box): iconos de las 14 clases de armas, cinco partes de armadura y talismanes. Su [NOTICE](https://github.com/ArmoredRaven17/mhgu-equipment-box/blob/main/NOTICE.md) documenta la procedencia en Monster Hunter Wiki y las variantes ampliadas y coloreadas por rareza (adaptaciones bajo CC BY-SA 4.0 según el proyecto). FORGE enlaza dichas imágenes tal como están alojadas, sin editarlas ni incluir copias en este repositorio.
- [MHGUDB-iOS — JoeLago](https://github.com/JoeLago/MHGUDB-iOS): referencias visuales de los elementos, estados y joyas, enlazadas directamente a sus recursos públicos.

Los gráficos subyacentes del juego y las marcas pertenecen a sus titulares, Capcom entre ellos. Los créditos de los proyectos comunitarios no constituyen una licencia de Capcom. Las URLs solo indican una clase de icono y, cuando se conoce, la rareza; no contienen nombres de personajes ni datos de la partida.

- [Manual oficial de Monster Hunter Generations — cambios de estado](https://game.capcom.com/manual/MH_Gen/en-UK/page-61.html) y [Guías Nintendo](https://www.guiasnintendo.com/0a_NINTENDO_3DS/monster_hunter_generations/monster_hunter_generations_sp/cambiosestado.html): imágenes de los estados que aumentan ataque, defensa y afinidad, utilizadas como referencia visual de estas estadísticas (no son capturas del menú de estadísticas de MHGU). FORGE oculta por CSS el fondo blanco exterior de las imágenes enlazadas; los archivos originales no se modifican ni redistribuyen.
- [MHGenDatabase](https://github.com/gatheringhallstudios/MHGenDatabase) y MHGUDB-iOS: referencias de objetos (frasco, alimento, piedra de afilar, libro y joya) para identificar las estadísticas relacionadas y como fuentes alternativas de iconos. Solo se enlazan los archivos públicos, no se redistribuyen.

## Tipografía
- [Barlow Condensed](https://github.com/jpt/barlow) — Jeremy Tribby, SIL Open Font License 1.1.
- [Manrope](https://github.com/sharanda/manrope) — Mikhail Sharanda y colaboradores, SIL Open Font License 1.1.
  Ambas familias se sirven localmente a través de Fontsource; sus licencias originales se incluyen en los paquetes y en `THIRD_PARTY_FONTS.txt`.

## Constructor, daño y fabricación

- [MHGUDB-iOS](https://github.com/JoeLago/MHGUDB-iOS), base SQLite pública `MHGUDB/Assets/databases/mhgu.db`: tablas factuales de componentes, materiales, misiones, extracción, recolección y hitzones. FORGE genera índices compactos con `scripts/build-tools-data.py`, sin imágenes ni textos narrativos. Utiliza nombres del equipo y materiales, probabilidades, cantidades, IDs y porcentajes de zonas; los cruces de equipo se hacen por nombre inglés, clase, nivel y ataque para armas, y nombre y atributos de armadura o identificador y nombre de joya. Un equipo no relacionado inequívocamente muestra receta ausente. El aviso MIT del repositorio de origen se conserva en `THIRD_PARTY_MHGUDB.txt`; esto no supone una licencia de Capcom.
- [MHXX Charge Blade Motion Values Guide](https://www.scribd.com/document/706766577/MHXX-CB-MVs): valores numéricos de los movimientos básicos de Gremio/estándar, modificadores de viales y escudo.
- [Damage Calculations — MHGU](https://gamefaqs.gamespot.com/boards/210509-monster-hunter-generations-ultimate/77488450): multiplicadores de afilado físico y elemental, afinidad y cálculo aproximado por zona de impacto. Las estimaciones no replican el redondeo exacto ni todos los modificadores de las clases y estilos.

Los datos de recompensas indican porcentajes por hueco/nodo/extracción, no probabilidad de completar una misión ni garantía de obtención. Las rutas de arma usan el árbol de padres y recetas de fabricación directa disponible; las cantidades de materiales por puntos no son cantidades de objetos. El planificador no incluye mejora de armaduras ni generación de talismanes.


## Bestiario, asistencia y árbol de armas

- [MHGUDB-iOS](https://github.com/JoeLago/MHGUDB-iOS): tablas de monstruos, recompensas de caza, vínculos de misiones, hábitats, estados y materiales. `scripts/build-bestiary-data.py` genera los índices factuales; las hitzones y recetas reutilizan los datos de las herramientas. Los iconos individuales se referencian desde las rutas públicas del proyecto, sin redistribuirlos. La traducción es parcial.
- Los filtros de monstruos derivan de materiales con una única fuente directa de caza registrada y sin fuente de recolección. No constituyen una prueba de exclusividad de todas las fuentes alternativas ni verifican desbloqueos de misiones. El árbol usa las relaciones padre-hijo de la base y no inventa enlaces para niveles sin correspondencia verificada.

La vista de familias agrupa niveles por identificador de serie y mantiene el nivel padre original en cada bifurcación. La ruta de fabricación aprovecha las recetas directas registradas. Las categorías de materiales por puntos se identifican mediante los nombres de categoría de la base (LR/HR/G … Materials). La ruta de Cera Cediment se contrastó con [Kiranico](https://mhgu.kiranico.com/weapon/98773). No se ha contrastado individualmente cada receta de todas las clases.

## Iconos de materiales

- [MHGUDB-iOS](https://github.com/JoeLago/MHGUDB-iOS): columnas factuales `items.icon_name` y `items.icon_color` de la base SQLite, y valores de color de `MHGUDB/Model/Icon.swift`. `scripts/build-material-icons.py` verifica las rutas públicas de las 42 referencias usadas por materiales de recetas y recompensas. Se utiliza el nombre de archivo `icon_quest_mark.png` para la variante de base de datos `icon_question_mark` (signo de interrogación). Las imágenes se enlazan, no se incorporan al repositorio; el color registrado se aplica en el navegador mediante mezcla CSS conservando la transparencia y el contorno.
- [MHGenDatabase](https://github.com/gatheringhallstudios/MHGenDatabase): rutas públicas de respaldo para los 42 iconos, verificadas contra el árbol del repositorio. La disponibilidad de las imágenes depende de los servicios externos. La paleta es la del visor comunitario MHGUDB-iOS, no una captura exacta del juego.

## Referencias visuales anatómicas

- [Hunterpedia — MHGU](https://thehunterpedia.com/monster-hunter-generations-ultimate/monsters): FORGE enlaza directamente las vistas públicas de referencia de cada monstruo, sin copiar, extraer ni redistribuir modelos o imágenes. El índice `src/monster-anatomy-index.json` registra las URL comprobadas y las coordenadas de puntos de referencia revisados visualmente por FORGE. Los puntos no representan límites de colisión, y no se generan para zonas no verificadas. Los datos de daño siguen procediendo de MHGUDB. El acceso a las imágenes depende del servicio externo. Los diseños de los monstruos pertenecen a sus titulares.

## Vistas rotatorias de armas

- [Kiranico MHGU](https://mhgu.kiranico.com/): FORGE referencia las vistas rotatorias publicadas por Kiranico. Para las 79 familias de hachas cargadas se contrastó individualmente la ficha correspondiente. Las otras 1.506 familias se asignan por coincidencia exacta del nombre inglés de la familia y su identificador de modelo con las tablas de [MHGU-Modding Wiki](https://github.com/RTHKKona/MHGU-Modding/wiki) (RTHKKona); las 79 hachas cargadas coinciden también con esas tablas. El índice `src/weapon-views-index.json` enlaza por clase y familia, con enlace a la ficha cuando está verificada individualmente o al catálogo de identificadores correspondiente. No se ha comprobado individualmente la carga de las 1.585 vistas. Las imágenes se sirven directamente desde el proveedor externo; no se copian ni se redistribuyen archivos de los diseños del juego. El visor muestra fotogramas de una tira vertical, no geometría 3D ni modelos extraídos. La clase y el nivel seleccionados conservan sus estadísticas originales; no se crean referencias para las siete familias internas DUMMY. La disponibilidad depende de Kiranico y sus límites de servicio. Los diseños pertenecen a sus titulares.

## Idiomas y auditoría

- Los nombres ingleses de equipo, monstruos, materiales y misiones se muestran a partir de las parejas bilingües ya registradas en las tablas locales. Los nombres de activaciones y descripciones inglesas de habilidades se contrastaron con las tablas de Athena's Armor Set Search (MIT, véase `THIRD_PARTY_ATHENA.txt`) y la fuente de habilidades registrada en este documento. La interfaz inglesa está traducida localmente; algunas localizaciones o etiquetas de fuentes que no tienen pareja bilingüe confirmada conservan su texto original. Los identificadores y datos usados por el cálculo no se traducen.
- El archivo `public/data/audit-weapon-reference.json` contiene una instantánea compacta de ataque, afinidad, ranuras y defensa de las armas de ArmoredRaven17/mhgu-set-builder, generada con `scripts/build-audit-reference.py`. Sirve para detectar regresiones o diferencias con esa fuente, no para certificar la exactitud frente al juego. La auditoría comprueba también coherencia de armaduras, joyas, habilidades y cobertura de referencias. Las pruebas de carga externa se realizan bajo petición y un fallo no demuestra por sí solo que un enlace esté roto.

## Armaduras, transmog y mapas

- [The Leggest Compendium](https://github.com/TheLeggestOne/monster-hunter-leggest-compendium), índices factuales MHGU de nombres, piezas de armadura y manifiesto de referencias visuales Kiranico: `data/raw/mhgu/armors/_index.json`, `data/normalized/mhgu/skill-to-sources.json` y `kiranico-assets.json`. Se han cruzado los nombres ingleses exactos de las piezas y las referencias de conjunto de origen; las coincidencias ambiguas o sin referencia se conservan sin imagen. `public/data/armor-views.json` contiene solo identificadores de enlaces, no archivos gráficos. Las imágenes rotatorias se solicitan directamente al proveedor [Kiranico](https://mhgu.kiranico.com/armor?rare=1). Los 5.258 cruces no garantizan la disponibilidad de todas las imágenes ni que todas las variantes de género tengan referencia. El visor de transmog combina recortes de las referencias originales en el navegador; no obtiene modelos individuales ni recrea su apariencia 3D exacta. Diseños © sus titulares.
- [Hunterpedia — Mapas de MHGU](https://thehunterpedia.com/monster-hunter-generations-ultimate/maps): nombres ingleses, fichas y referencias de vistas por zona, enlazadas al proveedor original. La numeración de archivo de la zona empieza en 1, mientras que el campamento es zona 0. No se redistribuyen gráficos ni se inventan coordenadas. Las referencias externas y sus variantes pueden cambiar; no se ha comprobado individualmente la carga de cada imagen.
- [MHXX 攻略 / wiki.mhxg.org, copia pública de consulta](https://github.com/jestar719/mhgu/tree/fb8878ea2e0ff4c2848d7d9599ceb2f1279700ff/app/src/main/assets/mhxx/images/map): 15 planos generales enlazados a sus imágenes GIF existentes (no redistribuidos). Los centros de zona se han situado manualmente sobre cada diagrama de 500 × 500; no son coordenadas de juego. Se mantiene la atribución impresa de los diagramas. Las áreas sin posición en el plano no reciben un marcador inventado.
- `scripts/build-maps-data.py` reindexa las 9.250 filas de recolección existentes de MHGUDB en 22 localizaciones. Se conservan las cantidades y porcentajes originales por fuente; no se suman probabilidades. El catálogo incluye 27 mapas y cuatro variantes nocturnas, pero la base local no cubre todas sus fuentes, especialmente las nocturnas.
