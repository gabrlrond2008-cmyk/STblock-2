import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\custom-packages\openblock-vm\src\devices\stbBoardV2\stbBoardV2.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("    },\n    retrocederMotorPorTiempoGuardado", "    }\n    retrocederMotorPorTiempoGuardado")
content = content.replace("    },\n    avanzarMotorPorTiempoGuardado", "    }\n    avanzarMotorPorTiempoGuardado")
content = content.replace("    },\n    girarMotorPorValorGuardado", "    }\n    girarMotorPorValorGuardado")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Syntax error fixed.")
