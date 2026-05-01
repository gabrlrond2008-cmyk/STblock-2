const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

const overrides = [
    {
        source: 'custom-packages/openblock-vm/src/devices/stBoardExtension/stBoardExtension.js',
        target: 'node_modules/openblock-vm/src/devices/stBoardExtension/stBoardExtension.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/stbBoardV2.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/stbBoardV2.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/extension-support/extension-manager.js',
        target: 'node_modules/openblock-vm/src/extension-support/extension-manager.js'
    },
    {
        source: 'custom-packages/openblock-blocks/generators/arduino.js',
        target: 'node_modules/openblock-blocks/generators/arduino.js'
    },
    {
        source: 'custom-packages/openblock-blocks/generators/arduino/arduino.js',
        target: 'node_modules/openblock-blocks/generators/arduino/arduino.js'
    }
];

const copyFile = (fromPath, toPath) => {
    fs.mkdirSync(path.dirname(toPath), {recursive: true});
    fs.copyFileSync(fromPath, toPath);
};

for (const override of overrides) {
    const fromPath = path.join(rootDir, override.source);
    const toPath = path.join(rootDir, override.target);

    if (!fs.existsSync(fromPath)) {
        throw new Error(`No existe el override fuente: ${override.source}`);
    }
    if (!fs.existsSync(path.dirname(toPath))) {
        throw new Error(`No existe el paquete destino para aplicar el override: ${override.target}`);
    }

    copyFile(fromPath, toPath);
    console.log(`synced ${override.source} -> ${override.target}`);
}
