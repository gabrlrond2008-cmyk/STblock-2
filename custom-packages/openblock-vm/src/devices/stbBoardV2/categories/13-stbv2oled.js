module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2oled',
        name: 'OLED',
        color1: '#3a6ea5',
        color2: '#274d73',
        color3: '#274d73',
        blocks: [
            {
                opcode: 'iniciarPantallaOled',
                blockType: BlockType.COMMAND,
                text: 'iniciar pantalla oled direccion [ADDR]',
                arguments: {
                    ADDR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_ADDR_MENU'}
                }
            },
            {
                opcode: 'limpiarPantallaOled',
                blockType: BlockType.COMMAND,
                text: 'limpiar pantalla oled'
            },
            {
                opcode: 'actualizarPantallaOled',
                blockType: BlockType.COMMAND,
                text: 'actualizar pantalla oled'
            },
            {
                opcode: 'establecerCursorOled',
                blockType: BlockType.COMMAND,
                text: 'poner cursor oled x [X] y [Y]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'configurarTextoOled',
                blockType: BlockType.COMMAND,
                text: 'texto oled tamano [SIZE] color [COLOR] fondo [BGCOLOR]',
                arguments: {
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: '1'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_TEXT_COLOR_MENU'},
                    BGCOLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_TEXT_COLOR_MENU'}
                }
            },
            {
                opcode: 'imprimirOled',
                blockType: BlockType.COMMAND,
                text: 'imprimir en oled [DATA] [EOL]',
                arguments: {
                    DATA: {type: ArgumentType.STRING, defaultValue: 'Hola'},
                    EOL: {type: ArgumentType.STRING, menu: 'STBV2_OLED_EOL_MENU'}
                }
            },
            {
                opcode: 'mostrarTextoOled',
                blockType: BlockType.COMMAND,
                text: 'mostrar en oled [DATA] x [X] y [Y]',
                arguments: {
                    DATA: {type: ArgumentType.STRING, defaultValue: 'Hola'},
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'dibujarPixelOled',
                blockType: BlockType.COMMAND,
                text: 'dibujar pixel oled x [X] y [Y] color [COLOR]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            },
            {
                opcode: 'dibujarLineaOled',
                blockType: BlockType.COMMAND,
                text: 'dibujar linea oled x1 [X0] y1 [Y0] x2 [X1] y2 [Y1] color [COLOR]',
                arguments: {
                    X0: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y0: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    X1: {type: ArgumentType.NUMBER, defaultValue: '127'},
                    Y1: {type: ArgumentType.NUMBER, defaultValue: '63'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            },
            {
                opcode: 'dibujarRectanguloOled',
                blockType: BlockType.COMMAND,
                text: 'dibujar rectangulo oled x [X] y [Y] ancho [W] alto [H] color [COLOR]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    W: {type: ArgumentType.NUMBER, defaultValue: '20'},
                    H: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            },
            {
                opcode: 'rellenarRectanguloOled',
                blockType: BlockType.COMMAND,
                text: 'rellenar rectangulo oled x [X] y [Y] ancho [W] alto [H] color [COLOR]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    W: {type: ArgumentType.NUMBER, defaultValue: '20'},
                    H: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            },
            {
                opcode: 'dibujarCirculoOled',
                blockType: BlockType.COMMAND,
                text: 'dibujar circulo oled x [X] y [Y] radio [R] color [COLOR]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '64'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '32'},
                    R: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            },
            {
                opcode: 'rellenarCirculoOled',
                blockType: BlockType.COMMAND,
                text: 'rellenar circulo oled x [X] y [Y] radio [R] color [COLOR]',
                arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: '64'},
                    Y: {type: ArgumentType.NUMBER, defaultValue: '32'},
                    R: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            },
            {
                opcode: 'dibujarTrianguloOled',
                blockType: BlockType.COMMAND,
                text: 'dibujar triangulo oled [X0] [Y0] [X1] [Y1] [X2] [Y2] color [COLOR]',
                arguments: {
                    X0: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    Y0: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    X1: {type: ArgumentType.NUMBER, defaultValue: '30'},
                    Y1: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    X2: {type: ArgumentType.NUMBER, defaultValue: '20'},
                    Y2: {type: ArgumentType.NUMBER, defaultValue: '30'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            },
            {
                opcode: 'rellenarTrianguloOled',
                blockType: BlockType.COMMAND,
                text: 'rellenar triangulo oled [X0] [Y0] [X1] [Y1] [X2] [Y2] color [COLOR]',
                arguments: {
                    X0: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    Y0: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    X1: {type: ArgumentType.NUMBER, defaultValue: '30'},
                    Y1: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    X2: {type: ArgumentType.NUMBER, defaultValue: '20'},
                    Y2: {type: ArgumentType.NUMBER, defaultValue: '30'},
                    COLOR: {type: ArgumentType.STRING, menu: 'STBV2_OLED_COLOR_MENU'}
                }
            }
        ],
        menus: {
            STBV2_OLED_ADDR_MENU: self.STBV2_OLED_ADDR_MENU,
            STBV2_OLED_COLOR_MENU: self.STBV2_OLED_COLOR_MENU,
            STBV2_OLED_TEXT_COLOR_MENU: self.STBV2_OLED_TEXT_COLOR_MENU,
            STBV2_OLED_EOL_MENU: self.STBV2_OLED_EOL_MENU
        }
    };
};
