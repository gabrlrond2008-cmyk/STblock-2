import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

print("Initial length:", len(content))

def patch_block(opcode_base, is_distance=True):
    global content
    # 1. UI Blocks
    def block_replacer(match):
        s = match.group(0)
        if 'retroceder' in s: return s # Already patched
        r = s.replace(opcode_base, opcode_base.replace('avanzar', 'retroceder'))
        r = r.replace('avanzar motor [MOTOR]', 'retroceder motor [MOTOR]')
        return s + ',' + r

    # Find the block definition in the array
    # Usually matches something like { opcode: 'avanzarMotor...', ... SPEED: { ... } } or just ends with closing brackets
    if 'SPEED' in content and opcode_base in ['avanzarMotorPorDistanciaSinEsperar', 'avanzarMotorPorTiempoSinEsperar']:
        pattern = r"\{\s*opcode:\s*'" + opcode_base + r"'[\s\S]*?SPEED:\s*\{[^\}]+\}\s*\}\s*\}"
    else:
        # DistanceGuardada doesn't have SPEED
        pattern = r"\{\s*opcode:\s*'" + opcode_base + r"'[\s\S]*?DISTANCE_UNIT:\s*\{[^\}]+\}\s*\}\s*\}"

    content = re.sub(pattern, block_replacer, content)

    # 2. JS function
    content = re.sub(
        opcode_base + r"\s*\(\)\s*\{[^\}]*\}",
        lambda m: m.group(0) + ", " + opcode_base.replace('avanzar', 'retroceder') + "() { return Promise.resolve(); }",
        content
    )

    # 3. C++ Generator
    def gen_replacer(match):
        s = match.group(0)
        r = s.replace("['stbv2motores_" + opcode_base + "']", "['stbv2motores_" + opcode_base.replace('avanzar', 'retroceder') + "']")
        if is_distance:
            r = r.replace("stbV2DistanceValueToMm(' + value + '", "stbV2DistanceValueToMm(-(' + value + ')'")
        else:
            r = r.replace("speed + ', '", "'-(' + speed + ')', '")
        return s + '\n' + r

    content = re.sub(
        r"Blockly\.Arduino\['stbv2motores_" + opcode_base + r"'\]\s*=\s*function\(block\)\s*\{[\s\S]*?return\s+code;\s*\};",
        gen_replacer,
        content
    )

# Patch the remaining variants
patch_block('avanzarMotorPorDistanciaSinEsperar', is_distance=True)
patch_block('avanzarMotorPorDistanciaGuardada', is_distance=True)
patch_block('avanzarMotorPorTiempoSinEsperar', is_distance=False)

# Add basic `retrocederMotor`
def patch_basic_motor():
    global content
    def basic_replacer(match):
        s = match.group(0)
        if 'retroceder' in s: return s
        r = s.replace('avanzarMotor', 'retrocederMotor')
        r = r.replace('avanzar motor [MOTOR]', 'retroceder motor [MOTOR]')
        return s + ',' + r
    
    # Matches: { opcode: 'avanzarMotor', blockType: ..., text: ..., arguments: { MOTOR: { ... } } }
    content = re.sub(r"\{\s*opcode:\s*'avanzarMotor'[\s\S]*?MOTOR:\s*\{[^\}]+\}\s*\}\s*\}", basic_replacer, content)
    
    content = re.sub(
        r"avanzarMotor\s*\(\)\s*\{[^\}]*\}",
        lambda m: m.group(0) + ", retrocederMotor() { return Promise.resolve(); }",
        content
    )
    
    def basic_gen(match):
        s = match.group(0)
        r = s.replace("['stbv2motores_avanzarMotor']", "['stbv2motores_retrocederMotor']")
        # avanzar uses: stbV2SetSpeedBySelector("MOTION", 100); stbV2MoveBySelector("MOTION");
        # retroceder should use: stbV2ReverseBySelector("MOTION");
        r = r.replace('stbV2MoveBySelector', 'stbV2ReverseBySelector')
        return s + '\n' + r
        
    content = re.sub(
        r"Blockly\.Arduino\['stbv2motores_avanzarMotor'\]\s*=\s*function\(block\)\s*\{[\s\S]*?return\s+code;\s*\};",
        basic_gen,
        content
    )

patch_basic_motor()

print("Final length:", len(content))

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Remaining Retroceder blocks injected.")
