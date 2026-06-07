// ================================================================
// Categoría: Matemáticas (id: 'math')
// Color: #59C059
// Archivo original: arduinoUno.js (getInfo(), ~línea 2119)
// Bloques de operaciones matemáticas, trigonometría, números aleatorios
// ================================================================

const category = {
    id: 'math',
    name: 'Matematicas',
    color1: '#59C059',
    color2: '#3FA83F',
    color3: '#3FA83F',

    blocks: [
        // ── OPERACIONES BÁSICAS ───────────────────────────────
        {
            opcode: 'operacionAritmetica',
            blockType: 'REPORTER',
            text: '[OPERANDO1] [OPERADOR_ARIT] [OPERANDO2]',
            arguments: {
                OPERANDO1:      { type: 'NUMBER', defaultValue: '0' },
                OPERADOR_ARIT:  { type: 'STRING', menu: 'ARITHMETIC_MENU' },
                OPERANDO2:      { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'operacionRelacional',
            blockType: 'REPORTER',
            text: '[OPERANDO1] [OPERADOR_REL] [OPERANDO2]',
            arguments: {
                OPERANDO1:      { type: 'NUMBER', defaultValue: '0' },
                OPERADOR_REL:   { type: 'STRING', menu: 'RELATIONAL_MENU' },
                OPERANDO2:      { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'operacionLogica',
            blockType: 'REPORTER',
            text: '[OPERANDO1] [OPERADOR_LOG] [OPERANDO2]',
            arguments: {
                OPERANDO1:      { type: 'NUMBER', defaultValue: 'true' },
                OPERADOR_LOG:   { type: 'STRING', menu: 'LOGICAL_MENU' },
                OPERANDO2:      { type: 'NUMBER', defaultValue: 'true' }
            }
        },
        {
            opcode: 'operacionUnitaria',
            blockType: 'REPORTER',
            text: '[OPERADOR_UNITARIO] [VALUE]',
            arguments: {
                OPERADOR_UNITARIO: { type: 'STRING', menu: 'UNARY_MENU' },
                VALUE:             { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'operacionAsignacion',
            blockType: 'COMMAND',
            text: '[VARIABLE] [OPERADOR_ASIGN] [VALUE]',
            arguments: {
                VARIABLE:       { type: 'STRING', defaultValue: 'x' },
                OPERADOR_ASIGN: { type: 'STRING', menu: 'ASSIGNMENT_MENU' },
                VALUE:          { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'incremento',
            blockType: 'COMMAND',
            text: 'incrementar [VARIABLE] en [VALUE]',
            arguments: {
                VARIABLE: { type: 'STRING', defaultValue: 'x' },
                VALUE:    { type: 'NUMBER', defaultValue: '1' }
            }
        },
        {
            opcode: 'decremento',
            blockType: 'COMMAND',
            text: 'decrementar [VARIABLE] en [VALUE]',
            arguments: {
                VARIABLE: { type: 'STRING', defaultValue: 'x' },
                VALUE:    { type: 'NUMBER', defaultValue: '1' }
            }
        },

        // ── FUNCIONES MATEMÁTICAS ─────────────────────────────
        {
            opcode: 'mathRound',
            blockType: 'REPORTER',
            text: 'redondear [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathFloor',
            blockType: 'REPORTER',
            text: 'redondear hacia abajo [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathCeil',
            blockType: 'REPORTER',
            text: 'redondear hacia arriba [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathAbs',
            blockType: 'REPORTER',
            text: 'valor absoluto de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathSqrt',
            blockType: 'REPORTER',
            text: 'raiz cuadrada de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathPow',
            blockType: 'REPORTER',
            text: '[BASE] elevado a [EXPONENT]',
            arguments: {
                BASE:     { type: 'NUMBER', defaultValue: '2' },
                EXPONENT: { type: 'NUMBER', defaultValue: '3' }
            }
        },
        {
            opcode: 'mathMin',
            blockType: 'REPORTER',
            text: 'minimo de [VALUE1] y [VALUE2]',
            arguments: {
                VALUE1: { type: 'NUMBER', defaultValue: '0' },
                VALUE2: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathMax',
            blockType: 'REPORTER',
            text: 'maximo de [VALUE1] y [VALUE2]',
            arguments: {
                VALUE1: { type: 'NUMBER', defaultValue: '0' },
                VALUE2: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathSin',
            blockType: 'REPORTER',
            text: 'seno de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathCos',
            blockType: 'REPORTER',
            text: 'coseno de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathTan',
            blockType: 'REPORTER',
            text: 'tangente de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathAsin',
            blockType: 'REPORTER',
            text: 'arco seno de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathAcos',
            blockType: 'REPORTER',
            text: 'arco coseno de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathAtan',
            blockType: 'REPORTER',
            text: 'arco tangente de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathAtan2',
            blockType: 'REPORTER',
            text: 'arco tangente2 de [Y] [X]',
            arguments: {
                Y: { type: 'NUMBER', defaultValue: '0' },
                X: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'mathRandom',
            blockType: 'REPORTER',
            text: 'numero aleatorio entre [MIN] y [MAX]',
            arguments: {
                MIN: { type: 'NUMBER', defaultValue: '0' },
                MAX: { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'mathConst',
            blockType: 'REPORTER',
            text: '[CONSTANTE]',
            arguments: {
                CONSTANTE: { type: 'NUMBER', menu: 'MATH_CONST_MENU' }
            }
        }
    ],

    menus: {
        ARITHMETIC_MENU: {
            acceptReporters: true,
            items: [
                { text: '+', value: '+' },
                { text: '-', value: '-' },
                { text: '*', value: '*' },
                { text: '/', value: '/' },
                { text: '%', value: '%' }
            ]
        },
        RELATIONAL_MENU: {
            acceptReporters: true,
            items: [
                { text: '=',  value: '==' },
                { text: '!=', value: '!=' },
                { text: '<',  value: '<'  },
                { text: '<=', value: '<=' },
                { text: '>',  value: '>'  },
                { text: '>=', value: '>=' }
            ]
        },
        LOGICAL_MENU: {
            acceptReporters: true,
            items: [
                { text: 'y', value: '&&' },
                { text: 'o', value: '||' }
            ]
        },
        UNARY_MENU: {
            acceptReporters: true,
            items: [
                { text: 'no',  value: '!' },
                { text: '-',   value: '-' }
            ]
        },
        ASSIGNMENT_MENU: {
            acceptReporters: true,
            items: [
                { text: '+=', value: '+=' },
                { text: '-=', value: '-=' },
                { text: '*=', value: '*=' },
                { text: '/=', value: '/=' },
                { text: '%=', value: '%=' }
            ]
        },
        MATH_CONST_MENU: {
            acceptReporters: true,
            items: [
                { text: 'PI',       value: 'PI'       },
                { text: 'E',        value: 'E'        },
                { text: 'π',        value: 'PI'       },
                { text: 'e',        value: 'E'        }
            ]
        }
    }
};

module.exports = category;
