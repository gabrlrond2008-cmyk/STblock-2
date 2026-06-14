import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the tiny syntax error: `int commandedSpeed = abs(constrainedSpeed) * motionSign;''` -> `int commandedSpeed = abs(constrainedSpeed) * motionSign;',`
content = content.replace("int commandedSpeed = abs(constrainedSpeed) * motionSign;''", "int commandedSpeed = abs(constrainedSpeed) * motionSign;',")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Patching complete.")
