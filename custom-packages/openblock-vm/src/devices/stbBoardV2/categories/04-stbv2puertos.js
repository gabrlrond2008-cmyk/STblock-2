module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2puertos',
        name: 'Puertos',
        color1: '#4C97FF',
        color2: '#4280D7',
        color3: '#3373CC',
        blocks: [
            {
                opcode: 'moverServoPuerto',
                blockType: BlockType.COMMAND,
                text: 'mover servo en [PORT] a [ANGLE] grados',
                arguments: {
                    PORT: {type: ArgumentType.STRING, menu: 'STBV2_PORT_MENU'},
                    ANGLE: {type: ArgumentType.NUMBER, defaultValue: '90'}
                }
            },
            {
                opcode: 'moverServoPuertoPorPulsos',
                blockType: BlockType.COMMAND,
                text: 'mover servo en [PORT] por [PULSE] pulsos',
                arguments: {
                    PORT: {type: ArgumentType.STRING, menu: 'STBV2_PORT_MENU'},
                    PULSE: {type: ArgumentType.NUMBER, defaultValue: '1500'}
                }
            },
            {
                opcode: 'desconectarServoPuerto',
                blockType: BlockType.COMMAND,
                text: 'desconectar servo en [PORT]',
                arguments: {
                    PORT: {type: ArgumentType.STRING, menu: 'STBV2_PORT_MENU'}
                }
            },
            {
                opcode: 'moverServoPuertoSuavemente',
                blockType: BlockType.COMMAND,
                text: 'mover servo en [PORT] suavemente a [ANGLE] en [TIME] ms',
                arguments: {
                    PORT: {type: ArgumentType.STRING, menu: 'STBV2_PORT_MENU'},
                    ANGLE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '1000'}
                }
            }
        ],
        menus: {
            STBV2_PORT_MENU: self.STBV2_PORT_MENU
        }
    };
};
