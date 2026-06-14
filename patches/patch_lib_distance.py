import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the single-line version
orig_single = 'void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; int constrainedSpeed = constrain(speedPercent, -100, 100); uint8_t flags = STB_V2_MOVE_HAS_DISTANCE; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, distanceMm, abs(constrainedSpeed) * 10, 0, 0); motor.motionActive = distanceMm != 0; motor.busy = distanceMm != 0; motor.targetReached = false; motor.appliedSpeedPercent = constrainedSpeed; motor.timedMoveStopAtMs = 0UL; }'
new_single = 'void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; int motionSign = distanceMm < 0 ? -1 : 1; int constrainedSpeed = constrain(speedPercent, -100, 100); int commandedSpeed = abs(constrainedSpeed) * motionSign; uint8_t flags = STB_V2_MOVE_HAS_DISTANCE; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, abs(distanceMm), commandedSpeed * 10, 0, 0); motor.motionActive = distanceMm != 0; motor.busy = distanceMm != 0; motor.targetReached = false; motor.appliedSpeedPercent = commandedSpeed; motor.timedMoveStopAtMs = 0UL; }'

if orig_single in content:
    content = content.replace(orig_single, new_single)
    print("Replaced single-line version.")
else:
    print("Single-line version not found.")

# Replace the multi-line version
orig_multi = """void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) {',
    '  stbV2RuntimeTick();',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',
    '  uint8_t flags = STB_V2_MOVE_HAS_DISTANCE;',
    '  stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, distanceMm, abs(constrainedSpeed) * 10, 0, 0);',
    '  motor.motionActive = distanceMm != 0;',
    '  motor.busy = distanceMm != 0;',
    '  motor.targetReached = false;',
    '  motor.appliedSpeedPercent = constrainedSpeed;',
    '  motor.timedMoveStopAtMs = 0UL;',
    '}'"""

new_multi = """void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) {',
    '  stbV2RuntimeTick();',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  int motionSign = distanceMm < 0 ? -1 : 1;',
    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',
    '  int commandedSpeed = abs(constrainedSpeed) * motionSign;',
    '  uint8_t flags = STB_V2_MOVE_HAS_DISTANCE;',
    '  stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, abs(distanceMm), commandedSpeed * 10, 0, 0);',
    '  motor.motionActive = distanceMm != 0;',
    '  motor.busy = distanceMm != 0;',
    '  motor.targetReached = false;',
    '  motor.appliedSpeedPercent = commandedSpeed;',
    '  motor.timedMoveStopAtMs = 0UL;',
    '}'"""

# Note: The output from the python search script showed the multi-line missing `stbV2InitRuntime();` and `motor.timedMoveStopAtMs`.
# I'll use regex to catch all occurrences of the multi-line to be safe.
def multi_replacer(match):
    s = match.group(0)
    s = s.replace('int constrainedSpeed = constrain(speedPercent, -100, 100);', "int motionSign = distanceMm < 0 ? -1 : 1;',\n    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',\n    '  int commandedSpeed = abs(constrainedSpeed) * motionSign;")
    s = s.replace('flags, distanceMm, abs(constrainedSpeed) * 10', 'flags, abs(distanceMm), commandedSpeed * 10')
    s = s.replace('motor.appliedSpeedPercent = constrainedSpeed;', 'motor.appliedSpeedPercent = commandedSpeed;')
    return s

content = re.sub(r"'void stbV2MoveDistanceByIndex\(uint8_t motorIndex.*?\}'", multi_replacer, content, flags=re.DOTALL)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Patching complete.")
