// ================================================================
// Categoría: Estructuras (id: 'structs')
// Color: #CF63CF
// Archivo original: arduinoUno.js (getInfo(), ~línea 2832)
// Bloques para definir y usar structs (registros)
// ================================================================

const category = {
    id: 'structs',
    name: 'Estructuras',
    color1: '#CF63CF',
    color2: '#C94FC9',
    color3: '#C94FC9',

    blocks: [
        {
            opcode: 'definirStruct',
            blockType: 'COMMAND',
            text: 'definir struct [STRUCT_NAME] campos [FIELDS]',
            arguments: {
                STRUCT_NAME: { type: 'STRING', defaultValue: 'MiStruct' },
                FIELDS:      { type: 'STRING', defaultValue: 'campo1,campo2' }
            }
        },
        {
            opcode: 'declararStruct',
            blockType: 'COMMAND',
            text: 'declarar struct [STRUCT_TYPE] [VAR_NAME]',
            arguments: {
                STRUCT_TYPE: { type: 'STRING', defaultValue: 'MiStruct' },
                VAR_NAME:    { type: 'STRING', defaultValue: 'miVariable' }
            }
        },
        {
            opcode: 'asignarCampoStruct',
            blockType: 'COMMAND',
            text: 'asignar [VAR_NAME] [FIELD_NAME] = [VALUE]',
            arguments: {
                VAR_NAME:   { type: 'STRING', defaultValue: 'miVariable' },
                FIELD_NAME: { type: 'STRING', defaultValue: 'campo1' },
                VALUE:      { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'leerCampoStruct',
            blockType: 'REPORTER',
            text: 'leer [VAR_NAME] [FIELD_NAME]',
            arguments: {
                VAR_NAME:   { type: 'STRING', defaultValue: 'miVariable' },
                FIELD_NAME: { type: 'STRING', defaultValue: 'campo1' }
            }
        },
        {
            opcode: 'declararPunteroStruct',
            blockType: 'COMMAND',
            text: 'declarar puntero a struct [STRUCT_TYPE] [PTR_NAME]',
            arguments: {
                STRUCT_TYPE: { type: 'STRING', defaultValue: 'MiStruct' },
                PTR_NAME:    { type: 'STRING', defaultValue: 'ptr' }
            }
        },
        {
            opcode: 'asignarCampoPunteroStruct',
            blockType: 'COMMAND',
            text: 'asignar puntero [PTR_NAME] -> [FIELD_NAME] = [VALUE]',
            arguments: {
                PTR_NAME:   { type: 'STRING', defaultValue: 'ptr' },
                FIELD_NAME: { type: 'STRING', defaultValue: 'campo1' },
                VALUE:      { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'leerCampoPunteroStruct',
            blockType: 'REPORTER',
            text: 'leer puntero [PTR_NAME] -> [FIELD_NAME]',
            arguments: {
                PTR_NAME:   { type: 'STRING', defaultValue: 'ptr' },
                FIELD_NAME: { type: 'STRING', defaultValue: 'campo1' }
            }
        }
    ],

    menus: {}
};

module.exports = category;
