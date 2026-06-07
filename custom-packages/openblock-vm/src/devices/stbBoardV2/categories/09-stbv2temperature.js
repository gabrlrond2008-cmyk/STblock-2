module.exports = function(self, {BlockType, ArgumentType}) {
    return {
        id: 'stbv2temperature',
        name: 'Temperatura',
        color1: '#c04a1a',
        color2: '#953814',
        color3: '#953814',
        blocks: [
            {
                opcode: 'leerTemperaturaRaw',
                blockType: BlockType.REPORTER,
                text: 'leer sensor de temperatura'
            },
            {
                opcode: 'temperaturaCelsius',
                blockType: BlockType.REPORTER,
                text: 'temperatura en celsius'
            },
            {
                opcode: 'temperaturaKelvin',
                blockType: BlockType.REPORTER,
                text: 'temperatura en kelvin'
            },
            {
                opcode: 'haceCalor',
                blockType: BlockType.BOOLEAN,
                text: 'hace calor?'
            },
            {
                opcode: 'haceFrio',
                blockType: BlockType.BOOLEAN,
                text: 'hace frio?'
            },
            {
                opcode: 'temperaturaCumple',
                blockType: BlockType.BOOLEAN,
                text: 'temperatura en celsius es [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '25'}
                }
            },
            {
                opcode: 'esperarHastaTemperatura',
                blockType: BlockType.COMMAND,
                text: 'esperar hasta que temperatura en celsius sea [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '25'}
                }
            },
            {
                opcode: 'mientrasTemperatura',
                blockType: BlockType.LOOP,
                branchCount: 1,
                text: 'mientras temperatura en celsius sea [CONDITION] [VALUE]',
                arguments: {
                    CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_COMPARE_MENU'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: '25'}
                }
            }
        ],
        menus: {
            STBV2_COMPARE_MENU: self.STBV2_COMPARE_MENU
        }
    };
};
