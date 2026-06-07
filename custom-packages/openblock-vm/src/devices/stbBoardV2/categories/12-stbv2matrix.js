module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2matrix',
        name: 'Matriz LED',
        color1: '#2f8f4e',
        color2: '#236c3a',
        color3: '#236c3a',
        blocks: [
            {
                opcode: 'iniciarMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'iniciar matriz led'
            },
            {
                opcode: 'encenderMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'encender matriz led'
            },
            {
                opcode: 'apagarMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'apagar matriz led'
            },
            {
                opcode: 'brilloMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'brillo matriz led [VALUE]',
                arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '8'}
                }
            },
            {
                opcode: 'limpiarMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'limpiar matriz led'
            },
            {
                opcode: 'llenarMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'poner toda la matriz led en [STATE]',
                arguments: {
                    STATE: {type: ArgumentType.STRING, menu: 'STBV2_ON_OFF_MENU'}
                }
            },
            {
                opcode: 'ponerPixelMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'poner pixel x [X] y [Y] en [STATE]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    STATE: {type: ArgumentType.STRING, menu: 'STBV2_ON_OFF_MENU'}
                }
            },
            {
                opcode: 'alternarPixelMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'alternar pixel x [X] y [Y]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'pixelMatrizLedEncendido',
                blockType: BlockType.BOOLEAN,
                text: 'pixel x [X] y [Y] encendido?',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'dibujarFilaMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'dibujar fila [ROW] valor [VALUE]',
                arguments: {
                    ROW: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '255'}
                }
            },
            {
                opcode: 'dibujarColumnaMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'dibujar columna [COL] valor [VALUE]',
                arguments: {
                    COL: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '255'}
                }
            },
            {
                opcode: 'mostrarPatronMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'mostrar patron filas [R0] [R1] [R2] [R3] [R4] [R5] [R6] [R7]',
                arguments: {
                    R0: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    R1: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    R2: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    R3: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    R4: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    R5: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    R6: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    R7: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'desplazarMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'desplazar matriz led hacia [DIR]',
                arguments: {
                    DIR: {type: ArgumentType.STRING, menu: 'STBV2_MATRIX_SHIFT_MENU'}
                }
            },
            {
                opcode: 'mostrarCaracterMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'mostrar caracter [TEXT] en matriz led',
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'A'}
                }
            },
            {
                opcode: 'mostrarLetraMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'mostrar letra [TEXT] en matriz led',
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'A'}
                }
            },
            {
                opcode: 'mostrarNumeroMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'mostrar numero [VALUE] en matriz led',
                arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'mostrarTextoMatrizLed',
                blockType: BlockType.COMMAND,
                text: 'mostrar texto [TEXT] letra a letra cada [TIME] ms',
                arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'HOLA'},
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '300'}
                }
            }
        ],
        menus: {
            STBV2_ON_OFF_MENU: self.STBV2_ON_OFF_MENU,
            STBV2_MATRIX_SHIFT_MENU: self.STBV2_MATRIX_SHIFT_MENU
        }
    };
};
