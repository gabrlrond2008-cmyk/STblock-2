module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2bluetooth',
        name: 'Bluetooth',
        color1: '#1c6fd6',
        color2: '#1557a8',
        color3: '#1557a8',
        blocks: [
            {
                opcode: 'iniciarBluetooth',
                blockType: BlockType.COMMAND,
                text: 'iniciar bluetooth a [BAUD] baudios',
                arguments: {
                    BAUD: {type: ArgumentType.NUMBER, defaultValue: '9600'}
                }
            },
            {
                opcode: 'cerrarBluetooth',
                blockType: BlockType.COMMAND,
                text: 'cerrar bluetooth'
            },
            {
                opcode: 'bluetoothIniciado',
                blockType: BlockType.BOOLEAN,
                text: 'bluetooth iniciado?'
            },
            {
                opcode: 'hayDatosBluetooth',
                blockType: BlockType.BOOLEAN,
                text: 'hay datos bluetooth?'
            },
            {
                opcode: 'bytesBluetoothDisponibles',
                blockType: BlockType.REPORTER,
                text: 'bytes bluetooth disponibles'
            },
            {
                opcode: 'enviarTextoBluetooth',
                blockType: BlockType.COMMAND,
                text: 'enviar texto bluetooth [TEXT]',
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'hola'}
                }
            },
            {
                opcode: 'enviarLineaBluetooth',
                blockType: BlockType.COMMAND,
                text: 'enviar linea bluetooth [TEXT]',
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'hola'}
                }
            },
            {
                opcode: 'enviarNumeroBluetooth',
                blockType: BlockType.COMMAND,
                text: 'enviar numero bluetooth [VALUE]',
                arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '123'}
                }
            },
            {
                opcode: 'enviarByteBluetooth',
                blockType: BlockType.COMMAND,
                text: 'enviar byte bluetooth [VALUE]',
                arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '65'}
                }
            },
            {
                opcode: 'leerByteBluetooth',
                blockType: BlockType.REPORTER,
                text: 'leer byte bluetooth'
            },
            {
                opcode: 'leerTextoBluetooth',
                blockType: BlockType.REPORTER,
                text: 'leer texto bluetooth'
            },
            {
                opcode: 'leerLineaBluetooth',
                blockType: BlockType.REPORTER,
                text: 'leer linea bluetooth'
            },
            {
                opcode: 'limpiarBufferBluetooth',
                blockType: BlockType.COMMAND,
                text: 'limpiar buffer bluetooth'
            },
            {
                opcode: 'esperarHastaDatoBluetooth',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta recibir dato bluetooth'
            },
            {
                opcode: 'mientrasHayaDatosBluetooth',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras haya datos bluetooth'
            }
        ]
    };
};
