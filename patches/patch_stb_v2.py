import os
import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Patch scrub_ to not indent the new HAT block and allow control_forever to wrap loop()
if '"event_whenarduinobegin"===a.getRootBlock().type' in content:
    content = content.replace(
        '"event_whenarduinobegin"===a.getRootBlock().type',
        '("event_whenarduinobegin"===a.getRootBlock().type||"stbBoardV2_initBootScreen"===a.getRootBlock().type)'
    )
else:
    print("WARNING: Could not find 'event_whenarduinobegin' in getRootBlock().type check.")

# 2. Patch toolbox XML for event_whenarduinobegin to hide it dynamically
# return a&&b&&!c.info.hideFromPalette
content = re.sub(
    r'return ([a-zA-Z0-9_]+)&&([a-zA-Z0-9_]+)&&!([a-zA-Z0-9_]+)\.info\.hideFromPalette;',
    r'return \1&&\2&&!\3.info.hideFromPalette&&!(\3.type==="event_whenarduinobegin"&&this.getEditingTarget&&this.getEditingTarget().getCustomState("OpenBlockDevice")==="stbBoardV2");',
    content
)

# 3. Patch generator prefix for STBoard V2 blocks
if "Blockly.Arduino['arduino_stbv2" in content or 'Blockly.Arduino["arduino_stbv2' in content:
    content = content.replace("Blockly.Arduino['arduino_stbv2", "Blockly.Arduino['stbv2")
    content = content.replace('Blockly.Arduino["arduino_stbv2', 'Blockly.Arduino["stbv2')
    print("Patched generator prefix 'arduino_stbv2' to 'stbv2'")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully patched lib.min.js for desktop app.")
