module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2infrared',
        name: 'Infrarrojo',
        color1: '#8b2f6b',
        color2: '#6a214f',
        color3: '#6a214f',
        blocks: [
            {
                opcode: 'leerReceptorInfrarrojo',
                blockType: BlockType.REPORTER,
                text: 'leer receptor infrarrojo'
            },
            {
                opcode: 'senalInfrarrojaDetectada',
                blockType: BlockType.BOOLEAN,
                text: 'senal infrarroja detectada?'
            },
            {
                opcode: 'esperarHastaSenalInfrarroja',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta que se detecte senal infrarroja'
            },
            {
                opcode: 'mientrasSenalInfrarroja',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras se detecte senal infrarroja'
            },
            {
                opcode: 'contadorSenalInfrarroja',
                blockType: BlockType.REPORTER,
                text: 'contador de senales infrarrojas'
            },
            {
                opcode: 'pulsosInfrarrojosEnTiempo',
                blockType: BlockType.REPORTER,
                text: 'pulsos infrarrojos detectados en [TIME] [TIME_UNIT]',
                arguments: {
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '1'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                }
            },
            {
                opcode: 'reiniciarContadorSenalInfrarroja',
                blockType: BlockType.COMMAND,
                text: 'reiniciar contador de senales infrarrojas'
            },
            {
                opcode: 'encenderEmisorInfrarrojo',
                blockType: BlockType.COMMAND,
                text: 'encender emisor infrarrojo'
            },
            {
                opcode: 'apagarEmisorInfrarrojo',
                blockType: BlockType.COMMAND,
                text: 'apagar emisor infrarrojo'
            },
            {
                opcode: 'ponerEmisorInfrarrojo',
                blockType: BlockType.COMMAND,
                text: 'poner emisor infrarrojo en [STATE]',
                arguments: {
                    STATE: {type: ArgumentType.STRING, menu: 'STBV2_ON_OFF_MENU'}
                }
            },
            {
                opcode: 'emitirInfrarrojoPorTiempo',
                blockType: BlockType.COMMAND,
                text: 'emitir infrarrojo por [TIME] [TIME_UNIT]',
                arguments: {
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '500'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                }
            },
            {
                opcode: 'emitirPulsosInfrarrojos',
                blockType: BlockType.COMMAND,
                text: 'emitir [COUNT] pulsos infrarrojos en [TIME] [TIME_UNIT]',
                arguments: {
                    COUNT: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '1'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                }
            },
            {
                opcode: 'emisorInfrarrojoActivo',
                blockType: BlockType.BOOLEAN,
                text: 'emisor infrarrojo activo?'
            }
        ],
        menus: {
            STBV2_TIME_UNIT_MENU: self.STBV2_TIME_UNIT_MENU,
            STBV2_ON_OFF_MENU: self.STBV2_ON_OFF_MENU
        }
    };
};
