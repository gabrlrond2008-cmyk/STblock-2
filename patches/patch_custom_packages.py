import re
import os

root_dir = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\custom-packages'
vm_file = os.path.join(root_dir, 'openblock-vm', 'src', 'devices', 'stbBoardV2', 'stbBoardV2.js')
blocks_file = os.path.join(root_dir, 'openblock-blocks', 'generators', 'arduino', 'arduino.js')

# 1. Patch VM file (UI Blocks)
with open(vm_file, 'r', encoding='utf-8') as f:
    vm_content = f.read()

def patch_vm_block(opcode_base):
    global vm_content
    def block_replacer(match):
        s = match.group(0)
        if 'retroceder' in s: return s
        r = s.replace(opcode_base, opcode_base.replace('avanzar', 'retroceder'))
        r = r.replace('avanzar motor [MOTOR]', 'retroceder motor [MOTOR]')
        return s + ',' + r

    if 'SPEED' in vm_content and opcode_base in ['avanzarMotorPorDistanciaSinEsperar', 'avanzarMotorPorTiempoSinEsperar', 'avanzarMotorPorDistancia', 'avanzarMotorPorTiempo']:
        pattern = r"\{\s*opcode:\s*'" + opcode_base + r"'[\s\S]*?SPEED:\s*\{[^\}]+\}\s*\}\s*\}"
    else:
        pattern = r"\{\s*opcode:\s*'" + opcode_base + r"'[\s\S]*?DISTANCE_UNIT:\s*\{[^\}]+\}\s*\}\s*\}"

    vm_content = re.sub(pattern, block_replacer, vm_content)

    vm_content = re.sub(
        opcode_base + r"\s*\(\)\s*\{[^\}]*\}",
        lambda m: m.group(0) + "\n    " + opcode_base.replace('avanzar', 'retroceder') + " () {\n        return Promise.resolve();\n    }",
        vm_content
    )

patch_vm_block('avanzarMotorPorDistancia')
patch_vm_block('avanzarMotorPorDistanciaSinEsperar')
patch_vm_block('avanzarMotorPorDistanciaGuardada')
patch_vm_block('avanzarMotorPorTiempo')
patch_vm_block('avanzarMotorPorTiempoSinEsperar')

def patch_basic_motor():
    global vm_content
    def basic_replacer(match):
        s = match.group(0)
        if 'retroceder' in s: return s
        r = s.replace('avanzarMotor', 'retrocederMotor')
        r = r.replace('avanzar motor [MOTOR]', 'retroceder motor [MOTOR]')
        return s + ',' + r
    
    vm_content = re.sub(r"\{\s*opcode:\s*'avanzarMotor'[\s\S]*?MOTOR:\s*\{[^\}]+\}\s*\}\s*\}", basic_replacer, vm_content)
    vm_content = re.sub(
        r"avanzarMotor\s*\(\)\s*\{[^\}]*\}",
        lambda m: m.group(0) + "\n    retrocederMotor () {\n        return Promise.resolve();\n    }",
        vm_content
    )

patch_basic_motor()

with open(vm_file, 'w', encoding='utf-8') as f:
    f.write(vm_content)

print("VM Patched.")

# 2. Patch Blocks file (C++ Generator and DistanceMm Fix)
with open(blocks_file, 'r', encoding='utf-8') as f:
    blocks_content = f.read()

