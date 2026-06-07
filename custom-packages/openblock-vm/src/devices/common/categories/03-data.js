module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType, DataType, BitwiseOp}) {
    return {
        id: 'data',
        name: formatMessage({
            id: 'arduinoUno.category.data',
            default: 'Datos',
            description: 'The name of the arduino uno device data category'
        }),
        color1: '#CF63CF',
        color2: '#C94FC9',
        color3: '#BD42BD',
        blocks: [
            {
                opcode: 'dataMap',
                text: formatMessage({
                    id: 'arduinoUno.data.dataMap',
                    default: 'mapear [DATA] desde ([ARG0], [ARG1]) a ([ARG2], [ARG3])',
                    description: 'arduinoUno data map'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    DATA: {type: ArgumentType.NUMBER, defaultValue: '50'},
                    ARG0: {type: ArgumentType.NUMBER, defaultValue: '1'},
                    ARG1: {type: ArgumentType.NUMBER, defaultValue: '100'},
                    ARG2: {type: ArgumentType.NUMBER, defaultValue: '1'},
                    ARG3: {type: ArgumentType.NUMBER, defaultValue: '1000'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'dataConstrain',
                text: formatMessage({
                    id: 'arduinoUno.data.dataConstrain',
                    default: 'limitar [DATA] entre ([ARG0], [ARG1])',
                    description: 'arduinoUno data constrain'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    DATA: {type: ArgumentType.NUMBER, defaultValue: '50'},
                    ARG0: {type: ArgumentType.NUMBER, defaultValue: '1'},
                    ARG1: {type: ArgumentType.NUMBER, defaultValue: '100'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'dataConvert',
                text: formatMessage({
                    id: 'arduinoUno.data.dataConvert',
                    default: 'convertir [DATA] a [TYPE]',
                    description: 'arduinoUno data convert'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    DATA: {type: ArgumentType.STRING, defaultValue: '123'},
                    TYPE: {type: ArgumentType.STRING, menu: 'dataType', defaultValue: DataType.Integer}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'dataConvertASCIICharacter',
                text: formatMessage({
                    id: 'arduinoUno.data.dataConvertASCIICharacter',
                    default: 'convertir [DATA] a carácter ASCII',
                    description: 'arduinoUno data convert to ASCII character'
                }),
                blockType: BlockType.REPORTER,
                arguments: {DATA: {type: ArgumentType.NUMBER, defaultValue: '97'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'dataConvertASCIINumber',
                text: formatMessage({
                    id: 'arduinoUno.data.dataConvertASCIINumber',
                    default: 'convertir [DATA] a número ASCII',
                    description: 'arduinoUno data convert to ASCII nubmer'
                }),
                blockType: BlockType.REPORTER,
                arguments: {DATA: {type: ArgumentType.STRING, defaultValue: 'a'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'bitwiseOp',
                text: 'operación binaria [OP] de [A] y [B]',
                blockType: BlockType.REPORTER,
                arguments: {
                    OP: {type: ArgumentType.STRING, menu: 'bitwise', defaultValue: BitwiseOp.And},
                    A: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    B: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'bitwiseNot',
                text: 'operación binaria NOT de [A]',
                blockType: BlockType.REPORTER,
                arguments: {A: {type: ArgumentType.NUMBER, defaultValue: '0'}},
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            dataType: {items: self.DATA_TYPE_MENU},
            bitwise: {items: self.BITWISE_MENU}
        }
    };
};
