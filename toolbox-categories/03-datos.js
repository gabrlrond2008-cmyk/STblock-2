// ================================================================
// Categoría: Datos (id: 'data')
// Color: #CF63CF
// Archivo original: arduinoUno.js (getInfo(), ~línea 1169)
// Bloques de tipos de datos, constantes, conversión
// ================================================================

const category = {
    id: 'data',
    name: 'Datos',
    color1: '#CF63CF',
    color2: '#C94FC9',
    color3: '#C94FC9',

    blocks: [
        // ── DECLARACIÓN DE VARIABLES ──────────────────────────
        {
            opcode: 'declararVariableEntera',
            blockType: 'COMMAND',
            text: 'declarar variable [VAR_NAME] = [VALUE]',
            arguments: {
                VAR_NAME: { type: 'STRING', defaultValue: 'variable' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'declararVariableFlotante',
            blockType: 'COMMAND',
            text: 'declarar variable flotante [VAR_NAME] = [VALUE]',
            arguments: {
                VAR_NAME: { type: 'STRING', defaultValue: 'variable' },
                VALUE:    { type: 'NUMBER', defaultValue: '0.0' }
            }
        },
        {
            opcode: 'declararVariableCaracter',
            blockType: 'COMMAND',
            text: 'declarar variable caracter [VAR_NAME] = [VALUE]',
            arguments: {
                VAR_NAME: { type: 'STRING', defaultValue: 'caracter' },
                VALUE:    { type: 'STRING', defaultValue: 'a' }
            }
        },
        {
            opcode: 'declararVariableBooleana',
            blockType: 'COMMAND',
            text: 'declarar variable booleana [VAR_NAME] = [VALUE]',
            arguments: {
                VAR_NAME: { type: 'STRING', defaultValue: 'booleano' },
                VALUE:    { type: 'NUMBER', menu: 'BOOLEAN_MENU' }
            }
        },
        {
            opcode: 'declararVariableSinTipo',
            blockType: 'COMMAND',
            text: 'declarar variable sin tipo [VAR_NAME] = [VALUE]',
            arguments: {
                VAR_NAME: { type: 'STRING', defaultValue: 'variable' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'declararConstanteEntera',
            blockType: 'COMMAND',
            text: 'declarar constante entera [VAR_NAME] = [VALUE]',
            arguments: {
                VAR_NAME: { type: 'STRING', defaultValue: 'CONSTANTE' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'definirVariable',
            blockType: 'COMMAND',
            text: 'definir [VAR_NAME] = [VALUE]',
            arguments: {
                VAR_NAME: { type: 'STRING', defaultValue: 'variable' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        },

        // ── CONSTANTES ESPECIALES ─────────────────────────────
        {
            opcode: 'constanteEntera',
            blockType: 'REPORTER',
            text: 'entero [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'constanteFlotante',
            blockType: 'REPORTER',
            text: 'flotante [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0.0' }
            }
        },
        {
            opcode: 'constanteCaracter',
            blockType: 'REPORTER',
            text: 'caracter [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'a' }
            }
        },
        {
            opcode: 'constanteBooleana',
            blockType: 'REPORTER',
            text: '[VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', menu: 'BOOLEAN_MENU' }
            }
        },
        {
            opcode: 'constanteByte',
            blockType: 'REPORTER',
            text: 'byte [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },

        // ── CONVERSIÓN ────────────────────────────────────────
        {
            opcode: 'convertirAEntero',
            blockType: 'REPORTER',
            text: 'convertir a entero [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'convertirAFlotante',
            blockType: 'REPORTER',
            text: 'convertir a flotante [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'convertirACaracter',
            blockType: 'REPORTER',
            text: 'convertir a caracter [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'convertirABooleano',
            blockType: 'REPORTER',
            text: 'convertir a booleano [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'convertirAByte',
            blockType: 'REPORTER',
            text: 'convertir a byte [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'conversionAltoBajo',
            blockType: 'REPORTER',
            text: 'conversion a [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', menu: 'BOOLEAN_MENU' }
            }
        },

        // ── OPERADORES DE TIPO ────────────────────────────────
        {
            opcode: 'tamanoDe',
            blockType: 'REPORTER',
            text: 'tamano de [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'limitarRango',
            blockType: 'REPORTER',
            text: 'limitar [VALUE] entre [MIN] y [MAX]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' },
                MIN:   { type: 'NUMBER', defaultValue: '0' },
                MAX:   { type: 'NUMBER', defaultValue: '255' }
            }
        },
        {
            opcode: 'mapear',
            blockType: 'REPORTER',
            text: 'mapear [VALUE] de [FROM_LOW]-[FROM_HIGH] a [TO_LOW]-[TO_HIGH]',
            arguments: {
                VALUE:    { type: 'NUMBER', defaultValue: '0' },
                FROM_LOW: { type: 'NUMBER', defaultValue: '0' },
                FROM_HIGH:{ type: 'NUMBER', defaultValue: '1023' },
                TO_LOW:   { type: 'NUMBER', defaultValue: '0' },
                TO_HIGH:  { type: 'NUMBER', defaultValue: '255' }
            }
        },
        {
            opcode: 'operadorBits',
            blockType: 'REPORTER',
            text: '[VALUE1] [OPERADOR_BITS] [VALUE2]',
            arguments: {
                VALUE1:        { type: 'NUMBER', defaultValue: '0' },
                OPERADOR_BITS: { type: 'STRING', menu: 'BITWISE_MENU' },
                VALUE2:        { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'operadorBitsUnitario',
            blockType: 'REPORTER',
            text: '[OPERADOR_BITS_UNITARIO] [VALUE]',
            arguments: {
                OPERADOR_BITS_UNITARIO: { type: 'STRING', menu: 'BITWISE_UNARY_MENU' },
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        }
    ],

    menus: {
        BOOLEAN_MENU: {
            acceptReporters: true,
            items: [
                { text: 'alto', value: 'HIGH' },
                { text: 'bajo', value: 'LOW'  }
            ]
        },
        BITWISE_MENU: {
            acceptReporters: true,
            items: [
                { text: '&', value: '&' },
                { text: '|', value: '|' },
                { text: '^', value: '^' }
            ]
        },
        BITWISE_UNARY_MENU: {
            acceptReporters: true,
            items: [
                { text: '~', value: '~' }
            ]
        }
    }
};

module.exports = category;
