module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2buttons',
        name: 'Botones',
        color1: '#b85c00',
        color2: '#934700',
        color3: '#934700',
        blocks: [
            {
                opcode: 'leerBoton',
                blockType: BlockType.REPORTER,
                text: 'leer boton [BUTTON]',
                arguments: {
                    BUTTON: {type: ArgumentType.STRING, menu: 'STBV2_BUTTON_MENU'}
                }
            },
            {
                opcode: 'botonPresionado',
                blockType: BlockType.BOOLEAN,
                text: 'boton [BUTTON] presionado?',
                arguments: {
                    BUTTON: {type: ArgumentType.STRING, menu: 'STBV2_BUTTON_MENU'}
                }
            },
            {
                opcode: 'esperarHastaBotonPresionado',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta que boton [BUTTON] sea presionado',
                arguments: {
                    BUTTON: {type: ArgumentType.STRING, menu: 'STBV2_BUTTON_MENU'}
                }
            },
            {
                opcode: 'mientrasBotonPresionado',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras boton [BUTTON] este presionado',
                arguments: {
                    BUTTON: {type: ArgumentType.STRING, menu: 'STBV2_BUTTON_MENU'}
                }
            },
            {
                opcode: 'contadorBoton',
                blockType: BlockType.REPORTER,
                text: 'contador de boton [BUTTON]',
                arguments: {
                    BUTTON: {type: ArgumentType.STRING, menu: 'STBV2_BUTTON_MENU'}
                }
            },
            {
                opcode: 'reiniciarContadorBoton',
                blockType: BlockType.COMMAND,
                text: 'reiniciar contador de boton [BUTTON]',
                arguments: {
                    BUTTON: {type: ArgumentType.STRING, menu: 'STBV2_BUTTON_MENU'}
                }
            }
        ],
        menus: {
            STBV2_BUTTON_MENU: self.STBV2_BUTTON_MENU
        }
    };
};
