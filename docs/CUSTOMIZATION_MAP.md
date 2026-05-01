# Customization Map

Este proyecto ya no toma `node_modules` como fuente de verdad para las personalizaciones STB.

## Fuente de verdad

Los archivos personalizados viven en:

- `custom-packages/openblock-vm/src/devices/stBoardExtension/stBoardExtension.js`
- `custom-packages/openblock-vm/src/devices/stbBoardV2/stbBoardV2.js`
- `custom-packages/openblock-vm/src/extension-support/extension-manager.js`
- `custom-packages/openblock-blocks/generators/arduino.js`
- `custom-packages/openblock-blocks/generators/arduino/arduino.js`

## Destino de aplicacion

Esos archivos se sincronizan a:

- `node_modules/openblock-vm/...`
- `node_modules/openblock-blocks/...`

`arduino_compressed.js` ya no se edita a mano. Se genera desde los archivos fuente del generador.

## Scripts

- `npm run sync:customizations`
  Copia los overrides desde `custom-packages/` hacia `node_modules/`.

- `npm run build:customizations`
  Reconstruye `node_modules/openblock-blocks/arduino_compressed.js`.

- `npm run apply:customizations`
  Ejecuta sincronizacion + reconstruccion.

- `npm run check:customizations`
  Verifica que los overrides y `node_modules` esten en sincronizacion.

## Flujo recomendado

1. Editar siempre los archivos dentro de `custom-packages/`.
2. Ejecutar `npm run apply:customizations`.
3. Ejecutar `npm run check:customizations`.
4. Probar la app.

## Motivo

Antes, una reinstalacion de dependencias podia borrar:

- dispositivos personalizados registrados en `openblock-vm`
- generadores Arduino personalizados en `openblock-blocks`
- el runtime de `STBoard V2`

Ahora la reinstalacion es reproducible porque `postinstall` reaplica las personalizaciones automaticamente.
