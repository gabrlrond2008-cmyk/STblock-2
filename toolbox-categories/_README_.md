# Toolbox Categories — Referencia de secciones de bloques

Este directorio contiene un archivo por cada sección (categoría) de bloques disponible en la toolbox de Arduino.

## Origen

Las categorías se definen dentro del método `getInfo()` de cada clase de dispositivo:
- **`custom-packages/openblock-vm/src/devices/arduinoUno/arduinoUno.js`** (línea 722)
- **`custom-packages/openblock-vm/src/devices/common/arduino-extra-categories.js`** (categorías compartidas)
- **`custom-packages/openblock-vm/src/devices/stBoardExtension/stBoardExtension.js`** (motores para STBoard)
- **`custom-packages/openblock-vm/src/devices/stbBoardV2/stbBoardV2.js`** (motores para STBoard V2)

## Archivos

| #   | Archivo               | ID de categoría | Nombre         | Color     |
|-----|-----------------------|-----------------|----------------|-----------|
| 01  | `01-pines.js`        | `pin`           | Pines          | `#4C97FF` |
| 02  | `02-serie.js`        | `serial`        | Serie          | `#9966FF` |
| 03  | `03-datos.js`        | `data`          | Datos          | `#CF63CF` |
| 04  | `04-arrays.js`       | `arrays`        | Arrays         | `#9966FF` |
| 05  | `05-avanzado.js`     | `advanced`      | Avanzado       | `#555555` |
| 06  | `06-comunicacion.js` | `comm`          | Comunicacion   | `#FF6680` |
| 07  | `07-matematicas.js`  | `math`          | Matematicas    | `#59C059` |
| 08  | `08-texto.js`        | `text`          | Texto          | `#FFAB19` |
| 09  | `09-sdcard.js`       | `sdcard`        | SD Card        | `#FF8C1A` |
| 10  | `10-estructuras.js`  | `structs`       | Estructuras    | `#CF63CF` |
| 11  | `11-motores.js`      | `motores`       | Motores (STB)  | `#1f7a4b` |
| 12  | `12-motores-stbv2.js`| `stbv2motores`  | Motores (V2)   | `#1f7a4b` |

## Estructura típica de cada archivo

Cada archivo exporta un objeto con:
- `id` — identificador único de la categoría
- `name` — nombre mostrado en la UI
- `colors` — paleta de colores
- `blocks` — array de definiciones de bloques
- `menus` — menús desplegables usados por los bloques

## Flujo de ensamblaje

1. El dispositivo llama a `getInfo()` que devuelve un array de categorías
2. `make-toolbox-xml.js` recibe este array como `categoriesXML`
3. Las categorías estándar (eventos, control, sensores, operadores, variables, mis bloques) se intercalan primero
4. Las categorías de dispositivo se añaden después con un separador visual
5. Las categorías `motores`/`stbv2motores` se recolorean a la paleta de diseño `#1F6F5F`/`#2FA084`
