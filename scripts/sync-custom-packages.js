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
        source: 'custom-packages/openblock-vm/src/devices/common/arduino-extra-categories.js',
        target: 'node_modules/openblock-vm/src/devices/common/arduino-extra-categories.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/engine/execute.js',
        target: 'node_modules/openblock-vm/src/engine/execute.js'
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
        source: 'custom-packages/openblock-gui/src/components/stbboard-pinout-modal/stbboard-pinout-modal.jsx',
        target: 'node_modules/openblock-gui/src/components/stbboard-pinout-modal/stbboard-pinout-modal.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/stbboard-pinout-modal/stbboard-pinout-modal.css',
        target: 'node_modules/openblock-gui/src/components/stbboard-pinout-modal/stbboard-pinout-modal.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/library-item/library-item.jsx',
        target: 'node_modules/openblock-gui/src/components/library-item/library-item.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/menu-bar/menu-bar.jsx',
        target: 'node_modules/openblock-gui/src/components/menu-bar/menu-bar.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/sb-file-uploader-hoc.jsx',
        target: 'node_modules/openblock-gui/src/lib/sb-file-uploader-hoc.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/make-toolbox-xml.js',
        target: 'node_modules/openblock-gui/src/lib/make-toolbox-xml.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/gui/gui.jsx',
        target: 'node_modules/openblock-gui/src/components/gui/gui.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/device.js',
        target: 'node_modules/openblock-gui/src/lib/device.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/code-generator.js',
        target: 'node_modules/openblock-gui/src/lib/code-generator.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/libraries/devices/index.jsx',
        target: 'node_modules/openblock-gui/src/lib/libraries/devices/index.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/containers/hardware-header.jsx',
        target: 'node_modules/openblock-gui/src/containers/hardware-header.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/alerts/alert.css',
        target: 'node_modules/openblock-gui/src/components/alerts/alert.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/containers/blocks.jsx',
        target: 'node_modules/openblock-gui/src/containers/blocks.jsx'
    },
    {
        source: 'custom-packages/openblock-blocks/core/toolbox.js',
        target: 'node_modules/openblock-blocks/core/toolbox.js'
    },
    {
        source: 'custom-packages/openblock-blocks/core/flyout_vertical.js',
        target: 'node_modules/openblock-blocks/core/flyout_vertical.js'
    },
    {
        source: 'custom-packages/openblock-blocks/core/flyout_base.js',
        target: 'node_modules/openblock-blocks/core/flyout_base.js'
    },
    {
        source: 'custom-packages/openblock-blocks/core/block_svg.js',
        target: 'node_modules/openblock-blocks/core/block_svg.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/blocks/blocks.css',
        target: 'node_modules/openblock-gui/src/components/blocks/blocks.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/prompt/prompt.jsx',
        target: 'node_modules/openblock-gui/src/components/prompt/prompt.jsx'
    },
    {
        source: 'custom-packages/openblock-blocks/blocks_compressed_vertical.js',
        target: 'node_modules/openblock-blocks/blocks_compressed_vertical.js'
    },
    {
        source: 'custom-packages/openblock-blocks/blocks/index.js',
        target: 'node_modules/openblock-blocks/blocks/index.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/blocks.js',
        target: 'node_modules/openblock-gui/src/lib/blocks.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/block-search-keywords.js',
        target: 'node_modules/openblock-gui/src/lib/block-search-keywords.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/block-search-data.js',
        target: 'node_modules/openblock-gui/src/lib/block-search-data.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/reducers/project-state.js',
        target: 'node_modules/openblock-gui/src/reducers/project-state.js'
    },
    {
        source: 'custom-packages/openblock-l10n/editor/extensions/es.json',
        target: 'node_modules/openblock-l10n/editor/extensions/es.json'
    },
    {
        source: 'custom-packages/openblock-vm/src/engine/runtime.js',
        target: 'node_modules/openblock-vm/src/engine/runtime.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/arduinoUno/arduinoUno.js',
        target: 'node_modules/openblock-vm/src/devices/arduinoUno/arduinoUno.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/menu-bar/icon--wiki.svg',
        target: 'node_modules/openblock-gui/src/components/menu-bar/icon--wiki.svg'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/menu-bar/icon--connected.svg',
        target: 'node_modules/openblock-gui/src/components/menu-bar/icon--connected.svg'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/library-item/program-language-microPython.svg',
        target: 'node_modules/openblock-gui/src/components/library-item/program-language-microPython.svg'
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
        source: 'custom-packages/openblock-gui/src/containers/alerts.jsx',
        target: 'node_modules/openblock-gui/src/containers/alerts.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/reducers/alerts.js',
        target: 'node_modules/openblock-gui/src/reducers/alerts.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/box/box.jsx',
        target: 'node_modules/openblock-gui/src/components/box/box.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/box/box.css',
        target: 'node_modules/openblock-gui/src/components/box/box.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/containers/upload-progress.jsx',
        target: 'node_modules/openblock-gui/src/containers/upload-progress.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/upload-progress/upload-progress.jsx',
        target: 'node_modules/openblock-gui/src/components/upload-progress/upload-progress.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/upload-progress/upload-progress.css',
        target: 'node_modules/openblock-gui/src/components/upload-progress/upload-progress.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/hardware/hardware.jsx',
        target: 'node_modules/openblock-gui/src/components/hardware/hardware.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/hardware/hardware.css',
        target: 'node_modules/openblock-gui/src/components/hardware/hardware.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/hardware/icon--lock.svg',
        target: 'node_modules/openblock-gui/src/components/hardware/icon--lock.svg'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/hardware/icon--unlock.svg',
        target: 'node_modules/openblock-gui/src/components/hardware/icon--unlock.svg'
    },
    {
        source: 'custom-packages/openblock-gui/src/css/colors.css',
        target: 'node_modules/openblock-gui/src/css/colors.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/css/typography.css',
        target: 'node_modules/openblock-gui/src/css/typography.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/css/units.css',
        target: 'node_modules/openblock-gui/src/css/units.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/menu-bar/menu-bar.css',
        target: 'node_modules/openblock-gui/src/components/menu-bar/menu-bar.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/gui/gui.css',
        target: 'node_modules/openblock-gui/src/components/gui/gui.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/modal/modal.css',
        target: 'node_modules/openblock-gui/src/components/modal/modal.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/connection-modal/connection-modal.css',
        target: 'node_modules/openblock-gui/src/components/connection-modal/connection-modal.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/button/button.css',
        target: 'node_modules/openblock-gui/src/components/button/button.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/stage-header/stage-header.css',
        target: 'node_modules/openblock-gui/src/components/stage-header/stage-header.css'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/alerts/index.jsx',
        target: 'node_modules/openblock-gui/src/lib/alerts/index.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/assets/icon--success.svg',
        target: 'node_modules/openblock-gui/src/lib/assets/icon--success.svg'
    },

    // Fase 1C: Common category factory files (arduinoUno and derivatives)
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/constants.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/constants.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/01-pin.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/01-pin.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/02-serial.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/02-serial.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/03-data.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/03-data.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/04-arrays.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/04-arrays.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/05-advanced.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/05-advanced.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/06-comm.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/06-comm.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/07-math.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/07-math.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/08-text.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/08-text.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/09-sdcard.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/09-sdcard.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/common/categories/10-structs.js',
        target: 'node_modules/openblock-vm/src/devices/common/categories/10-structs.js'
    },

    // Fase 1D: ST Board Extension categories
    {
        source: 'custom-packages/openblock-vm/src/devices/stBoardExtension/categories/01-motores.js',
        target: 'node_modules/openblock-vm/src/devices/stBoardExtension/categories/01-motores.js'
    },

    // Fase 1D: STB Board V2 categories
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/01-stbv2inicio.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/01-stbv2inicio.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/02-stbv2motores.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/02-stbv2motores.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/03-stbv2gyro.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/03-stbv2gyro.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/04-stbv2puertos.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/04-stbv2puertos.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/05-stbv2buttons.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/05-stbv2buttons.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/06-stbv2infrared.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/06-stbv2infrared.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/07-stbv2buzzer.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/07-stbv2buzzer.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/08-stbv2light.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/08-stbv2light.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/09-stbv2temperature.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/09-stbv2temperature.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/10-stbv2microphone.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/10-stbv2microphone.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/11-stbv2bluetooth.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/11-stbv2bluetooth.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/12-stbv2matrix.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/12-stbv2matrix.js'
    },
    {
        source: 'custom-packages/openblock-vm/src/devices/stbBoardV2/categories/13-stbv2oled.js',
        target: 'node_modules/openblock-vm/src/devices/stbBoardV2/categories/13-stbv2oled.js'
    },
    {
        source: 'custom-packages/openblock-gui/src/components/gui/icon--simulador.svg',
        target: 'node_modules/openblock-gui/src/components/gui/icon--simulador.svg'
    },
    {
        source: 'custom-packages/openblock-gui/src/containers/gui.jsx',
        target: 'node_modules/openblock-gui/src/containers/gui.jsx'
    },
    {
        source: 'custom-packages/openblock-gui/src/lib/project-fetcher-hoc.jsx',
        target: 'node_modules/openblock-gui/src/lib/project-fetcher-hoc.jsx'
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
    // Verify the npm package root exists (e.g., node_modules/openblock-vm).
    // The full parent directory (e.g., .../categories/) may not exist for new files
    // and will be created by copyFile's mkdirSync({recursive: true}).
    const targetParts = override.target.replace(/\\/g, '/').split('/');
    const packageRoot = targetParts.slice(0, 2).join('/');
    if (!fs.existsSync(path.join(rootDir, packageRoot))) {
        throw new Error(`No existe el paquete destino para aplicar el override: ${override.target}`);
    }

    copyFile(fromPath, toPath);
    console.log(`synced ${override.source} -> ${override.target}`);
}
