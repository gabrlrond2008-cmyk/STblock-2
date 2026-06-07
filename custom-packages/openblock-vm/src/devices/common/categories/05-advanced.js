module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType, WatchdogTime, AnalogReference, InterrupMode}) {
    return {
        id: 'advanced',
        name: 'Avanzado',
        color1: '#555555',
        color2: '#333333',
        color3: '#333333',
        blocks: [
            {
                opcode: 'rawCode',
                text: 'ejecutar código C++ [CODE]',
                blockType: BlockType.COMMAND,
                arguments: {CODE: {type: ArgumentType.STRING, defaultValue: 'digitalWrite(13, HIGH);'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'rawReporter',
                text: 'valor de código C++ [CODE]',
                blockType: BlockType.REPORTER,
                arguments: {CODE: {type: ArgumentType.STRING, defaultValue: 'analogRead(A0)'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'rawDefinition',
                text: 'definir código global (C++) [CODE]',
                blockType: BlockType.COMMAND,
                arguments: {CODE: {type: ArgumentType.STRING, defaultValue: '#include <math.h>'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'pro_serialReadStringUntil',
                text: 'leer Serial hasta carácter [CHAR]',
                blockType: BlockType.REPORTER,
                arguments: {CHAR: {type: ArgumentType.STRING, defaultValue: '\\n'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'pro_serialFlush',
                text: 'limpiar buffer Serial (flush)',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'pro_powerSleep',
                text: 'entrar en modo reposo [MODE]',
                blockType: BlockType.COMMAND,
                arguments: {MODE: {type: ArgumentType.STRING, menu: 'sleepMode', defaultValue: 'SLEEP_MODE_PWR_DOWN'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'controlSwitch',
                text: 'evaluar casos de [VAL]',
                blockType: BlockType.LOOP,
                branchCount: 1,
                arguments: {VAL: {type: ArgumentType.NUMBER, defaultValue: 'variable'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'controlCase',
                text: 'en caso de que sea [VAL]',
                blockType: BlockType.LOOP,
                branchCount: 1,
                arguments: {VAL: {type: ArgumentType.NUMBER, defaultValue: '1'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'controlDefault',
                text: 'si no coincide ninguno',
                blockType: BlockType.LOOP,
                branchCount: 1,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'attachInterrupt',
                text: 'interrupción en pin [PIN] modo [MODE] ejecutar [FUNC]',
                blockType: BlockType.COMMAND,
                arguments: {
                    PIN: {type: ArgumentType.NUMBER, defaultValue: '2'},
                    MODE: {type: ArgumentType.STRING, menu: 'interruptMode', defaultValue: 'RISING'},
                    FUNC: {type: ArgumentType.STRING, defaultValue: 'miFuncion'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'detachInterrupt',
                text: 'quitar interrupción del pin [PIN]',
                blockType: BlockType.COMMAND,
                arguments: {PIN: {type: ArgumentType.NUMBER, defaultValue: '2'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'pulseIn',
                text: 'duración del pulso [TYPE] en pin [PIN]',
                blockType: BlockType.REPORTER,
                arguments: {
                    TYPE: {type: ArgumentType.STRING, menu: 'pulseType', defaultValue: 'HIGH'},
                    PIN: {type: ArgumentType.NUMBER, defaultValue: '7'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'shiftOut',
                text: 'enviar por shiftOut datos:[DATA] reloj:[CLOCK] orden:[ORDER] valor:[VAL]',
                blockType: BlockType.COMMAND,
                arguments: {
                    DATA: {type: ArgumentType.NUMBER, defaultValue: '11'},
                    CLOCK: {type: ArgumentType.NUMBER, defaultValue: '12'},
                    ORDER: {type: ArgumentType.STRING, menu: 'shiftOrder', defaultValue: 'MSBFIRST'},
                    VAL: {type: ArgumentType.NUMBER, defaultValue: '255'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'controlBreak',
                text: 'salir del bucle (break)',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'eepromWrite',
                text: 'guardar en EEPROM dirección [ADDR] valor [VAL]',
                blockType: BlockType.COMMAND,
                arguments: {
                    ADDR: {type: ArgumentType.NUMBER, defaultValue: '0'},
                    VAL: {type: ArgumentType.NUMBER, defaultValue: '0'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'eepromRead',
                text: 'leer de EEPROM dirección [ADDR]',
                blockType: BlockType.REPORTER,
                arguments: {ADDR: {type: ArgumentType.NUMBER, defaultValue: '0'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'watchdogEnable',
                text: 'habilitar Watchdog con tiempo [TIME]',
                blockType: BlockType.COMMAND,
                arguments: {TIME: {type: ArgumentType.STRING, menu: 'watchdogTime', defaultValue: WatchdogTime.S8}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'watchdogReset',
                text: 'alimentar al Watchdog (reset)',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'getMicros',
                text: 'tiempo en microsegundos (micros)',
                blockType: BlockType.REPORTER,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'delayMicros',
                text: 'esperar microsegundos [VAL]',
                blockType: BlockType.COMMAND,
                arguments: {VAL: {type: ArgumentType.NUMBER, defaultValue: '100'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'setAnalogReference',
                text: 'configurar referencia analógica [REF]',
                blockType: BlockType.COMMAND,
                arguments: {REF: {type: ArgumentType.STRING, menu: 'analogReference', defaultValue: AnalogReference.Default}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'softwareReset',
                text: 'reiniciar Arduino por software',
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            watchdogTime: {items: self.WATCHDOG_TIME_MENU},
            analogReference: {items: self.ANALOG_REFERENCE_MENU},
            interruptMode: {items: self.INTERRUP_MODE_MENU},
            shiftOrder: {items: self.SHIFT_ORDER_MENU},
            pulseType: {items: self.PULSE_TYPE_MENU},
            sleepMode: {items: self.SLEEP_MODE_MENU}
        }
    };
};
