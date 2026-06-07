module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2buzzer',
        name: 'Buzzer',
        color1: '#c53b2a',
        color2: '#992c20',
        color3: '#992c20',
        blocks: [
            {
                opcode: 'encenderBuzzer',
                blockType: BlockType.COMMAND,
                text: 'encender buzzer'
            },
            {
                opcode: 'apagarBuzzer',
                blockType: BlockType.COMMAND,
                text: 'apagar buzzer'
            },
            {
                opcode: 'tocarTonoBuzzer',
                blockType: BlockType.COMMAND,
                text: 'tocar tono [FREQ] hz por [TIME] [TIME_UNIT]',
                arguments: {
                    FREQ: {type: ArgumentType.NUMBER, defaultValue: '440'},
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '500'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                }
            },
            {
                opcode: 'tocarNotaBuzzer',
                blockType: BlockType.COMMAND,
                text: 'tocar nota [NOTE] por [TIME] [TIME_UNIT]',
                arguments: {
                    NOTE: {type: ArgumentType.STRING, menu: 'STBV2_NOTE_MENU'},
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '500'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                }
            },
            {
                opcode: 'tocarTonoContinuoBuzzer',
                blockType: BlockType.COMMAND,
                text: 'tocar tono continuo [FREQ] hz',
                arguments: {
                    FREQ: {type: ArgumentType.NUMBER, defaultValue: '440'}
                }
            },
            {
                opcode: 'tocarNotaContinuaBuzzer',
                blockType: BlockType.COMMAND,
                text: 'tocar nota continua [NOTE]',
                arguments: {
                    NOTE: {type: ArgumentType.STRING, menu: 'STBV2_NOTE_MENU'}
                }
            },
            {
                opcode: 'silencioBuzzer',
                blockType: BlockType.COMMAND,
                text: 'silencio por [TIME] [TIME_UNIT]',
                arguments: {
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '250'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                }
            },
            {
                opcode: 'buzzerActivo',
                blockType: BlockType.BOOLEAN,
                text: 'buzzer activo?'
            },
            {
                opcode: 'frecuenciaBuzzer',
                blockType: BlockType.REPORTER,
                text: 'frecuencia del buzzer'
            }
        ],
        menus: {
            STBV2_TIME_UNIT_MENU: self.STBV2_TIME_UNIT_MENU,
            STBV2_NOTE_MENU: self.STBV2_NOTE_MENU
        }
    };
};
