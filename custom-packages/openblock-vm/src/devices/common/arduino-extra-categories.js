const formatMessage = require('format-message');

const debugLog = message => {
    const line = `[arduino-extra-categories] ${new Date().toISOString()} ${message}\n`;
    // eslint-disable-next-line no-console
    console.error(line.trim());
};

const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const ProgramModeType = require('../../extension-support/program-mode-type');

const EXTRA_STUBS = [
    'i2cBegin',
    'i2cSetClock',
    'i2cBeginTransmission',
    'i2cWriteByte',
    'i2cWriteString',
    'i2cEndTransmission',
    'i2cRequestFrom',
    'i2cAvailable',
    'i2cRead',
    'i2cScan',
    'spiBegin',
    'spiSettings',
    'spiBeginTransaction',
    'spiTransfer',
    'spiTransferArray',
    'spiEndTransaction',
    'spiEnd',
    'mathPow',
    'mathSqrt',
    'mathAbs',
    'mathRound',
    'mathRoundDecimals',
    'mathRandom',
    'mathRandomSeed',
    'mathRandomSeedAnalog',
    'mathArraySum',
    'mathArrayAverage',
    'mathArrayMax',
    'mathArrayMin',
    'mathArraySort',
    'textLength',
    'textCharAt',
    'textSubstring',
    'textCase',
    'textTrim',
    'textStartsWith',
    'textEndsWith',
    'textIndexOf',
    'textReplace',
    'textRepeat',
    'textToAscii',
    'textFromAscii',
    'sdBegin',
    'sdExists',
    'sdOpen',
    'sdClose',
    'sdWrite',
    'sdWriteLine',
    'sdReadLine',
    'sdReadAll',
    'sdAvailable',
    'sdRemove',
    'sdMkdir',
    'sdFileSize',
    'multiSerialBegin',
    'multiSerialPrint',
    'multiSerialAvailable',
    'multiSerialReadAByte',
    'dataMap',
    'dataConstrain',
    'dataConvert',
    'dataConvertASCIICharacter',
    'dataConvertASCIINumber',
    'attachInterrupt',
    'detachInterrupt',
    'serialBegin',
    'serialPrint',
    'serialAvailable',
    'serialReadAByte'
];

const pickMenu = ctx => ctx.PINS_MENU || ctx.OUT_PINS_MENU || [];
const pickAnalogMenu = ctx => ctx.ANALOG_PINS_MENU || pickMenu(ctx);

const buildSdPinsMenu = ctx => {
    const pins = pickMenu(ctx);
    const preferred = ['10', '4', '5', '15', '53'];
    const selected = pins.filter(item => preferred.includes(String(item.value)));
    return selected.length ? selected : pins;
};

const stripProgramModeFromBlocks = blocks => blocks.map(block => {
    if (typeof block === 'string') return block;
    const {programMode, ...rest} = block;
    return rest;
});

