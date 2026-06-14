import os

vm_file = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\custom-packages\openblock-vm\src\devices\stbBoardV2\stbBoardV2.js'

with open(vm_file, 'r', encoding='utf-8') as f:
    vm_content = f.read()

# We need to replace the start of `stbv2inicio` blocks up to `configurarMotores`
# with the proper structure.

bad_structure = """                blocks: [
                    {
                        opcode: 'configurarMotores',"""

good_structure = """                blocks: [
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
            },
            {
                id: 'stbv2motores',
                name: 'Motores',
                color1: '#1f7a4b',
                color2: '#114f32',
                color3: '#114f32',
                blocks: [
                    {
                        opcode: 'configurarMotores',"""

if "opcode: 'stbBoardV2_whenArduinoBegin'" not in vm_content:
    vm_content = vm_content.replace(bad_structure, good_structure)
    with open(vm_file, 'w', encoding='utf-8') as f:
        f.write(vm_content)
    print("Structure repaired!")
else:
    print("Structure already seems fine.")
