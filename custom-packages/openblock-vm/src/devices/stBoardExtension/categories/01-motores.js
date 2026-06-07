module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'motores',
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
                opcode: 'definirDireccionMotorA1',
                blockType: BlockType.COMMAND,
                text: 'definir direccion motor A1 [DIRECTION]',
                arguments: {
                    DIRECTION: {type: ArgumentType.STRING, menu: 'STB_DIRECTION_MENU'}
                }
            },
            {
                opcode: 'definirDireccionMotorA2',
                blockType: BlockType.COMMAND,
                text: 'definir direccion motor A2 [DIRECTION]',
                arguments: {
                    DIRECTION: {type: ArgumentType.STRING, menu: 'STB_DIRECTION_MENU'}
                }
            },
            {
                opcode: 'definirVelocidadMotor',
                blockType: BlockType.COMMAND,
                text: 'definir velocidad motor [MOTOR] al [SPEED] %',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'},
                    SPEED: {type: ArgumentType.NUMBER, defaultValue: '100'}
                }
            },
            {
                opcode: 'avanzarMotor',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'retrocederMotor',
                blockType: BlockType.COMMAND,
                text: 'retroceder motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'avanzarMotorPorTiempo',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR] por [VALUE] [TIME_UNIT] a velocidad [SPEED] %',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                    TIME_UNIT: {type: ArgumentType.STRING, menu: 'STB_TIME_UNIT_MENU'},
                    SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                }
            },
            {
                opcode: 'avanzarMotorPorDistancia',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] %',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STB_DISTANCE_UNIT_MENU'},
                    SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                }
            },
            {
                opcode: 'avanzarMotorPorDistanciaGuardada',
                blockType: BlockType.COMMAND,
                text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                    DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STB_DISTANCE_UNIT_MENU'}
                }
            },
            {
                opcode: 'girarMotor',
                blockType: BlockType.COMMAND,
                text: 'girar a la [SIDE]',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STB_TURN_SIDE_MENU'}
                }
            },
            {
                opcode: 'girarMotorPorValor',
                blockType: BlockType.COMMAND,
                text: 'girar a la [SIDE] por [VALUE] [TURN_UNIT] a velocidad [SPEED] %',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STB_TURN_SIDE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                    TURN_UNIT: {type: ArgumentType.STRING, menu: 'STB_TURN_UNIT_MENU'},
                    SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                }
            },
            {
                opcode: 'detenerMotor',
                blockType: BlockType.COMMAND,
                text: 'detener motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'avanzarHastaQue',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'avanzar motor [MOTOR] hasta que [CONDITION]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'retrocederHastaQue',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'retroceder motor [MOTOR] hasta que [CONDITION]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'girarHastaQue',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'girar a la [SIDE] hasta que [CONDITION]',
                arguments: {
                    SIDE: {type: ArgumentType.STRING, menu: 'STB_TURN_SIDE_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'detenerSi',
                blockType: BlockType.CONDITIONAL,
                branchCount: 1,
                text: 'si [CONDITION] entonces detener motor [MOTOR] y',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'},
                    CONDITION: {type: ArgumentType.BOOLEAN}
                }
            },
            {
                opcode: 'configurarTrigger',
                blockType: BlockType.COMMAND,
                text: 'configurar trigger [PIN] cuando sea [CONDITION] [THRESHOLD] detener [TARGET_MOTORS]',
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'STB_TRIGGER_PIN_MENU'},
                    CONDITION: {type: ArgumentType.STRING, menu: 'STB_TRIGGER_CONDITION_MENU'},
                    THRESHOLD: {type: ArgumentType.NUMBER, defaultValue: '500'},
                    TARGET_MOTORS: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'desactivarTrigger',
                blockType: BlockType.COMMAND,
                text: 'desactivar trigger [PIN]',
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'STB_TRIGGER_PIN_MENU'}
                }
            },
            {
                opcode: 'desactivarTodosLosTriggers',
                blockType: BlockType.COMMAND,
                text: 'desactivar todos los triggers'
            },
            {
                opcode: 'velocidadActualMotor',
                blockType: BlockType.REPORTER,
                text: 'velocidad actual de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'motoresConfigurados',
                blockType: BlockType.BOOLEAN,
                text: 'motores configurados?'
            },
            {
                opcode: 'velocidadGuardadaMotor',
                blockType: BlockType.REPORTER,
                text: 'velocidad guardada de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'motorEnMovimiento',
                blockType: BlockType.BOOLEAN,
                text: 'motor [MOTOR] esta en movimiento?',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'encoderMotor',
                blockType: BlockType.REPORTER,
                text: 'encoder de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'distanciaRecorridaMotor',
                blockType: BlockType.REPORTER,
                text: 'distancia recorrida motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'reiniciarDistanciaMotor',
                blockType: BlockType.COMMAND,
                text: 'reiniciar distancia de motor [MOTOR]',
                arguments: {
                    MOTOR: {type: ArgumentType.STRING, menu: 'STB_MOTOR_MENU'}
                }
            },
            {
                opcode: 'leerTrigger',
                blockType: BlockType.REPORTER,
                text: 'leer valor de trigger [PIN]',
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'STB_TRIGGER_PIN_MENU'}
                }
            },
            {
                opcode: 'diametroRuedaConfigurado',
                blockType: BlockType.REPORTER,
                text: 'diametro de rueda configurado'
            },
            {
                opcode: 'rpmMaxConfigurado',
                blockType: BlockType.REPORTER,
                text: 'RPM maximo configurado'
            },
            {
                opcode: 'anchoEntreRuedasConfigurado',
                blockType: BlockType.REPORTER,
                text: 'ancho entre ruedas configurado'
            }
        ],
        menus: {
            STB_DISTANCE_UNIT_MENU: self.STB_DISTANCE_UNIT_MENU,
            STB_TIME_UNIT_MENU: self.STB_TIME_UNIT_MENU,
            STB_DIRECTION_MENU: self.STB_DIRECTION_MENU,
            STB_MOTOR_MENU: self.STB_MOTOR_MENU,
            STB_TURN_SIDE_MENU: self.STB_TURN_SIDE_MENU,
            STB_TURN_UNIT_MENU: self.STB_TURN_UNIT_MENU,
            STB_TRIGGER_PIN_MENU: self.STB_TRIGGER_PIN_MENU,
            STB_TRIGGER_CONDITION_MENU: self.STB_TRIGGER_CONDITION_MENU
        }
    };
};
