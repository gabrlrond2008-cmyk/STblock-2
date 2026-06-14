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
    },
    {
        source: 'custom-packages/openblock-gui/src/components/hardware-header/hardware-header.css',
        target: 'node_modules/openblock-gui/src/components/hardware-header/hardware-header.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/hardware-console/hardware-console.css',
        target: 'node_modules/openblock-gui/src/components/hardware-console/hardware-console.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/containers/hardware-console.jsx',
        target: 'node_modules/openblock-gui/src/containers/hardware-console.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/prompt/prompt.jsx',
        target: 'node_modules/openblock-gui/src/components/prompt/prompt.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/containers/blocks.jsx',
        target: 'node_modules/openblock-gui/src/containers/blocks.jsx'
    }
];

let hasError = false;

for (const override of overrides) {
    const sourcePath = path.join(rootDir, override.source);
    const targetPath = path.join(rootDir, override.target);

    if (!fs.existsSync(sourcePath)) {
        console.error(`missing source: ${override.source}`);
        hasError = true;
        continue;
    }
    if (!fs.existsSync(targetPath)) {
        console.error(`missing target: ${override.target}`);
        hasError = true;
        continue;
    }

    const source = fs.readFileSync(sourcePath, 'utf8');
    const target = fs.readFileSync(targetPath, 'utf8');

    if (source !== target) {
        console.error(`out of sync: ${override.target}`);
        hasError = true;
    } else {
        console.log(`ok ${override.target}`);
    }
}

const compressedPath = path.join(rootDir, 'node_modules/openblock-blocks/arduino_compressed.js');
if (!fs.existsSync(compressedPath)) {
    console.error('missing target: node_modules/openblock-blocks/arduino_compressed.js');
    hasError = true;
}

if (hasError) {
    process.exit(1);
}
