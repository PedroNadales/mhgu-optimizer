# FORGE — MHGU Set Optimizer

Optimizador independiente, en español, para Monster Hunter Generations Ultimate. Desarrollado con React, Vite y GLPK (WebAssembly). No requiere servidor ni cuenta.

## Uso

- Selecciona una de las 14 clases de armas, el arma y su nivel.
- Añade las habilidades que deseas (obligatorias u opcionales), fija el rango y género.
- Importa un archivo `system` descifrado de Switch en Inventario, o introduce tus talismanes manualmente.
- Compara el conjunto calculado con tus talismanes y una búsqueda con talismanes teóricos.
- Consulta las joyas, habilidades activas, tabla de puntos, resistencias y defensa base / máxima.

## Ejecución local

Node.js 22 recomendado.

```sh
npm ci
npm run dev
npm test
npm run build
```

## Publicación gratuita

El flujo de GitHub Actions compila el sitio y lo despliega en GitHub Pages. En Settings → Pages → Build and deployment selecciona **GitHub Actions**. En Actions se puede ejecutar el flujo manualmente después de habilitar Pages.

URL prevista: https://pedronadales.github.io/mhgu-optimizer/

## Privacidad

Los saves se analizan de solo lectura y los datos extraídos se conservan en el almacenamiento local del navegador. La partida no se envía al servidor, no se incorpora al repositorio ni se modifica. Los sets se calculan localmente con WebAssembly.

## Alcance de la versión 0.1

- Objetivo: cumplir todas las habilidades obligatorias, maximizar el número de opcionales activadas y luego defensa máxima o ranuras libres. No predice DPS.
- Incluye Torso+, habilidades compuestas, límites de ranuras y penalizaciones activas. No modela Habilidad +2 ni Talismán doble.
- La búsqueda ideal usa candidatos generados con semilla y las tablas de talismanes; el muestreo no es exhaustivo. Un resultado óptimo se refiere al modelo y candidatos evaluados, no a todas las tiradas posibles. Un resultado factible por tiempo límite no es una prueba de óptimo.
- Los filtros de rango se basan en tablas de desbloqueo, no en la lista exacta de misiones completadas. La defensa máxima representa el potencial de subida futura. Las armas se seleccionan libremente.
- Traducción parcial en nombres de equipo; se conserva el nombre inglés. Los filtros de inventario de joyas son experimentales; la lectura está validada con una partida Switch, no con todos los formatos de guardado de otras plataformas.
- Los datos son factuales, derivados de proyectos comunitarios; consulta NOTICE.md.

Proyecto no oficial, no afiliado con Capcom.
