module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType}) {
    return {
        id: 'structs',
        name: formatMessage({
            id: 'arduinoUno.category.structs',
            default: 'Estructuras',
            description: 'The name of the arduino structs category'
        }),
        color1: '#CF63CF',
        color2: '#C94FC9',
        color3: '#BD42BD',
        blocks: [
            {
                opcode: 'structDefine',
                text: formatMessage({
                    id: 'arduinoUno.structs.define',
                    default: 'definir estructura [NAME] con campos [FIELDS]',
                    description: 'define a struct with fields'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'Sensor'},
                    FIELDS: {type: ArgumentType.STRING, defaultValue: 'temp:float, hum:int, activo:bool'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'structCreate',
                text: formatMessage({
                    id: 'arduinoUno.structs.create',
                    default: 'crear variable [VARNAME] de tipo [STRUCTNAME]',
                    description: 'create struct variable'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    VARNAME: {type: ArgumentType.STRING, defaultValue: 'miSensor'},
                    STRUCTNAME: {type: ArgumentType.STRING, defaultValue: 'Sensor'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'structSet',
                text: formatMessage({
                    id: 'arduinoUno.structs.set',
                    default: 'poner [VARNAME].[FIELD] en [VALUE]',
                    description: 'set struct field value'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    VARNAME: {type: ArgumentType.STRING, defaultValue: 'miSensor'},
                    FIELD: {type: ArgumentType.STRING, defaultValue: 'temp'},
                    VALUE: {type: ArgumentType.STRING, defaultValue: '25.5'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'structGet',
                text: formatMessage({
                    id: 'arduinoUno.structs.get',
                    default: 'obtener [VARNAME].[FIELD]',
                    description: 'get struct field value'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    VARNAME: {type: ArgumentType.STRING, defaultValue: 'miSensor'},
                    FIELD: {type: ArgumentType.STRING, defaultValue: 'temp'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'structArrayCreate',
                text: formatMessage({
                    id: 'arduinoUno.structs.arrayCreate',
                    default: 'crear array [ARRNAME] de [STRUCTNAME] tama\u00F1o [SIZE]',
                    description: 'create array of structs'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    ARRNAME: {type: ArgumentType.STRING, defaultValue: 'sensores'},
                    STRUCTNAME: {type: ArgumentType.STRING, defaultValue: 'Sensor'},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: '5'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'structArraySet',
                text: formatMessage({
                    id: 'arduinoUno.structs.arraySet',
                    default: 'poner [ARRNAME][[INDEX]].[FIELD] en [VALUE]',
                    description: 'set struct array element field'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    ARRNAME: {type: ArgumentType.STRING, defaultValue: 'sensores'},
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    FIELD: {type: ArgumentType.STRING, defaultValue: 'temp'},
                    VALUE: {type: ArgumentType.STRING, defaultValue: '30.0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'structArrayGet',
                text: formatMessage({
                    id: 'arduinoUno.structs.arrayGet',
                    default: 'obtener [ARRNAME][[INDEX]].[FIELD]',
                    description: 'get struct array element field'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    ARRNAME: {type: ArgumentType.STRING, defaultValue: 'sensores'},
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    FIELD: {type: ArgumentType.STRING, defaultValue: 'temp'}
                },
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            fieldType: {items: self.STRUCT_FIELD_TYPE_MENU}
        }
    };
};
