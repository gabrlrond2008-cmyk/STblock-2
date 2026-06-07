module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType}) {
    return {
        id: 'math',
        name: formatMessage({
            id: 'arduinoUno.category.math',
            default: 'Matemáticas',
            description: 'The name of the arduino math category'
        }),
        color1: '#59C059',
        color2: '#46B946',
        color3: '#389438',
        blocks: [
            {
                opcode: 'mathPow',
                text: formatMessage({
                    id: 'arduinoUno.math.pow',
                    default: '[BASE] elevado a [EXP]',
                    description: 'power function'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    BASE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                    EXP: {type: ArgumentType.NUMBER, defaultValue: '10'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathSqrt',
                text: formatMessage({
                    id: 'arduinoUno.math.sqrt',
                    default: 'raíz cuadrada de [NUM]',
                    description: 'square root function'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NUM: {type: ArgumentType.NUMBER, defaultValue: '16'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathAbs',
                text: formatMessage({
                    id: 'arduinoUno.math.abs',
                    default: 'valor absoluto de [NUM]',
                    description: 'absolute value function'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NUM: {type: ArgumentType.NUMBER, defaultValue: '-5'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathRound',
                text: formatMessage({
                    id: 'arduinoUno.math.round',
                    default: '[MODE] [NUM]',
                    description: 'round function'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    MODE: {type: ArgumentType.STRING, menu: 'roundMode', defaultValue: 'round'},
                    NUM: {type: ArgumentType.NUMBER, defaultValue: '3.7'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathRoundDecimals',
                text: formatMessage({
                    id: 'arduinoUno.math.roundDecimals',
                    default: 'redondear [NUM] a [DECIMALS] decimales',
                    description: 'round to specific decimal places'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    NUM: {type: ArgumentType.NUMBER, defaultValue: '3.14159'},
                    DECIMALS: {type: ArgumentType.NUMBER, defaultValue: '2'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'mathRandom',
                text: formatMessage({
                    id: 'arduinoUno.math.random',
                    default: 'número aleatorio entre [MIN] y [MAX]',
                    description: 'random number between min and max'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    MIN: {type: ArgumentType.NUMBER, defaultValue: '1'},
                    MAX: {type: ArgumentType.NUMBER, defaultValue: '100'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathRandomSeed',
                text: formatMessage({
                    id: 'arduinoUno.math.randomSeed',
                    default: 'inicializar semilla aleatoria con [SEED]',
                    description: 'set random seed'
                }),
                blockType: BlockType.COMMAND,
                arguments: {SEED: {type: ArgumentType.NUMBER, defaultValue: '12345'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathRandomSeedAnalog',
                text: formatMessage({
                    id: 'arduinoUno.math.randomSeedAnalog',
                    default: 'inicializar semilla aleatoria desde pin [PIN]',
                    description: 'set random seed from analog pin noise'
                }),
                blockType: BlockType.COMMAND,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'analogPins', defaultValue: 'A0'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'mathArraySum',
                text: formatMessage({
                    id: 'arduinoUno.math.arraySum',
                    default: 'suma de array [NAME]',
                    description: 'sum of array elements'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathArrayAverage',
                text: formatMessage({
                    id: 'arduinoUno.math.arrayAverage',
                    default: 'promedio de array [NAME]',
                    description: 'average of array elements'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathArrayMax',
                text: formatMessage({
                    id: 'arduinoUno.math.arrayMax',
                    default: 'máximo de array [NAME]',
                    description: 'maximum value in array'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathArrayMin',
                text: formatMessage({
                    id: 'arduinoUno.math.arrayMin',
                    default: 'mínimo de array [NAME]',
                    description: 'minimum value in array'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'mathArraySort',
                text: formatMessage({
                    id: 'arduinoUno.math.arraySort',
                    default: 'ordenar array [NAME] [ORDER]',
                    description: 'sort array'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    ORDER: {type: ArgumentType.STRING, menu: 'sortOrder', defaultValue: 'ASC'}
                },
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            roundMode: {items: self.ROUND_MODE_MENU},
            analogPins: {items: self.ANALOG_PINS_MENU},
            sortOrder: {
                items: [
                    {text: 'ascendente', value: 'ASC'},
                    {text: 'descendente', value: 'DESC'}
                ]
            }
        }
    };
};
