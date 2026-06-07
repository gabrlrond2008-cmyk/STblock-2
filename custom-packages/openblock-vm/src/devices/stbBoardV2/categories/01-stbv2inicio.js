module.exports = function(self, {BlockType}) {
    return {
        id: 'stbv2inicio',
        name: 'Inicio',
        color1: '#FFBF00',
        color2: '#E6AC00',
        color3: '#CC9900',
        hide: false,
        blocks: [
            {
                opcode: 'stbBoardV2_whenArduinoBegin',
                blockType: BlockType.HAT,
                text: 'cuando Arduino inicie',
                isTerminal: false,
                isEdgeActivated: false,
                shouldRestartExistingThreads: true
            },
            {
                opcode: 'stbBoardV2_initBootScreen',
                blockType: BlockType.HAT,
                text: 'cuando STBoard V2 inicie',
                isTerminal: false,
                isEdgeActivated: false,
                shouldRestartExistingThreads: true
            }
        ]
    };
};
