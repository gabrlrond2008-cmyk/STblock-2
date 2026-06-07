// ================================================================
// Categoría: Arrays (id: 'arrays')
// Color: #9966FF
// Archivo original: arduinoUno.js (getInfo(), ~línea 1334)
// Bloques de manejo de arreglos
// ================================================================

const category = {
    id: 'arrays',
    name: 'Arrays',
    color1: '#9966FF',
    color2: '#774DCB',
    color3: '#774DCB',

    blocks: [
        {
            opcode: 'declararArrayEntero',
            blockType: 'COMMAND',
            text: 'declarar array entero [ARRAY_NAME] de tamano [SIZE] = [VALUE]',
            arguments: {
                ARRAY_NAME: { type: 'STRING', defaultValue: 'arr' },
                SIZE:       { type: 'NUMBER', defaultValue: '5' },
                VALUE:      { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'declararArrayEnteroValores',
            blockType: 'COMMAND',
            text: 'declarar array entero [ARRAY_NAME] = { [VALUE] }',
            arguments: {
                ARRAY_NAME: { type: 'STRING', defaultValue: 'arr' },
                VALUE:      { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'asignarValorArrayEntero',
            blockType: 'COMMAND',
            text: 'asignar a [ARRAY_NAME] [INDEX] valor [VALUE]',
            arguments: {
                ARRAY_NAME: { type: 'STRING', defaultValue: 'arr' },
                INDEX:      { type: 'NUMBER', defaultValue: '0' },
                VALUE:      { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'leerArrayEntero',
            blockType: 'REPORTER',
            text: '[ARRAY_NAME] [INDEX]',
            arguments: {
                ARRAY_NAME: { type: 'STRING', defaultValue: 'arr' },
                INDEX:      { type: 'NUMBER', defaultValue: '0' }
            }
        }
    ],

    menus: {}
};

module.exports = category;
