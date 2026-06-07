module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType}) {
    return {
        id: 'text',
        name: formatMessage({
            id: 'arduinoUno.category.text',
            default: 'Texto',
            description: 'The name of the arduino text manipulation category'
        }),
        color1: '#FFAB19',
        color2: '#EC9C13',
        color3: '#CF8B17',
        blocks: [
            {
                opcode: 'textLength',
                text: formatMessage({
                    id: 'arduinoUno.text.length',
                    default: 'longitud de [TEXT]',
                    description: 'get string length'
                }),
                blockType: BlockType.REPORTER,
                arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'textCharAt',
                text: formatMessage({
                    id: 'arduinoUno.text.charAt',
                    default: 'caracter en posici\u00F3n [POS] de [TEXT]',
                    description: 'get character at position'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    POS: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'textSubstring',
                text: formatMessage({
                    id: 'arduinoUno.text.substring',
                    default: 'texto [TEXT] subcadena desde [START] hasta [END]',
                    description: 'get substring'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Arduino'},
                    START: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    END: {type: ArgumentType.NUMBER, defaultValue: '3'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'textCase',
                text: formatMessage({
                    id: 'arduinoUno.text.case',
                    default: 'texto [TEXT] en [CASE]',
                    description: 'convert text to upper or lower case'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola Mundo'},
                    CASE: {type: ArgumentType.STRING, menu: 'textCase', defaultValue: 'upper'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'textTrim',
                text: formatMessage({
                    id: 'arduinoUno.text.trim',
                    default: 'texto [TEXT] sin espacios',
                    description: 'trim whitespace from string'
                }),
                blockType: BlockType.REPORTER,
                arguments: {TEXT: {type: ArgumentType.STRING, defaultValue: '  hola  '}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'textStartsWith',
                text: formatMessage({
                    id: 'arduinoUno.text.startsWith',
                    default: 'texto [TEXT] empieza con [PREFIX]',
                    description: 'check if string starts with'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Arduino'},
                    PREFIX: {type: ArgumentType.STRING, defaultValue: 'Ard'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'textEndsWith',
                text: formatMessage({
                    id: 'arduinoUno.text.endsWith',
                    default: 'texto [TEXT] termina con [SUFFIX]',
                    description: 'check if string ends with'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'setup.cpp'},
                    SUFFIX: {type: ArgumentType.STRING, defaultValue: '.cpp'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'textIndexOf',
                text: formatMessage({
                    id: 'arduinoUno.text.indexOf',
                    default: 'posici\u00F3n de [SEARCH] en [TEXT]',
                    description: 'find position of substring'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    SEARCH: {type: ArgumentType.STRING, defaultValue: 'du'},
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Arduino'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'textReplace',
                text: formatMessage({
                    id: 'arduinoUno.text.replace',
                    default: 'reemplazar en [TEXT] [OLD] por [NEW]',
                    description: 'replace text'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola Mundo'},
                    OLD: {type: ArgumentType.STRING, defaultValue: 'Mundo'},
                    NEW: {type: ArgumentType.STRING, defaultValue: 'Arduino'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'textRepeat',
                text: formatMessage({
                    id: 'arduinoUno.text.repeat',
                    default: 'texto [TEXT] repetir [COUNT] veces',
                    description: 'repeat text'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'},
                    COUNT: {type: ArgumentType.NUMBER, defaultValue: '3'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'textToAscii',
                text: formatMessage({
                    id: 'arduinoUno.text.toAscii',
                    default: 'c\u00F3digo ASCII de [CHAR]',
                    description: 'get ASCII code of character'
                }),
                blockType: BlockType.REPORTER,
                arguments: {CHAR: {type: ArgumentType.STRING, defaultValue: 'A'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'textFromAscii',
                text: formatMessage({
                    id: 'arduinoUno.text.fromAscii',
                    default: 'caracter de ASCII [CODE]',
                    description: 'get character from ASCII code'
                }),
                blockType: BlockType.REPORTER,
                arguments: {CODE: {type: ArgumentType.NUMBER, defaultValue: '65'}},
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            textCase: {items: self.TEXT_CASE_MENU}
        }
    };
};
