module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType, Buadrate, Eol}) {
    return {
        id: 'serial',
        name: formatMessage({
            id: 'arduinoUno.category.serial',
            default: 'Serie',
            description: 'The name of the arduino uno device serial category'
        }),
        color1: '#9966FF',
        color2: '#774DCB',
        color3: '#774DCB',
        blocks: [
            {
                opcode: 'serialBegin',
                text: formatMessage({
                    id: 'arduinoUno.serial.serialBegin',
                    default: 'iniciar puerto serie a [VALUE] baudios',
                    description: 'arduinoUno serial begin'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    VALUE: {type: ArgumentType.STRING, menu: 'baudrate', defaultValue: Buadrate.B9600}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'serialPrint',
                text: formatMessage({
                    id: 'arduinoUno.serial.serialPrint',
                    default: 'serie imprimir [VALUE] [EOL]',
                    description: 'arduinoUno serial print'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    VALUE: {type: ArgumentType.STRING, defaultValue: 'Hello OpenBlock'},
                    EOL: {type: ArgumentType.STRING, menu: 'eol', defaultValue: Eol.Warp}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'serialAvailable',
                text: formatMessage({
                    id: 'arduinoUno.serial.serialAvailable',
                    default: 'cantidad de datos disponibles en serie',
                    description: 'arduinoUno serial available data length'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'serialReadAByte',
                text: formatMessage({
                    id: 'arduinoUno.serial.serialReadAByte',
                    default: 'leer un byte del puerto serie',
                    description: 'arduinoUno serial read a byte'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            baudrate: {items: self.BAUDTATE_MENU},
            eol: {items: self.EOL_MENU}
        }
    };
};
