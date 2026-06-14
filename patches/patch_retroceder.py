import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

print("Initial length:", len(content))

# 1. Add 'retrocederMotorPorDistancia' UI block
avanzar_block = """{
                        opcode: 'avanzarMotorPorDistancia',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },"""

retroceder_block = """{
                        opcode: 'avanzarMotorPorDistancia',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'retrocederMotorPorDistancia',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },"""

# Note: The JS file is minified, so we need to use Regex.
def block_replacer(match):
    s = match.group(0)
    # create the retroceder version
    r = s.replace('avanzarMotorPorDistancia', 'retrocederMotorPorDistancia')
    r = r.replace('avanzar motor [MOTOR]', 'retroceder motor [MOTOR]')
    return s + ',' + r

# Add block to UI
content = re.sub(r"\{\s*opcode:\s*'avanzarMotorPorDistancia'[\s\S]*?SPEED:\s*\{[^\}]+\}\s*\}\s*\}", block_replacer, content)

# Also for 'avanzarMotorPorTiempo'
def block_replacer_tiempo(match):
    s = match.group(0)
    r = s.replace('avanzarMotorPorTiempo', 'retrocederMotorPorTiempo')
    r = r.replace('avanzar motor [MOTOR]', 'retroceder motor [MOTOR]')
    return s + ',' + r

content = re.sub(r"\{\s*opcode:\s*'avanzarMotorPorTiempo'[\s\S]*?SPEED:\s*\{[^\}]+\}\s*\}\s*\}", block_replacer_tiempo, content)

# 2. Add 'retrocederMotorPorDistancia' to JS functions mapping inside the extension class
# In STBBoardV2 class, there are dummy functions for the block execution
content = re.sub(
    r"avanzarMotorPorDistancia\s*\(\)\s*\{[^\}]*\}",
    lambda m: m.group(0) + ", retrocederMotorPorDistancia() { return Promise.resolve(); }",
    content
)
content = re.sub(
    r"avanzarMotorPorTiempo\s*\(\)\s*\{[^\}]*\}",
    lambda m: m.group(0) + ", retrocederMotorPorTiempo() { return Promise.resolve(); }",
    content
)

# 3. Add C++ generator for 'retrocederMotorPorDistancia'
# Find: Blockly.Arduino['stbv2motores_avanzarMotorPorDistancia'] = function(block) { ... }
def gen_replacer(match):
    s = match.group(0)
    # duplicate it
    r = s.replace("['stbv2motores_avanzarMotorPorDistancia']", "['stbv2motores_retrocederMotorPorDistancia']")
    # change value to -value
    r = r.replace("stbV2DistanceValueToMm(' + value + '", "stbV2DistanceValueToMm(-(' + value + ')'")
    return s + '\n' + r

content = re.sub(
    r"Blockly\.Arduino\['stbv2motores_avanzarMotorPorDistancia'\]\s*=\s*function\(block\)\s*\{[\s\S]*?return\s+code;\s*\};",
    gen_replacer,
    content
)

# And for time:
def gen_replacer_tiempo(match):
    s = match.group(0)
    r = s.replace("['stbv2motores_avanzarMotorPorTiempo']", "['stbv2motores_retrocederMotorPorTiempo']")
    # time function: stbV2MoveForDurationBlocking("MOTION", speed, duration)
    # we just need to negate the speed!
    r = r.replace("speed + ', '", "'-(' + speed + ')', '")
    return s + '\n' + r

content = re.sub(
    r"Blockly\.Arduino\['stbv2motores_avanzarMotorPorTiempo'\]\s*=\s*function\(block\)\s*\{[\s\S]*?return\s+code;\s*\};",
    gen_replacer_tiempo,
    content
)

print("Final length:", len(content))

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Retroceder blocks injected.")