const createCategories = ctx => [
    {
        id: 'comm',
        name: formatMessage({
            id: 'arduinoExtra.category.comm',
            default: 'Comunicación'
        }),
        color1: '#FF6680',
        color2: '#FF4D6A',
        color3: '#FF3355',
        blocks: [
            {
                opcode: 'i2cBegin',
                text: 'iniciar I2C',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cSetClock',
                text: 'I2C configurar velocidad [SPEED]',
                blockType: BlockType.COMMAND,
                arguments: {
                    SPEED: {type: ArgumentType.STRING, menu: 'i2cSpeed', defaultValue: '100000'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cBeginTransmission',
                text: 'I2C iniciar transmisión a dirección [ADDR]',
                blockType: BlockType.COMMAND,
                arguments: {
                    ADDR: {type: ArgumentType.STRING, defaultValue: '0x3C'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cWriteByte',
                text: 'I2C escribir byte [DATA]',
                blockType: BlockType.COMMAND,
                arguments: {
                    DATA: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cWriteString',
                text: 'I2C escribir texto [TEXT]',
                blockType: BlockType.COMMAND,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cEndTransmission',
                text: 'I2C finalizar transmisión',
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'i2cRequestFrom',
                text: 'I2C solicitar [COUNT] bytes de [ADDR]',
                blockType: BlockType.COMMAND,
                arguments: {
                    COUNT: {type: ArgumentType.NUMBER, defaultValue: '6'},
                    ADDR: {type: ArgumentType.STRING, defaultValue: '0x68'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cAvailable',
                text: 'I2C bytes disponibles',
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cRead',
                text: 'I2C leer byte',
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cScan',
                text: 'I2C escanear dispositivos (imprimir en Serial)',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'spiBegin',
                text: 'iniciar SPI',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiSettings',
                text: 'SPI configurar velocidad [SPEED] Hz orden [ORDER] modo [MODE]',
                blockType: BlockType.COMMAND,
                arguments: {
                    SPEED: {type: ArgumentType.NUMBER, defaultValue: '4000000'},
                    ORDER: {type: ArgumentType.STRING, menu: 'spiOrder', defaultValue: 'MSBFIRST'},
                    MODE: {type: ArgumentType.STRING, menu: 'spiMode', defaultValue: 'SPI_MODE0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiBeginTransaction',
                text: 'SPI iniciar transacción CS pin [PIN]',
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '10'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiTransfer',
                text: 'SPI transferir byte [DATA]',
                blockType: BlockType.REPORTER,
                arguments: {
                    DATA: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiTransferArray',
                text: 'SPI transferir array [NAME] tamaño [SIZE]',
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'datos'},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: '8'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiEndTransaction',
                text: 'SPI finalizar transacción CS pin [PIN]',
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '10'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiEnd',
                text: 'finalizar SPI',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            pins: {items: pickMenu(ctx)},
            spiMode: {items: ctx.SPI_MODE_MENU},
            spiOrder: {items: ctx.SPI_ORDER_MENU},
            i2cSpeed: {items: ctx.I2C_SPEED_MENU}
        }
    },
    {
        id: 'math',
        name: formatMessage({
            id: 'arduinoExtra.category.math',
            default: 'Matemáticas'
        }),
        color1: '#59C059',
        color2: '#46B946',
        color3: '#389438',
        blocks: [
            {opcode: 'mathPow', text: '[BASE] elevado a [EXP]', blockType: BlockType.REPORTER, arguments: {BASE: {type: ArgumentType.NUMBER, defaultValue: '2'}, EXP: {type: ArgumentType.NUMBER, defaultValue: '10'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathSqrt', text: 'raíz cuadrada de [NUM]', blockType: BlockType.REPORTER, arguments: {NUM: {type: ArgumentType.NUMBER, defaultValue: '16'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathAbs', text: 'valor absoluto de [NUM]', blockType: BlockType.REPORTER, arguments: {NUM: {type: ArgumentType.NUMBER, defaultValue: '-5'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathRound', text: '[MODE] [NUM]', blockType: BlockType.REPORTER, arguments: {MODE: {type: ArgumentType.STRING, menu: 'roundMode', defaultValue: 'round'}, NUM: {type: ArgumentType.NUMBER, defaultValue: '3.7'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathRoundDecimals', text: 'redondear [NUM] a [DECIMALS] decimales', blockType: BlockType.REPORTER, arguments: {NUM: {type: ArgumentType.NUMBER, defaultValue: '3.14159'}, DECIMALS: {type: ArgumentType.NUMBER, defaultValue: '2'}}, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'mathRandom', text: 'número aleatorio entre [MIN] y [MAX]', blockType: BlockType.REPORTER, arguments: {MIN: {type: ArgumentType.NUMBER, defaultValue: '1'}, MAX: {type: ArgumentType.NUMBER, defaultValue: '100'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathRandomSeed', text: 'inicializar semilla aleatoria con [SEED]', blockType: BlockType.COMMAND, arguments: {SEED: {type: ArgumentType.NUMBER, defaultValue: '12345'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathRandomSeedAnalog', text: 'inicializar semilla aleatoria desde pin [PIN]', blockType: BlockType.COMMAND, arguments: {PIN: {type: ArgumentType.STRING, menu: 'analogPins', defaultValue: 'A0'}}, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'mathArraySum', text: 'suma de array [NAME]', blockType: BlockType.REPORTER, arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathArrayAverage', text: 'promedio de array [NAME]', blockType: BlockType.REPORTER, arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathArrayMax', text: 'máximo de array [NAME]', blockType: BlockType.REPORTER, arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathArrayMin', text: 'mínimo de array [NAME]', blockType: BlockType.REPORTER, arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'mathArraySort', text: 'ordenar array [NAME] en [ORDER]', blockType: BlockType.COMMAND, arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}, ORDER: {type: ArgumentType.STRING, menu: 'sortOrder', defaultValue: 'ASC'}}, programMode: [ProgramModeType.UPLOAD]}
        ],
        menus: {
            analogPins: {items: pickAnalogMenu(ctx)},
            roundMode: {items: ctx.ROUND_MODE_MENU},
            sortOrder: {items: [{text: 'ascendente', value: 'ASC'}, {text: 'descendente', value: 'DESC'}]}
        }
    },
    {
        id: 'text',
        name: formatMessage({
            id: 'arduinoExtra.category.text',
            default: 'Texto'
        }),
        color1: '#9966FF',
        color2: '#855CD6',
        color3: '#774DCB',
        blocks: [
            {opcode: 'textLength', text: 'longitud de [TEXT]', blockType: BlockType.REPORTER, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'textCharAt', text: 'caracter en posición [POS] de [TEXT]', blockType: BlockType.REPORTER, arguments: {POS: {type: ArgumentType.NUMBER, defaultValue: '0'}, TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'textSubstring', text: 'texto [TEXT] subcadena desde [START] hasta [END]', blockType: BlockType.REPORTER, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'Arduino'}, START: {type: ArgumentType.NUMBER, defaultValue: '0'}, END: {type: ArgumentType.NUMBER, defaultValue: '3'}}, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'textCase', text: 'texto [TEXT] en [CASE]', blockType: BlockType.REPORTER, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola Mundo'}, CASE: {type: ArgumentType.STRING, menu: 'textCase', defaultValue: 'upper'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'textTrim', text: 'texto [TEXT] sin espacios', blockType: BlockType.REPORTER, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: '  hola  '}}, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'textStartsWith', text: 'texto [TEXT] empieza con [PREFIX]', blockType: BlockType.BOOLEAN, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'Arduino'}, PREFIX: {type: ArgumentType.STRING, defaultValue: 'Ard'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'textEndsWith', text: 'texto [TEXT] termina con [SUFFIX]', blockType: BlockType.BOOLEAN, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'setup.cpp'}, SUFFIX: {type: ArgumentType.STRING, defaultValue: '.cpp'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'textIndexOf', text: 'posición de [SEARCH] en [TEXT]', blockType: BlockType.REPORTER, arguments: {SEARCH: {type: ArgumentType.STRING, defaultValue: 'du'}, TEXT: {type: ArgumentType.STRING, defaultValue: 'Arduino'}}, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'textReplace', text: 'reemplazar en [TEXT] [OLD] por [NEW]', blockType: BlockType.REPORTER, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola Mundo'}, OLD: {type: ArgumentType.STRING, defaultValue: 'Mundo'}, NEW: {type: ArgumentType.STRING, defaultValue: 'Arduino'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'textRepeat', text: 'texto [TEXT] repetir [COUNT] veces', blockType: BlockType.REPORTER, arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'}, COUNT: {type: ArgumentType.NUMBER, defaultValue: '3'}}, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'textToAscii', text: 'código ASCII de [CHAR]', blockType: BlockType.REPORTER, arguments: {CHAR: {type: ArgumentType.STRING, defaultValue: 'A'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'textFromAscii', text: 'caracter de ASCII [CODE]', blockType: BlockType.REPORTER, arguments: {CODE: {type: ArgumentType.NUMBER, defaultValue: '65'}}, programMode: [ProgramModeType.UPLOAD]}
        ],
        menus: {
            textCase: {items: ctx.TEXT_CASE_MENU}
        }
    },
    {
        id: 'sdcard',
        name: formatMessage({
            id: 'arduinoExtra.category.sdcard',
            default: 'SD Card'
        }),
        color1: '#FF8C1A',
        color2: '#E67E17',
        color3: '#CC7015',
        blocks: [
            {opcode: 'sdBegin', text: 'iniciar SD en pin CS [PIN]', blockType: BlockType.BOOLEAN, arguments: {PIN: {type: ArgumentType.STRING, menu: 'sdCsPins', defaultValue: '10'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdExists', text: 'SD archivo [FILENAME] existe', blockType: BlockType.BOOLEAN, arguments: {FILENAME: {type: ArgumentType.STRING, defaultValue: 'data.txt'}}, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'sdOpen', text: 'SD abrir archivo [FILENAME] modo [MODE]', blockType: BlockType.BOOLEAN, arguments: {FILENAME: {type: ArgumentType.STRING, defaultValue: 'data.txt'}, MODE: {type: ArgumentType.STRING, menu: 'fileMode', defaultValue: 'FILE_WRITE'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdClose', text: 'SD cerrar archivo', blockType: BlockType.COMMAND, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'sdWrite', text: 'SD escribir [DATA]', blockType: BlockType.COMMAND, arguments: {DATA: {type: ArgumentType.STRING, defaultValue: 'datos'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdWriteLine', text: 'SD escribir línea [DATA]', blockType: BlockType.COMMAND, arguments: {DATA: {type: ArgumentType.STRING, defaultValue: 'datos'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdReadLine', text: 'SD leer línea', blockType: BlockType.REPORTER, disableMonitor: true, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdReadAll', text: 'SD leer todo el archivo', blockType: BlockType.REPORTER, disableMonitor: true, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdAvailable', text: 'SD hay datos disponibles', blockType: BlockType.BOOLEAN, programMode: [ProgramModeType.UPLOAD]},
            '---',
            {opcode: 'sdRemove', text: 'SD eliminar archivo [FILENAME]', blockType: BlockType.BOOLEAN, arguments: {FILENAME: {type: ArgumentType.STRING, defaultValue: 'old.txt'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdMkdir', text: 'SD crear directorio [DIRNAME]', blockType: BlockType.BOOLEAN, arguments: {DIRNAME: {type: ArgumentType.STRING, defaultValue: 'logs'}}, programMode: [ProgramModeType.UPLOAD]},
            {opcode: 'sdFileSize', text: 'SD tamaño del archivo abierto', blockType: BlockType.REPORTER, disableMonitor: true, programMode: [ProgramModeType.UPLOAD]}
        ],
        menus: {
            fileMode: {items: ctx.FILE_MODE_MENU},
            sdCsPins: {items: ctx.SD_CS_PINS_MENU}
        }
    }
].map(category => ({
    ...category,
    blocks: stripProgramModeFromBlocks(category.blocks)
}));

const defineGetterIfMissing = (proto, name, getter) => {
    if (Object.getOwnPropertyDescriptor(proto, name)) return;
    Object.defineProperty(proto, name, {get: getter});
};

const ensureMenus = proto => {
    defineGetterIfMissing(proto, 'SPI_MODE_MENU', () => [
        {text: 'Modo 0 (CPOL=0, CPHA=0)', value: 'SPI_MODE0'},
        {text: 'Modo 1 (CPOL=0, CPHA=1)', value: 'SPI_MODE1'},
        {text: 'Modo 2 (CPOL=1, CPHA=0)', value: 'SPI_MODE2'},
        {text: 'Modo 3 (CPOL=1, CPHA=1)', value: 'SPI_MODE3'}
    ]);
    defineGetterIfMissing(proto, 'SPI_ORDER_MENU', () => [
        {text: 'MSB primero (MSBFIRST)', value: 'MSBFIRST'},
        {text: 'LSB primero (LSBFIRST)', value: 'LSBFIRST'}
    ]);
    defineGetterIfMissing(proto, 'I2C_SPEED_MENU', () => [
        {text: '100 kHz (estándar)', value: '100000'},
        {text: '400 kHz (rápido)', value: '400000'}
    ]);
    defineGetterIfMissing(proto, 'ROUND_MODE_MENU', () => [
        {text: 'redondear', value: 'round'},
        {text: 'hacia arriba (ceil)', value: 'ceil'},
        {text: 'hacia abajo (floor)', value: 'floor'}
    ]);
    defineGetterIfMissing(proto, 'TEXT_CASE_MENU', () => [
        {text: 'mayúsculas', value: 'upper'},
        {text: 'minúsculas', value: 'lower'}
    ]);
    defineGetterIfMissing(proto, 'FILE_MODE_MENU', () => [
        {text: 'escritura (FILE_WRITE)', value: 'FILE_WRITE'},
        {text: 'lectura (FILE_READ)', value: 'FILE_READ'}
    ]);
    defineGetterIfMissing(proto, 'SD_CS_PINS_MENU', function () {
        return buildSdPinsMenu(this);
    });
};

const ensureStubs = proto => {
    for (const name of EXTRA_STUBS) {
        if (!proto[name]) {
            proto[name] = function () {
                return Promise.resolve();
            };
        }
    }
};

const applyArduinoExtraCategories = DeviceClass => {
    if (!DeviceClass || DeviceClass.prototype.__arduinoExtraCategoriesApplied) return;
    const proto = DeviceClass.prototype;
    ensureMenus(proto);
    ensureStubs(proto);
    const originalGetInfo = proto.getInfo;
    proto.getInfo = function () {
        if (typeof originalGetInfo !== 'function') {
            debugLog(`originalGetInfo missing for device class ${(DeviceClass && DeviceClass.name) || 'unknown'}`);
            return createCategories(this);
        }
        const info = originalGetInfo.call(this);
        return [...info, ...createCategories(this)];
    };
    Object.defineProperty(proto, '__arduinoExtraCategoriesApplied', {
        value: true,
        enumerable: false,
        configurable: false
    });
};

module.exports = {
    applyArduinoExtraCategories
};
