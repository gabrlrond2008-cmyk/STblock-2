module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType}) {
    return {
        id: 'arrays',
        name: formatMessage({
            id: 'arduinoUno.category.arrays',
            default: 'Arrays',
            description: 'The name of the arduino uno device arrays category'
        }),
        color1: '#9966FF',
        color2: '#774DCB',
        color3: '#774DCB',
        blocks: [
            {
                opcode: 'arrayDeclare',
                text: formatMessage({
                    id: 'arduinoUno.arrays.declare',
                    default: 'crear array [NAME] de [TYPE] con [SIZE] elementos',
                    description: 'declare an array'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    TYPE: {type: ArgumentType.STRING, menu: 'arrayType', defaultValue: 'int'},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: '10'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arrayDeclareWithValues',
                text: formatMessage({
                    id: 'arduinoUno.arrays.declareWithValues',
                    default: 'crear array [NAME] de [TYPE] con valores [VALUES]',
                    description: 'declare an array with initial values'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    TYPE: {type: ArgumentType.STRING, menu: 'arrayType', defaultValue: 'int'},
                    VALUES: {type: ArgumentType.STRING, defaultValue: '1, 2, 3, 4, 5'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'arrayGet',
                text: formatMessage({
                    id: 'arduinoUno.arrays.get',
                    default: 'obtener [NAME] en posición [INDEX]',
                    description: 'get array element'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arraySet',
                text: formatMessage({
                    id: 'arduinoUno.arrays.set',
                    default: 'poner [NAME] en posición [INDEX] a [VALUE]',
                    description: 'set array element'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    VALUE: {type: ArgumentType.STRING, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arrayLength',
                text: formatMessage({
                    id: 'arduinoUno.arrays.length',
                    default: 'longitud de [NAME]',
                    description: 'get array length'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'arrayPush',
                text: formatMessage({
                    id: 'arduinoUno.arrays.push',
                    default: 'agregar [VALUE] al final de [NAME]',
                    description: 'push to array'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    VALUE: {type: ArgumentType.STRING, defaultValue: '0'},
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arrayPop',
                text: formatMessage({
                    id: 'arduinoUno.arrays.pop',
                    default: 'quitar y obtener último de [NAME]',
                    description: 'pop from array'
                }),
                blockType: BlockType.REPORTER,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arrayInsert',
                text: formatMessage({
                    id: 'arduinoUno.arrays.insert',
                    default: 'insertar [VALUE] en [NAME] en posición [INDEX]',
                    description: 'insert into array'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    VALUE: {type: ArgumentType.STRING, defaultValue: '0'},
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arrayRemove',
                text: formatMessage({
                    id: 'arduinoUno.arrays.remove',
                    default: 'eliminar de [NAME] en posición [INDEX]',
                    description: 'remove from array'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'arrayIndexOf',
                text: formatMessage({
                    id: 'arduinoUno.arrays.indexOf',
                    default: 'posición de [VALUE] en [NAME]',
                    description: 'find index of value in array'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    VALUE: {type: ArgumentType.STRING, defaultValue: '0'},
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arrayContains',
                text: formatMessage({
                    id: 'arduinoUno.arrays.contains',
                    default: '[NAME] contiene [VALUE]?',
                    description: 'check if array contains value'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'},
                    VALUE: {type: ArgumentType.STRING, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'arrayClear',
                text: formatMessage({
                    id: 'arduinoUno.arrays.clear',
                    default: 'limpiar [NAME]',
                    description: 'clear array'
                }),
                blockType: BlockType.COMMAND,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'arrayReverse',
                text: formatMessage({
                    id: 'arduinoUno.arrays.reverse',
                    default: 'invertir [NAME]',
                    description: 'reverse array'
                }),
                blockType: BlockType.COMMAND,
                arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'miArray'}},
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            arrayType: {items: self.ARRAY_TYPE_MENU}
        }
    };
};
