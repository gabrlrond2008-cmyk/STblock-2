// ================================================================
// Categoría: Texto (id: 'text')
// Color: #FFAB19
// Archivo original: arduinoUno.js (getInfo(), ~línea 2380)
// Bloques de manipulación de cadenas de texto
// ================================================================

const category = {
    id: 'text',
    name: 'Texto',
    color1: '#FFAB19',
    color2: '#E8950D',
    color3: '#E8950D',

    blocks: [
        {
            opcode: 'textoLongitud',
            blockType: 'REPORTER',
            text: 'longitud de [STRING]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'textoUnir',
            blockType: 'REPORTER',
            text: 'unir [STRING1] [STRING2]',
            arguments: {
                STRING1: { type: 'STRING', defaultValue: 'hola' },
                STRING2: { type: 'STRING', defaultValue: 'mundo' }
            }
        },
        {
            opcode: 'textoContiene',
            blockType: 'REPORTER',
            text: '[STRING1] contiene [STRING2]',
            arguments: {
                STRING1: { type: 'STRING', defaultValue: 'hola mundo' },
                STRING2: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'textoCaracterEn',
            blockType: 'REPORTER',
            text: 'caracter en [STRING] posicion [POS]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola' },
                POS:    { type: 'NUMBER', defaultValue: '1' }
            }
        },
        {
            opcode: 'textoIndiceDe',
            blockType: 'REPORTER',
            text: 'indice de [STRING] en [STRING2]',
            arguments: {
                STRING:  { type: 'STRING', defaultValue: 'mundo' },
                STRING2: { type: 'STRING', defaultValue: 'hola mundo' }
            }
        },
        {
            opcode: 'textoSubcadena',
            blockType: 'REPORTER',
            text: 'subcadena de [STRING] desde [FROM] hasta [TO]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola mundo' },
                FROM:   { type: 'NUMBER', defaultValue: '1' },
                TO:     { type: 'NUMBER', defaultValue: '4' }
            }
        },
        {
            opcode: 'textoMayusculas',
            blockType: 'REPORTER',
            text: 'mayusculas [STRING]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'textoMinusculas',
            blockType: 'REPORTER',
            text: 'minusculas [STRING]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'HOLA' }
            }
        },
        {
            opcode: 'textoReemplazar',
            blockType: 'REPORTER',
            text: 'reemplazar [STRING] [FROM] por [TO]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola mundo' },
                FROM:   { type: 'STRING', defaultValue: 'mundo' },
                TO:     { type: 'STRING', defaultValue: 'amigo' }
            }
        },
        {
            opcode: 'textoComparar',
            blockType: 'REPORTER',
            text: 'comparar [STRING1] con [STRING2]',
            arguments: {
                STRING1: { type: 'STRING', defaultValue: 'abc' },
                STRING2: { type: 'STRING', defaultValue: 'abc' }
            }
        },
        {
            opcode: 'textoStringsEqual',
            blockType: 'REPORTER',
            text: '[STRING1] es igual a [STRING2]',
            arguments: {
                STRING1: { type: 'STRING', defaultValue: 'hola' },
                STRING2: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'textoTrim',
            blockType: 'REPORTER',
            text: 'recortar espacios [STRING]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: '  hola  ' }
            }
        },
        {
            opcode: 'textoParseInt',
            blockType: 'REPORTER',
            text: 'convertir texto a entero [STRING]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: '123' }
            }
        },
        {
            opcode: 'textoParseFloat',
            blockType: 'REPORTER',
            text: 'convertir texto a flotante [STRING]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: '3.14' }
            }
        },
        {
            opcode: 'textoConcatenar',
            blockType: 'REPORTER',
            text: 'concatenar [STRING1] y [STRING2]',
            arguments: {
                STRING1: { type: 'STRING', defaultValue: 'hola' },
                STRING2: { type: 'STRING', defaultValue: 'mundo' }
            }
        },
        {
            opcode: 'textoSubstring',
            blockType: 'REPORTER',
            text: 'subcadena [STRING] desde [FROM] longitud [LENGTH]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola mundo' },
                FROM:   { type: 'NUMBER', defaultValue: '0' },
                LENGTH: { type: 'NUMBER', defaultValue: '4' }
            }
        },
        {
            opcode: 'textoStartsWith',
            blockType: 'REPORTER',
            text: '[STRING] empieza con [PREFIX]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola mundo' },
                PREFIX: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'textoEndsWith',
            blockType: 'REPORTER',
            text: '[STRING] termina con [SUFFIX]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola mundo' },
                SUFFIX: { type: 'STRING', defaultValue: 'mundo' }
            }
        },
        {
            opcode: 'textoCharAt',
            blockType: 'REPORTER',
            text: 'charAt [STRING] indice [INDEX]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola' },
                INDEX:  { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'textoSetCharAt',
            blockType: 'REPORTER',
            text: 'setCharAt [STRING] indice [INDEX] caracter [CHAR]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola' },
                INDEX:  { type: 'NUMBER', defaultValue: '0' },
                CHAR:   { type: 'STRING', defaultValue: 'H' }
            }
        },
        {
            opcode: 'textoToCharArray',
            blockType: 'COMMAND',
            text: 'convertir string [STRING] a char array [ARRAY] tamano [SIZE]',
            arguments: {
                STRING: { type: 'STRING', defaultValue: 'hola' },
                ARRAY:  { type: 'STRING', defaultValue: 'buf' },
                SIZE:   { type: 'NUMBER', defaultValue: '32' }
            }
        }
    ],

    menus: {}
};

module.exports = category;
