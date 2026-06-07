module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2light',
        name: 'Luz',
        color1: '#d09a16',
        color2: '#a67810',
        color3: '#a67810',
        blocks: [
            {
                opcode: 'leerLuzRaw',
                blockType: BlockType.REPORTER,
                text: 'leer sensor de luz'
            },
            {
                opcode: 'porcentajeLuz',
                blockType: BlockType.REPORTER,
                text: 'porcentaje de luz'
            },
            {
                opcode: 'hayMuchaLuz',
                blockType: BlockType.BOOLEAN,
                text: 'hay mucha luz?'
            },
            {
                opcode: 'hayPocaLuz',
                blockType: BlockType.BOOLEAN,
                text: 'hay poca luz?'
            },
            {
                opcode: 'luzCumple',
                blockType: BlockType.BOOLEAN,
                text: 'porcentaje de luz es [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '50'}
                }
            },
            {
                opcode: 'esperarHastaLuz',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta que porcentaje de luz sea [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '50'}
                }
            },
            {
                opcode: 'mientrasLuz',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras porcentaje de luz sea [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '50'}
                }
            }
        ],
        menus: {
            STBV2_COMPARE_MENU: self.STBV2_COMPARE_MENU
        }
    };
};
