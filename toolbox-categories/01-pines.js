// ================================================================
// Categoría: Pines (id: 'pin')
// Color: #4C97FF
// Archivo original: arduinoUno.js (getInfo(), ~línea 725)
// Bloques de configuración de pines digitales, analógicos, PWM
// ================================================================

const category = {
    id: 'pin',
    name: 'Pines',
    color1: '#4C97FF',
    color2: '#3373CC',
    color3: '#3373CC',

    blocks: [
        // ── CONFIGURACIÓN ──────────────────────────────────────
        {
            opcode: 'configurarPin',
            blockType: 'COMMAND',
            text: 'configurar pin digital [PIN] como [MODE]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' },
                MODE:      { type: 'STRING', menu: 'PIN_MODE_MENU' }
            }
        },
        {
            opcode: 'configurarPinAnalogico',
            blockType: 'COMMAND',
            text: 'configurar pin analogico [PIN] como [MODE]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'ANALOG_PIN_MENU' },
                MODE:      { type: 'STRING', menu: 'PIN_MODE_MENU' }
            }
        },

        // ── ESCRITURA DIGITAL ─────────────────────────────────
        {
            opcode: 'digitalWrite',
            blockType: 'COMMAND',
            text: 'escritura digital pin [PIN] valor [VALUE]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' },
                VALUE:     { type: 'NUMBER', menu: 'DIGITAL_VALUE_MENU' }
            }
        },

        // ── ESCRITURA PWM ─────────────────────────────────────
        {
            opcode: 'pwmWrite',
            blockType: 'COMMAND',
            text: 'escritura analogica pin [PIN] valor [VALUE]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'PWM_PIN_MENU' },
                VALUE:     { type: 'NUMBER', defaultValue: '0' }
            }
        },

        // ── LECTURA DIGITAL ───────────────────────────────────
        {
            opcode: 'digitalRead',
            blockType: 'REPORTER',
            text: 'lectura digital pin [PIN]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' }
            }
        },

        // ── LECTURA ANALÓGICA ─────────────────────────────────
        {
            opcode: 'analogRead',
            blockType: 'REPORTER',
            text: 'lectura analogica pin [PIN]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'ANALOG_PIN_MENU' }
            }
        },
        {
            opcode: 'nivelLogico',
            blockType: 'REPORTER',
            text: '[VALUE]',
            arguments: {
                VALUE:     { type: 'NUMBER', menu: 'DIGITAL_VALUE_MENU' }
            }
        },

        // ── TONO ──────────────────────────────────────────────
        {
            opcode: 'generarTono',
            blockType: 'COMMAND',
            text: 'generar tono pin [PIN] frecuencia [FREQ] duracion [DURATION]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' },
                FREQ:      { type: 'NUMBER', defaultValue: '440' },
                DURATION:  { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'detenerTono',
            blockType: 'COMMAND',
            text: 'detener tono pin [PIN]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' }
            }
        },

        // ── PULSO ─────────────────────────────────────────────
        {
            opcode: 'pulseIn',
            blockType: 'REPORTER',
            text: 'pulso en pin [PIN] estado [STATE] timeout [TIMEOUT]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' },
                STATE:     { type: 'NUMBER', menu: 'DIGITAL_VALUE_MENU' },
                TIMEOUT:   { type: 'NUMBER', defaultValue: '1000000' }
            }
        },

        // ── INTERRUPCIÓN ──────────────────────────────────────
        {
            opcode: 'configurarInterrupcion',
            blockType: 'COMMAND',
            text: 'configurar interrupcion pin [PIN] modo [MODE]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'INTERRUPT_PIN_MENU' },
                MODE:      { type: 'STRING', menu: 'INTERRUPT_MODE_MENU' }
            }
        },
        {
            opcode: 'detachInterrupt',
            blockType: 'COMMAND',
            text: 'desactivar interrupcion pin [PIN]',
            arguments: {
                PIN:       { type: 'NUMBER', menu: 'INTERRUPT_PIN_MENU' }
            }
        }
    ],

    menus: {
        DIGITAL_PIN_MENU: {
            acceptReporters: true,
            items: [
                { text: '0',  value: '0'  }, { text: '1',  value: '1'  },
                { text: '2',  value: '2'  }, { text: '3',  value: '3'  },
                { text: '4',  value: '4'  }, { text: '5',  value: '5'  },
                { text: '6',  value: '6'  }, { text: '7',  value: '7'  },
                { text: '8',  value: '8'  }, { text: '9',  value: '9'  },
                { text: '10', value: '10' }, { text: '11', value: '11' },
                { text: '12', value: '12' }, { text: '13', value: '13' }
            ]
        },
        PWM_PIN_MENU: {
            acceptReporters: true,
            items: [
                { text: '3',  value: '3'  },
                { text: '5',  value: '5'  },
                { text: '6',  value: '6'  },
                { text: '9',  value: '9'  },
                { text: '10', value: '10' },
                { text: '11', value: '11' }
            ]
        },
        ANALOG_PIN_MENU: {
            acceptReporters: true,
            items: [
                { text: 'A0', value: 'A0' },
                { text: 'A1', value: 'A1' },
                { text: 'A2', value: 'A2' },
                { text: 'A3', value: 'A3' },
                { text: 'A4', value: 'A4' },
                { text: 'A5', value: 'A5' }
            ]
        },
        PIN_MODE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'entrada',         value: 'INPUT'           },
                { text: 'salida',          value: 'OUTPUT'          },
                { text: 'entrada pull-up', value: 'INPUT_PULLUP'    }
            ]
        },
        DIGITAL_VALUE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'alto',  value: 'HIGH' },
                { text: 'bajo',  value: 'LOW'  }
            ]
        },
        INTERRUPT_PIN_MENU: {
            acceptReporters: true,
            items: [
                { text: '2', value: '2' },
                { text: '3', value: '3' }
            ]
        },
        INTERRUPT_MODE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'bajo',     value: 'LOW'     },
                { text: 'cambio',   value: 'CHANGE'  },
                { text: 'subida',   value: 'RISING'  },
                { text: 'bajada',   value: 'FALLING' }
            ]
        }
    }
};

module.exports = category;