# Fix the generator distance bug!
old_distance = r"void stbV2MoveDistanceByIndex\(uint8_t motorIndex, int32_t distanceMm, int speedPercent\) \{ stbV2InitRuntime\(\); stbV2RuntimeTick\(\); STBV2MotorState &motor = stbV2Motors\[motorIndex\]; int constrainedSpeed = constrain\(speedPercent, -100, 100\); uint8_t flags = STB_V2_MOVE_HAS_DISTANCE; stbV2SendFrame\(motor\.nodeIndex, STB_V2_CMD_MOVE, motor\.localIndex, flags, distanceMm, abs\(constrainedSpeed\) \* 10, 0, 0\); motor\.motionActive = distanceMm != 0; motor\.busy = distanceMm != 0; motor\.targetReached = false; motor\.appliedSpeedPercent = constrainedSpeed; motor\.timedMoveStopAtMs = 0UL; \}"
new_distance = "void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; int motionSign = distanceMm < 0 ? -1 : 1; int constrainedSpeed = constrain(speedPercent, -100, 100); int commandedSpeed = abs(constrainedSpeed) * motionSign; uint8_t flags = STB_V2_MOVE_HAS_DISTANCE; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, abs(distanceMm), commandedSpeed * 10, 0, 0); motor.motionActive = distanceMm != 0; motor.busy = distanceMm != 0; motor.targetReached = false; motor.appliedSpeedPercent = commandedSpeed; motor.timedMoveStopAtMs = 0UL; }"

if "commandedSpeed = abs(constrainedSpeed)" not in blocks_content:
    blocks_content = re.sub(old_distance, new_distance, blocks_content)
    print("Bug fix applied to single-line generator.")

# Fix multi-line distance function definition if it exists
def multi_replacer(match):
    s = match.group(0)
    s = s.replace('int constrainedSpeed = constrain(speedPercent, -100, 100);', "int motionSign = distanceMm < 0 ? -1 : 1;',\n    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',\n    '  int commandedSpeed = abs(constrainedSpeed) * motionSign;")
    s = s.replace('flags, distanceMm, abs(constrainedSpeed) * 10', 'flags, abs(distanceMm), commandedSpeed * 10')
    s = s.replace('motor.appliedSpeedPercent = constrainedSpeed;', 'motor.appliedSpeedPercent = commandedSpeed;')
    return s

blocks_content = re.sub(r"'void stbV2MoveDistanceByIndex\(uint8_t motorIndex.*?\}'", multi_replacer, blocks_content, flags=re.DOTALL)

# Add Retroceder Generators
def patch_blocks_gen(opcode_base, is_distance=True):
    global blocks_content
    def gen_replacer(match):
        s = match.group(0)
        if 'retroceder' in s: return s
        r = s.replace("['stbv2motores_" + opcode_base + "']", "['stbv2motores_" + opcode_base.replace('avanzar', 'retroceder') + "']")
        if is_distance:
            r = r.replace("stbV2DistanceValueToMm(' + value + '", "stbV2DistanceValueToMm(-(' + value + ')'")
        else:
            r = r.replace("speed + ', '", "'-(' + speed + ')', '")
        return s + '\n\n' + r

    blocks_content = re.sub(
        r"Blockly\.Arduino\['stbv2motores_" + opcode_base + r"'\]\s*=\s*function\(block\)\s*\{[\s\S]*?return\s+code;\s*\};",
        gen_replacer,
        blocks_content
    )

patch_blocks_gen('avanzarMotorPorDistancia', is_distance=True)
patch_blocks_gen('avanzarMotorPorDistanciaSinEsperar', is_distance=True)
patch_blocks_gen('avanzarMotorPorDistanciaGuardada', is_distance=True)
patch_blocks_gen('avanzarMotorPorTiempo', is_distance=False)
patch_blocks_gen('avanzarMotorPorTiempoSinEsperar', is_distance=False)

def patch_basic_motor_gen():
    global blocks_content
    def basic_gen(match):
        s = match.group(0)
        if 'retroceder' in s: return s
        r = s.replace("['stbv2motores_avanzarMotor']", "['stbv2motores_retrocederMotor']")
        r = r.replace('stbV2MoveBySelector', 'stbV2ReverseBySelector')
        return s + '\n\n' + r
        
    blocks_content = re.sub(
        r"Blockly\.Arduino\['stbv2motores_avanzarMotor'\]\s*=\s*function\(block\)\s*\{[\s\S]*?return\s+code;\s*\};",
        basic_gen,
        blocks_content
    )
patch_basic_motor_gen()

with open(blocks_file, 'w', encoding='utf-8') as f:
    f.write(blocks_content)

print("Blocks Generator Patched.")
