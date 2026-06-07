// ================================================================
// Categoría: Serie (id: 'serial')
// Color: #9966FF
// Archivo original: arduinoUno.js (getInfo(), ~línea 1087)
// Bloques de comunicación serie (UART)
// ================================================================

const category = {
    id: 'serial',
    name: 'Serie',
    color1: '#9966FF',
    color2: '#774DCB',
    color3: '#774DCB',

    blocks: [
        {
            opcode: 'configurarPuertoSerie',
            blockType: 'COMMAND',
            text: 'configurar puerto serie baudrate [BAUD]',
            arguments: {
                BAUD: { type: 'NUMBER', menu: 'BAUD_MENU' }
            }
        },
        {
            opcode: 'serialPrint',
            blockType: 'COMMAND',
            text: 'imprimir serie [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'serialPrintLn',
            blockType: 'COMMAND',
            text: 'imprimir serie con salto de linea [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'serialPrintVar',
            blockType: 'COMMAND',
            text: 'imprimir serie [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'serialPrintVarLn',
            blockType: 'COMMAND',
            text: 'imprimir serie con salto de linea [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'serialRead',
            blockType: 'REPORTER',
            text: 'leer serie'
        },
        {
            opcode: 'serialReadLn',
            blockType: 'REPORTER',
            text: 'leer serie hasta salto de linea'
        },
        {
            opcode: 'serialAvailable',
            blockType: 'REPORTER',
            text: 'datos serie disponibles'
        },
        {
            opcode: 'serialReadByte',
            blockType: 'REPORTER',
            text: 'leer byte serie'
        },
        {
            opcode: 'serialWriteByte',
            blockType: 'COMMAND',
            text: 'escribir byte serie [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'serialFlush',
            blockType: 'COMMAND',
            text: 'vaciar buffer serie'
        }
    ],

    menus: {
        BAUD_MENU: {
            acceptReporters: true,
            items: [
                { text: '300',      value: '300'      },
                { text: '1200',     value: '1200'     },
                { text: '2400',     value: '2400'     },
                { text: '4800',     value: '4800'     },
                { text: '9600',     value: '9600'     },
                { text: '14400',    value: '14400'    },
                { text: '19200',    value: '19200'    },
                { text: '28800',    value: '28800'    },
                { text: '38400',    value: '38400'    },
                { text: '57600',    value: '57600'    },
                { text: '115200',   value: '115200'   }
            ]
        }
    }
};

module.exports = category;
