import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Let's restore from a clean state and apply exactly what we need
# The issue with the generated code in `carga de bateria.txt` line 531:
# stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, distanceMm, abs(constrainedSpeed) * 10, 0, 0);
# When distanceMm is negative (turning backwards/opposite), distanceMm is sent as negative, but speed is sent as positive.
# For STBoard V2 motor protocol CMD_MOVE, distance should be absolute, and the speed must carry the sign!

def clean_replacer(match):
    # This matches the full definition of stbV2MoveDistanceByIndex (both single line and multi line versions)
    # We want to replace it entirely with our fixed logic.
    return match.group(0)

# But instead of parsing the messy string, let's just find and replace the buggy `stbV2SendFrame` inside `stbV2MoveDistanceByIndex`.
# Buggy code snippet to find:
# flags, distanceMm, abs(constrainedSpeed) * 10, 0, 0); motor.motionActive = distanceMm != 0;
# Fixed code snippet:
# flags, abs(distanceMm), (distanceMm < 0 ? -abs(constrainedSpeed) : abs(constrainedSpeed)) * 10, 0, 0); motor.motionActive = distanceMm != 0;

content = content.replace(
    'flags, distanceMm, abs(constrainedSpeed) * 10, 0, 0); motor.motionActive = distanceMm != 0;',
    'flags, abs(distanceMm), (distanceMm < 0 ? -abs(constrainedSpeed) : abs(constrainedSpeed)) * 10, 0, 0); motor.motionActive = distanceMm != 0;'
)

# And because my previous regex messed up the string, let's fix the duplication of `int motionSign = distanceMm < 0 ? -1 : 1;` that was introduced.
content = content.replace('int motionSign = distanceMm < 0 ? -1 : 1; int motionSign = distanceMm < 0 ? -1 : 1;', '')
content = content.replace('int commandedSpeed = abs(constrainedSpeed) * motionSign; int commandedSpeed = abs(constrainedSpeed) * motionSign;', '')


with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Patching complete.")
