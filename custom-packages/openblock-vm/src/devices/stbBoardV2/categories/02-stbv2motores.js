module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2motores',
        name: 'Motores',
        color1: '#1f7a4b',
        color2: '#114f32',
        color3: '#114f32',
        blocks: [
            {
                opcode: 'configurarMotores',
                blockType: BlockType.COMMAND,
                text: 'configurar motores tamaño de rueda [WHEEL_DIAMETER] cm rpm max [MAX_RPM] ancho entre ruedas [TRACK_WIDTH] cm',
                arguments: {
                    WHEEL_DIAMETER: {type: ArgumentType.NUMBER, defaultValue: '6.5'},
                    MAX_RPM: {type: ArgumentType.NUMBER, defaultValue: '120'},
                    TRACK_WIDTH: {type: ArgumentType.NUMBER, defaultValue: '14'}
                }
            },
            {
                opcode: 'configurarMotorLado',
                blockType: BlockType.COMMAND,
                text: 'configurar motor [MOTOR] como [SIDE]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_SINGLE_MOTOR_MENU'},
                    SIDE: {type: ArgumentType.STRING, menu: 'STBV2_SIDE_MENU'}
                }
            },
            {
                opcode: 'definirVelocidadMotor',
                blockType: BlockType.COMMAND,
                text: 'definir velocidad motor [MOTOR] al [SPEED] %',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    SPEED: {type: ArgumentType.NUMBER, defaultValue: '100'}
                }
            },
            {
                opcode: 'definirDireccionMotor',
                blockType: BlockType.COMMAND,
                text: 'definir direccion motor [MOTOR] [DIRECTION]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_SINGLE_MOTOR_MENU'},
                    DIRECTION: {type: ArgumentType.STRING, menu: 'STBV2_DIRECTION_MENU'}
                }
            },
            {
                opcode: 'definirModoAvance',
                blockType: BlockType.COMMAND,
                text: 'usar avance con giroscopio'
            },
            {
                opcode: 'avanzarMotor',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                }
            },
            {
                opcode: 'girarMotor',
                blockType: BlockType.COMMAND,
                text: 'girar a la [SIDE]',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'}
                }
            },
            {
                opcode: 'retrocederMotor',
                blockType: BlockType.COMMAND,
                text: 'retroceder motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                }
            },
            {
                opcode: 'detenerMotor',
                blockType: BlockType.COMMAND,
                text: 'detener motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_STOP_MENU'}
                }
            },
            {
                opcode: 'avanzarMotorPorDistancia',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                }
            },
            {
                opcode: 'girarMotorPorValor',
                blockType: BlockType.COMMAND,
                text: 'girar a la [SIDE] por [VALUE] [TURN_UNIT]',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                    TURN_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TURN_UNIT_MENU'},
                }
            },
            {
                opcode: 'retrocederMotorPorDistancia',
                blockType: BlockType.COMMAND,
                text: 'retroceder motor [MOTOR] por [VALUE] [DISTANCE_UNIT]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                }
            },
            {
                opcode: 'avanzarMotorPorTiempo',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR] por [VALUE] [TIME_UNIT]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                }
            },
            {
                opcode: 'retrocederMotorPorTiempo',
                blockType: BlockType.COMMAND,
                text: 'retroceder motor [MOTOR] por [VALUE] [TIME_UNIT]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                }
            },
            {
                opcode: 'avanzarMotorPorDistanciaSinEsperar',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT] sin esperar',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                }
            },
            {
                opcode: 'girarMotorPorValorSinEsperar',
                blockType: BlockType.COMMAND,
                text: 'girar a la [SIDE] por [VALUE] [TURN_UNIT] sin esperar',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                    TURN_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TURN_UNIT_MENU'},
                }
            },
            {
                opcode: 'retrocederMotorPorDistanciaSinEsperar',
                blockType: BlockType.COMMAND,
                text: 'retroceder motor [MOTOR] por [VALUE] [DISTANCE_UNIT] sin esperar',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                }
            },
            {
                opcode: 'avanzarMotorPorTiempoSinEsperar',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR] por [VALUE] [TIME_UNIT] sin esperar',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                }
            },
            {
                opcode: 'retrocederMotorPorTiempoSinEsperar',
                blockType: BlockType.COMMAND,
                text: 'retroceder motor [MOTOR] por [VALUE] [TIME_UNIT] sin esperar',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                }
            },
            {
                opcode: 'avanzarHastaQue',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'avanzar motor [MOTOR] hasta que [CONDITION]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'girarHastaQue',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'girar a la [SIDE] hasta que [CONDITION]',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'retrocederHastaQue',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'retroceder motor [MOTOR] hasta que [CONDITION]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'detenerSi',
                blockType: BlockType.CONDITIONAL,
                text: 'detener motor [MOTOR] si [CONDITION]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_STOP_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'velocidadActualMotor',
                blockType: BlockType.REPORTER,
                text: 'velocidad actual de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                }
            },
            {
                opcode: 'motoresConfigurados',
                blockType: BlockType.BOOLEAN,
                text: 'motores configurados?'
            },
            {
                opcode: 'motorEnMovimiento',
                blockType: BlockType.BOOLEAN,
                text: 'motor [MOTOR] esta en movimiento?',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                }
            },
            {
                opcode: 'encoderMotor',
                blockType: BlockType.REPORTER,
                text: 'encoder de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                }
            },
            {
                opcode: 'distanciaRecorridaMotor',
                blockType: BlockType.REPORTER,
                text: 'distancia recorrida motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                }
            },
            {
                opcode: 'reiniciarDistanciaMotor',
                blockType: BlockType.COMMAND,
                text: 'reiniciar distancia de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_STOP_MENU'}
                }
            },
            {
                opcode: 'motivoParadaMotor',
                blockType: BlockType.REPORTER,
                text: 'motivo de parada de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                }
            },
            {
                opcode: 'codigoErrorNodo',
                blockType: BlockType.REPORTER,
                text: 'codigo de error [NODE]',
                arguments: {
                    NODE: {type: ArgumentType.STRING, menu: 'STBV2_NODE_MENU'}
                }
            },
            '---',
            {
                opcode: 'esperarSeguro',
                blockType: BlockType.COMMAND,
                text: 'esperar [VALUE] [TIME_UNIT] (mantiene motores)',
                arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: 1},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU', defaultValue: 'SECONDS'}
                }
            }
        ],
        menus: {
            STBV2_DISTANCE_UNIT_MENU: self.STBV2_DISTANCE_UNIT_MENU,
            STBV2_TURN_UNIT_MENU: self.STBV2_TURN_UNIT_MENU,
            STBV2_TIME_UNIT_MENU: self.STBV2_TIME_UNIT_MENU,
            STBV2_NODE_MENU: self.STBV2_NODE_MENU,
            STBV2_SINGLE_MOTOR_MENU: self.STBV2_SINGLE_MOTOR_MENU,
            STBV2_MOTOR_MENU: self.STBV2_MOTOR_MENU,
            STBV2_STOP_MENU: self.STBV2_STOP_MENU,
            STBV2_SIDE_MENU: self.STBV2_SIDE_MENU,
            STBV2_DIRECTION_MENU: self.STBV2_DIRECTION_MENU,
            STBV2_TURN_SIDE_MENU: self.STBV2_TURN_SIDE_MENU,
        }
    };
};
