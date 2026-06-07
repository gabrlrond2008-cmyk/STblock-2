module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2gyro',
        name: 'Giroscopio',
        color1: '#0b6b78',
        color2: '#08545e',
        color3: '#08545e',
        blocks: [
            {
                opcode: 'configurarGiroscopio',
                blockType: BlockType.COMMAND,
                text: 'configurar giroscopio eje de giro [AXIS] direccion [DIRECTION]',
                arguments: {
                    AXIS: {type: ArgumentType.STRING, menu: 'STBV2_GYRO_AXIS_MENU'},
                    DIRECTION: {type: ArgumentType.STRING, menu: 'STBV2_DIRECTION_MENU'}
                }
            },
            {
                opcode: 'calibrarGiroscopio',
                blockType: BlockType.COMMAND,
                text: 'calibrar giroscopio'
            },
            {
                opcode: 'calibrarPosturaGiroscopio',
                blockType: BlockType.COMMAND,
                text: 'calibrar postura actual de la tarjeta'
            },
            {
                opcode: 'reiniciarAnguloGiroscopio',
                blockType: BlockType.COMMAND,
                text: 'reiniciar angulo giroscopio'
            },
            {
                opcode: 'leerGiroscopio',
                blockType: BlockType.COMMAND,
                text: 'leer giroscopio'
            },
            {
                opcode: 'girarConGiroscopio',
                blockType: BlockType.COMMAND,
                text: 'girar con giroscopio a la [SIDE] por [VALUE] grados',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                }
            },
            {
                opcode: 'giroscopioListo',
                blockType: BlockType.BOOLEAN,
                text: 'giroscopio listo?'
            },
            {
                opcode: 'tarjetaAgitada',
                blockType: BlockType.BOOLEAN,
                text: 'tarjeta agitada?'
            },
            {
                opcode: 'tarjetaInclinada',
                blockType: BlockType.BOOLEAN,
                text: 'tarjeta inclinada?'
            },
            {
                opcode: 'tarjetaInclinadaMasDe',
                blockType: BlockType.BOOLEAN,
                text: 'tarjeta inclinada mas de [VALUE] grados?',
                arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '20'}
                }
            },
            {
                opcode: 'esperarHastaTarjetaAgitada',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta que la tarjeta se agite'
            },
            {
                opcode: 'esperarHastaTarjetaInclinada',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta que la tarjeta se incline mas de [VALUE] grados',
                arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '20'}
                }
            },
            {
                opcode: 'anguloGiroscopio',
                blockType: BlockType.REPORTER,
                text: 'angulo giroscopio'
            },
            {
                opcode: 'anguloInclinacionTarjeta',
                blockType: BlockType.REPORTER,
                text: 'angulo de inclinacion de la tarjeta'
            },
            {
                opcode: 'aceleracionGiroscopio',
                blockType: BlockType.REPORTER,
                text: 'aceleracion [AXIS] giroscopio',
                arguments: {
                    AXIS: {type: ArgumentType.STRING, menu: 'STBV2_GYRO_AXIS_MENU'}
                }
            },
            {
                opcode: 'velocidadAngularGiroscopio',
                blockType: BlockType.REPORTER,
                text: 'velocidad angular [AXIS] giroscopio',
                arguments: {
                    AXIS: {type: ArgumentType.STRING, menu: 'STBV2_GYRO_AXIS_MENU'}
                }
            },
            {
                opcode: 'mientrasVelocidadAngularGiroscopio',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras velocidad angular [AXIS] giroscopio sea [CONDITION] [VALUE]',
                arguments: {
                    AXIS: {type: ArgumentType.STRING, menu: 'STBV2_GYRO_AXIS_MENU'},
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'mientrasAceleracionGiroscopio',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras aceleracion [AXIS] giroscopio sea [CONDITION] [VALUE]',
                arguments: {
                    AXIS: {type: ArgumentType.STRING, menu: 'STBV2_GYRO_AXIS_MENU'},
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'mientrasAnguloGiroscopio',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras angulo giroscopio sea [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'}
                }
            },
            {
                opcode: 'velocidadAngularGiroscopioCumple',
                blockType: BlockType.BOOLEAN,
                text: 'velocidad angular [AXIS] giroscopio es [CONDITION] [VALUE]',
                arguments: {
                    AXIS: {type: ArgumentType.STRING, menu: 'STBV2_GYRO_AXIS_MENU'},
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'aceleracionGiroscopioCumple',
                blockType: BlockType.BOOLEAN,
                text: 'aceleracion [AXIS] giroscopio es [CONDITION] [VALUE]',
                arguments: {
                    AXIS: {type: ArgumentType.STRING, menu: 'STBV2_GYRO_AXIS_MENU'},
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'anguloGiroscopioCumple',
                blockType: BlockType.BOOLEAN,
                text: 'angulo giroscopio es [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'}
                }
            }
        ],
        menus: {
            STBV2_GYRO_AXIS_MENU: self.STBV2_GYRO_AXIS_MENU,
            STBV2_COMPARE_MENU: self.STBV2_COMPARE_MENU,
            STBV2_DIRECTION_MENU: self.STBV2_DIRECTION_MENU,
            STBV2_TURN_SIDE_MENU: self.STBV2_TURN_SIDE_MENU
        }
    };
};
