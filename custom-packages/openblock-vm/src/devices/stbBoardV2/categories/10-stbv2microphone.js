module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2microphone',
        name: 'Microfono',
        color1: '#5b5fc7',
        color2: '#44489a',
        color3: '#44489a',
        blocks: [
            {
                opcode: 'calibrarMicrofono',
                blockType: BlockType.COMMAND,
                text: 'calibrar microfono'
            },
            {
                opcode: 'leerMicrofonoRaw',
                blockType: BlockType.REPORTER,
                text: 'leer microfono'
            },
            {
                opcode: 'nivelSonido',
                blockType: BlockType.REPORTER,
                text: 'nivel de sonido'
            },
            {
                opcode: 'microfonoCalibrado',
                blockType: BlockType.BOOLEAN,
                text: 'microfono calibrado?'
            },
            {
                opcode: 'haySonidoFuerte',
                blockType: BlockType.BOOLEAN,
                text: 'hay sonido fuerte?'
            },
            {
                opcode: 'hayPocoSonido',
                blockType: BlockType.BOOLEAN,
                text: 'hay poco sonido?'
            },
            {
                opcode: 'sonidoCumple',
                blockType: BlockType.BOOLEAN,
                text: 'nivel de sonido es [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '50'}
                }
            },
            {
                opcode: 'esperarHastaSonido',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta que nivel de sonido sea [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '50'}
                }
            },
            {
                opcode: 'mientrasSonido',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras nivel de sonido sea [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '50'}
                }
            }
        ],
        menus: {
            STBV2_COMPARE_MENU: self.STBV2_COMPARE_MENU
        }
    };
};
