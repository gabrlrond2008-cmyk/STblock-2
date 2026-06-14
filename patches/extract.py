import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\node_modules\openblock-gui\build\lib.min.js'

with open(file_path, 'r', encoding='utf-8') as f:
    c = f.read()

# Find the C++ generator for stbv2motores_avanzarMotorPorDistancia
match = re.search(r"Blockly\.Arduino\['stbv2motores_avanzarMotorPorDistancia'\]\s*=\s*function[\s\S]{0,300}", c)
if match:
    print("Found STBV2 generator:")
    print(match.group(0))
else:
    print('STBV2 generator not found')

