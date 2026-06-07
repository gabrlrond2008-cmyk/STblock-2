// ================================================================
// Categoría: SD Card (id: 'sdcard')
// Color: #FF8C1A
// Archivo original: arduinoUno.js (getInfo(), ~línea 2636)
// Bloques para lectura/escritura en tarjeta SD
// ================================================================

const category = {
    id: 'sdcard',
    name: 'SD Card',
    color1: '#FF8C1A',
    color2: '#E67600',
    color3: '#E67600',

    blocks: [
        {
            opcode: 'sdIniciar',
            blockType: 'COMMAND',
            text: 'SD iniciar pin CS [CS_PIN]',
            arguments: {
                CS_PIN: { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' }
            }
        },
        {
            opcode: 'sdAbrirArchivo',
            blockType: 'COMMAND',
            text: 'SD abrir archivo [FILENAME] modo [MODE]',
            arguments: {
                FILENAME: { type: 'STRING', defaultValue: 'datos.txt' },
                MODE:     { type: 'STRING', menu: 'SD_FILE_MODE_MENU' }
            }
        },
        {
            opcode: 'sdEscribir',
            blockType: 'COMMAND',
            text: 'SD escribir [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'sdEscribirLinea',
            blockType: 'COMMAND',
            text: 'SD escribir linea [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'sdLeer',
            blockType: 'REPORTER',
            text: 'SD leer'
        },
        {
            opcode: 'sdLeerLinea',
            blockType: 'REPORTER',
            text: 'SD leer linea'
        },
        {
            opcode: 'sdDisponible',
            blockType: 'REPORTER',
            text: 'SD disponible'
        },
        {
            opcode: 'sdCerrarArchivo',
            blockType: 'COMMAND',
            text: 'SD cerrar archivo'
        },
        {
            opcode: 'sdExisteArchivo',
            blockType: 'REPORTER',
            text: 'SD existe archivo [FILENAME]',
            arguments: {
                FILENAME: { type: 'STRING', defaultValue: 'datos.txt' }
            }
        },
        {
            opcode: 'sdEliminarArchivo',
            blockType: 'COMMAND',
            text: 'SD eliminar archivo [FILENAME]',
            arguments: {
                FILENAME: { type: 'STRING', defaultValue: 'datos.txt' }
            }
        },
        {
            opcode: 'sdCrearDirectorio',
            blockType: 'COMMAND',
            text: 'SD crear directorio [DIRNAME]',
            arguments: {
                DIRNAME: { type: 'STRING', defaultValue: 'DATOS' }
            }
        },
        {
            opcode: 'sdEliminarDirectorio',
            blockType: 'COMMAND',
            text: 'SD eliminar directorio [DIRNAME]',
            arguments: {
                DIRNAME: { type: 'STRING', defaultValue: 'DATOS' }
            }
        },
        {
            opcode: 'sdListarArchivos',
            blockType: 'COMMAND',
            text: 'SD listar archivos'
        }
    ],

    menus: {
        SD_FILE_MODE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'lectura',       value: 'FILE_READ'  },
                { text: 'escritura',     value: 'FILE_WRITE' },
                { text: 'anadir',        value: 'FILE_APPEND' }
            ]
        }
    }
};

// Referencia a menus usados en este archivo que están definidos
// en otras categorías:
// - DIGITAL_PIN_MENU: definido en 01-pines.js

module.exports = category;
