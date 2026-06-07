// ================================================================
// Categoría: Avanzado (id: 'advanced')
// Color: #555555
// Archivo original: arduinoUno.js (getInfo(), ~línea 1619)
// Bloques avanzados: protothreads, punteros, EEPROM, temporizadores
// ================================================================

const category = {
    id: 'advanced',
    name: 'Avanzado',
    color1: '#555555',
    color2: '#404040',
    color3: '#404040',

    blocks: [
        // ── PROTOTHREADS ───────────────────────────────────────
        {
            opcode: 'protothreadSetup',
            blockType: 'COMMAND',
            text: 'protothread configurar [PT_NAME]',
            arguments: {
                PT_NAME: { type: 'STRING', defaultValue: 'pt' }
            }
        },
        {
            opcode: 'protothreadIniciar',
            blockType: 'COMMAND',
            text: 'protothread iniciar [PT_NAME] cada [INTERVAL] ms',
            arguments: {
                PT_NAME:  { type: 'STRING', defaultValue: 'pt' },
                INTERVAL: { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'protothreadEsperar',
            blockType: 'COMMAND',
            text: 'protothread esperar [PT_NAME] [CONDICION]',
            arguments: {
                PT_NAME:   { type: 'STRING', defaultValue: 'pt' },
                CONDICION: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'protothreadEsperarTiempo',
            blockType: 'COMMAND',
            text: 'protothread esperar tiempo [PT_NAME] [INTERVAL] ms',
            arguments: {
                PT_NAME:  { type: 'STRING', defaultValue: 'pt' },
                INTERVAL: { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'protothreadTerminar',
            blockType: 'COMMAND',
            text: 'protothread terminar [PT_NAME]',
            arguments: {
                PT_NAME: { type: 'STRING', defaultValue: 'pt' }
            }
        },

        // ── PUNTEROS ──────────────────────────────────────────
        {
            opcode: 'declararPunteroEntero',
            blockType: 'COMMAND',
            text: 'declarar puntero entero [PTR_NAME] = [VALUE]',
            arguments: {
                PTR_NAME: { type: 'STRING', defaultValue: 'ptr' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'asignarPunteroEntero',
            blockType: 'COMMAND',
            text: 'asignar puntero [PTR_NAME] = [VALUE]',
            arguments: {
                PTR_NAME: { type: 'STRING', defaultValue: 'ptr' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'dereferenciarPunteroEntero',
            blockType: 'COMMAND',
            text: 'dereferenciar puntero [PTR_NAME] = [VALUE]',
            arguments: {
                PTR_NAME: { type: 'STRING', defaultValue: 'ptr' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'leerPunteroEntero',
            blockType: 'REPORTER',
            text: 'leer puntero [PTR_NAME]',
            arguments: {
                PTR_NAME: { type: 'STRING', defaultValue: 'ptr' }
            }
        },
        {
            opcode: 'leerDereferenciaPunteroEntero',
            blockType: 'REPORTER',
            text: 'leer valor del puntero [PTR_NAME]',
            arguments: {
                PTR_NAME: { type: 'STRING', defaultValue: 'ptr' }
            }
        },
        {
            opcode: 'direccionDe',
            blockType: 'REPORTER',
            text: 'direccion de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },

        // ── EEPROM ────────────────────────────────────────────
        {
            opcode: 'eepromEscribir',
            blockType: 'COMMAND',
            text: 'EEPROM escribir direccion [ADDR] valor [VALUE]',
            arguments: {
                ADDR:  { type: 'NUMBER', defaultValue: '0' },
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'eepromLeer',
            blockType: 'REPORTER',
            text: 'EEPROM leer direccion [ADDR]',
            arguments: {
                ADDR: { type: 'NUMBER', defaultValue: '0' }
            }
        },

        // ── TIMER ─────────────────────────────────────────────
        {
            opcode: 'iniciarTimer',
            blockType: 'COMMAND',
            text: 'iniciar timer [TIMER_ID]',
            arguments: {
                TIMER_ID: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'leerTimer',
            blockType: 'REPORTER',
            text: 'leer timer [TIMER_ID]',
            arguments: {
                TIMER_ID: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'reiniciarTimer',
            blockType: 'COMMAND',
            text: 'reiniciar timer [TIMER_ID]',
            arguments: {
                TIMER_ID: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'detenerTimer',
            blockType: 'COMMAND',
            text: 'detener timer [TIMER_ID]',
            arguments: {
                TIMER_ID: { type: 'NUMBER', defaultValue: '0' }
            }
        },

        // ─── DELAY MICROSECONDS ───────────────────────────────
        {
            opcode: 'delayMicroseconds',
            blockType: 'COMMAND',
            text: 'esperar microsegundos [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '1000' }
            }
        }
    ],

    menus: {}
};

module.exports = category;
