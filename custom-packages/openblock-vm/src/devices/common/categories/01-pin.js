module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType, Pins, Level, Mode, InterrupMode}) {
    return {
        id: 'pin',
        name: formatMessage({
            id: 'arduinoUno.category.pins',
            default: 'Pines',
            description: 'The name of the arduino uno device pin category'
        }),
        color1: '#4C97FF',
        color2: '#3373CC',
        color3: '#3373CC',
        blocks: [
            {
                opcode: 'setPinMode',
                text: formatMessage({
                    id: 'arduinoUno.pins.setPinMode',
                    default: 'poner pin [PIN] en modo [MODE]',
                    description: 'arduinoUno set pin mode'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D0},
                    MODE: {type: ArgumentType.STRING, menu: 'mode', defaultValue: Mode.Input}
                }
            },
            {
                opcode: 'setDigitalOutput',
                text: formatMessage({
                    id: 'arduinoUno.pins.setDigitalOutput',
                    default: 'poner pin digital [PIN] en [LEVEL]',
                    description: 'arduinoUno set digital pin out'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D0},
                    LEVEL: {type: ArgumentType.STRING, menu: 'level', defaultValue: Level.High}
                }
            },
            {
                opcode: 'setPwmOutput',
                text: formatMessage({
                    id: 'arduinoUno.pins.setPwmOutput',
                    default: 'poner pin PWM [PIN] en [OUT]',
                    description: 'arduinoUno set pwm pin out'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pwmPins', defaultValue: Pins.D3},
                    OUT: {type: ArgumentType.UINT8_NUMBER, defaultValue: '255'}
                }
            },
            {
                opcode: 'centerServo',
                text: formatMessage({
                    id: 'arduinoUno.pins.centerServo',
                    default: 'centrar servo en pin [PIN]',
                    description: 'arduinoUno center servo'
                }),
                blockType: BlockType.COMMAND,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3}}
            },
            {
                opcode: 'stopContinuousServo',
                text: formatMessage({
                    id: 'arduinoUno.pins.stopContinuousServo',
                    default: 'detener servo continuo en pin [PIN]',
                    description: 'arduinoUno stop continuous servo'
                }),
                blockType: BlockType.COMMAND,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3}}
            },
            {
                opcode: 'moveServoSmooth',
                text: formatMessage({
                    id: 'arduinoUno.pins.moveServoSmooth',
                    default: 'mover servo en pin [PIN] suavemente a [OUT] en [TIME] ms',
                    description: 'arduinoUno move servo smoothly'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3},
                    OUT: {type: ArgumentType.HALF_ANGLE, defaultValue: '90'},
                    TIME: {type: ArgumentType.NUMBER, defaultValue: '1000'}
                }
            },
            {
                opcode: 'isServoAttached',
                text: formatMessage({
                    id: 'arduinoUno.pins.isServoAttached',
                    default: 'servo en pin [PIN] esta conectado?',
                    description: 'arduinoUno is servo attached'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3}}
            },
            '---',
            {
                opcode: 'readDigitalPin',
                text: formatMessage({
                    id: 'arduinoUno.pins.readDigitalPin',
                    default: 'leer pin digital [PIN]',
                    description: 'arduinoUno read digital pin'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D0}}
            },
            {
                opcode: 'readAnalogPin',
                text: formatMessage({
                    id: 'arduinoUno.pins.readAnalogPin',
                    default: 'leer pin analógico [PIN]',
                    description: 'arduinoUno read analog pin'
                }),
                blockType: BlockType.REPORTER,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'analogPins', defaultValue: Pins.A0}}
            },
            '---',
            {
                opcode: 'attachServo',
                text: formatMessage({
                    id: 'arduinoUno.pins.attachServo',
                    default: 'conectar servo en pin [PIN] min [MIN_US] max [MAX_US]',
                    description: 'arduinoUno attach servo'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3},
                    MIN_US: {type: ArgumentType.NUMBER, defaultValue: '544'},
                    MAX_US: {type: ArgumentType.NUMBER, defaultValue: '2400'}
                }
            },
            {
                opcode: 'setServoOutput',
                text: formatMessage({
                    id: 'arduinoUno.pins.setServoOutput',
                    default: 'poner servo en pin [PIN] a [OUT]',
                    description: 'arduinoUno set servo pin out'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3},
                    OUT: {type: ArgumentType.HALF_ANGLE, defaultValue: '90'}
                }
            },
            {
                opcode: 'setServoPulseOutput',
                text: formatMessage({
                    id: 'arduinoUno.pins.setServoPulseOutput',
                    default: 'poner servo en pin [PIN] a pulso [OUT] us',
                    description: 'arduinoUno set servo pulse out'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3},
                    OUT: {type: ArgumentType.NUMBER, defaultValue: '1500'}
                }
            },
            {
                opcode: 'setContinuousServoSpeed',
                text: formatMessage({
                    id: 'arduinoUno.pins.setContinuousServoSpeed',
                    default: 'poner servo continuo en pin [PIN] a velocidad [OUT] %',
                    description: 'arduinoUno set continuous servo speed'
                }),
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3},
                    OUT: {type: ArgumentType.NUMBER, defaultValue: '0'}
                }
            },
            {
                opcode: 'detachServo',
                text: formatMessage({
                    id: 'arduinoUno.pins.detachServo',
                    default: 'desconectar servo en pin [PIN]',
                    description: 'arduinoUno detach servo'
                }),
                blockType: BlockType.COMMAND,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3}}
            },
            {
                opcode: 'readServoAngle',
                text: formatMessage({
                    id: 'arduinoUno.pins.readServoAngle',
                    default: 'angulo servo pin [PIN]',
                    description: 'arduinoUno read servo angle'
                }),
                blockType: BlockType.REPORTER,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3}}
            },
            {
                opcode: 'readServoPulse',
                text: formatMessage({
                    id: 'arduinoUno.pins.readServoPulse',
                    default: 'pulso servo pin [PIN] us',
                    description: 'arduinoUno read servo pulse'
                }),
                blockType: BlockType.REPORTER,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: Pins.D3}}
            },
            '---',
            {
                opcode: 'attachInterrupt',
                text: formatMessage({
                    id: 'arduinoUno.pins.attachInterrupt',
                    default: 'al activar interrupción en pin [PIN] modo [MODE] ejecutar',
                    description: 'arduinoUno attach interrupt'
                }),
                blockType: BlockType.CONDITIONAL,
                arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'interruptPins', defaultValue: Pins.D3},
                    MODE: {type: ArgumentType.STRING, menu: 'interruptMode', defaultValue: InterrupMode.Rising}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'detachInterrupt',
                text: formatMessage({
                    id: 'arduinoUno.pins.detachInterrupt',
                    default: 'desactivar interrupción del pin [PIN]',
                    description: 'arduinoUno detach interrupt'
                }),
                blockType: BlockType.COMMAND,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'interruptPins', defaultValue: Pins.D3}},
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            pins: {items: self.PINS_MENU},
            mode: {items: self.MODE_MENU},
            analogPins: {items: self.ANALOG_PINS_MENU},
            level: {acceptReporters: true, items: self.LEVEL_MENU},
            pwmPins: {items: self.PWM_PINS_MENU},
            interruptPins: {items: self.INTERRUPT_PINS_MENU},
            interruptMode: {items: self.INTERRUP_MODE_MENU}
        }
    };
};
