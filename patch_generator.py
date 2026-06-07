import os
import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

print(f"Reading {file_path}...")
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Reemplazar la declaración de los generadores
old_content = content
content = content.replace("Blockly.Arduino['arduino_stbv2", "Blockly.Arduino['stbv2")
content = content.replace('Blockly.Arduino["arduino_stbv2', 'Blockly.Arduino["stbv2')

if content != old_content:
    print("Modifications made. Writing back to file...")
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Done!")
else:
    print("No matches found for 'arduino_stbv2'.")
