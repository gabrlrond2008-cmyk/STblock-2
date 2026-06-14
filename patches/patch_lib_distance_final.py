import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Let's restore the broken multi-line string manually because git wasn't tracking node_modules
# Clean up the duplicated lines and broken logic we injected

content = content.replace(
    """void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; int motionSign = distanceMm < 0 ? -1 : 1; int motionSign = distanceMm < 0 ? -1 : 1;',
    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',
    '  int commandedSpeed = abs(constrainedSpeed) * motionSign; int commandedSpeed = abs(constrainedSpeed) * motionSign; uint8_t flags = STB_V2_MOVE_HAS_DISTANCE; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, abs(distanceMm), commandedSpeed * 10, 0, 0); motor.motionActive = distanceMm != 0; motor.busy = distanceMm != 0; motor.targetReached = false; motor.appliedSpeedPercent = commandedSpeed; motor.timedMoveStopAtMs = 0UL; }""",
    """void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; int motionSign = distanceMm < 0 ? -1 : 1; int constrainedSpeed = constrain(speedPercent, -100, 100); int commandedSpeed = abs(constrainedSpeed) * motionSign; uint8_t flags = STB_V2_MOVE_HAS_DISTANCE; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, abs(distanceMm), commandedSpeed * 10, 0, 0); motor.motionActive = distanceMm != 0; motor.busy = distanceMm != 0; motor.targetReached = false; motor.appliedSpeedPercent = commandedSpeed; motor.timedMoveStopAtMs = 0UL; }"""
)

# And applying the fix to the remaining unpatched instances:
content = content.replace(
    'flags, distanceMm, abs(constrainedSpeed) * 10, 0, 0); motor.motionActive = distanceMm != 0;',
    'flags, abs(distanceMm), (distanceMm < 0 ? -abs(constrainedSpeed) : abs(constrainedSpeed)) * 10, 0, 0); motor.motionActive = distanceMm != 0;'
)

# Fix any stray new_multi string if it got injected in a bad format
content = content.replace(
    "int motionSign = distanceMm < 0 ? -1 : 1;',\n    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',\n    '  int commandedSpeed = abs(constrainedSpeed) * motionSign;",
    "int motionSign = distanceMm < 0 ? -1 : 1;',\n    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',\n    '  int commandedSpeed = abs(constrainedSpeed) * motionSign;'"
)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Patching complete.")
