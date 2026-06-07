module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType}) {
    return {
        id: 'comm',
        name: formatMessage({
            id: 'arduinoUno.category.comm',
            default: 'Comunicación',
            description: 'The name of the arduino communication category (I2C/SPI)'
        }),
        color1: '#FF6680',
        color2: '#FF4D6A',
        color3: '#FF3355',
        blocks: [
            {
                opcode: 'i2cBegin',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cBegin',
                    default: 'iniciar I2C',
                    description: 'initialize I2C bus'
                }),
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cSetClock',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cSetClock',
                    default: 'I2C configurar velocidad [SPEED]',
                    description: 'set I2C clock speed'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    SPEED: {type: ArgumentType.STRING, menu: 'i2cSpeed', defaultValue: '100000'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cBeginTransmission',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cBeginTransmission',
                    default: 'I2C iniciar transmisión a dirección [ADDR]',
                    description: 'begin I2C transmission to address'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    ADDR: {type: ArgumentType.STRING, defaultValue: '0x3C'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cWriteByte',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cWriteByte',
                    default: 'I2C escribir byte [DATA]',
                    description: 'write byte to I2C'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    DATA: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cWriteString',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cWriteString',
                    default: 'I2C escribir texto [TEXT]',
                    description: 'write string to I2C'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hola'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cEndTransmission',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cEndTransmission',
                    default: 'I2C finalizar transmisión',
                    description: 'end I2C transmission and get status'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'i2cRequestFrom',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cRequestFrom',
                    default: 'I2C solicitar [COUNT] bytes de [ADDR]',
                    description: 'request bytes from I2C device'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    COUNT: {type: ArgumentType.NUMBER, defaultValue: '6'},
                    ADDR: {type: ArgumentType.STRING, defaultValue: '0x68'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cAvailable',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cAvailable',
                    default: 'I2C bytes disponibles',
                    description: 'get available I2C bytes'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cRead',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cRead',
                    default: 'I2C leer byte',
                    description: 'read byte from I2C'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'i2cScan',
                text: formatMessage({
                    id: 'arduinoUno.comm.i2cScan',
                    default: 'I2C escanear dispositivos (imprimir en Serial)',
                    description: 'scan I2C bus for devices'
                }),
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'spiBegin',
                text: formatMessage({
                    id: 'arduinoUno.comm.spiBegin',
                    default: 'iniciar SPI',
                    description: 'initialize SPI bus'
                }),
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiSettings',
                text: formatMessage({
                    id: 'arduinoUno.comm.spiSettings',
                    default: 'SPI configurar velocidad [SPEED] Hz orden [ORDER] modo [MODE]',
                    description: 'configure SPI settings'
                }),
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
                text: formatMessage({
                    id: 'arduinoUno.comm.spiBeginTransaction',
                    default: 'SPI iniciar transacción CS pin [PIN]',
                    description: 'begin SPI transaction with CS pin'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '10'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiTransfer',
                text: formatMessage({
                    id: 'arduinoUno.comm.spiTransfer',
                    default: 'SPI transferir byte [DATA]',
                    description: 'transfer byte over SPI'
                }),
                blockType: BlockType.REPORTER,
                arguments: {
                    DATA: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiTransferArray',
                text: formatMessage({
                    id: 'arduinoUno.comm.spiTransferArray',
                    default: 'SPI transferir array [NAME] tamaño [SIZE]',
                    description: 'transfer array over SPI'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'datos'},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: '8'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiEndTransaction',
                text: formatMessage({
                    id: 'arduinoUno.comm.spiEndTransaction',
                    default: 'SPI finalizar transacción CS pin [PIN]',
                    description: 'end SPI transaction with CS pin'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '10'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'spiEnd',
                text: formatMessage({
                    id: 'arduinoUno.comm.spiEnd',
                    default: 'finalizar SPI',
                    description: 'end SPI bus'
                }),
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            pins: {items: self.PINS_MENU},
            spiMode: {items: self.SPI_MODE_MENU},
            spiOrder: {items: self.SPI_ORDER_MENU},
            i2cSpeed: {items: self.I2C_SPEED_MENU}
        }
    };
};
