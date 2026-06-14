import re

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\custom-packages\openblock-blocks\generators\arduino\arduino.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the syntax error:
# It's currently: `stbV2DistanceValueToMm(-(' + value + ')', "' + distanceUnit + '")`
# But it's missing the concatenation `+` before `", "'`.
# Actually, the original was: `stbV2DistanceValueToMm(' + value + ', "' + distanceUnit + '")`
# The bad replacement created: `stbV2DistanceValueToMm(-(' + value + ')', "`
# Let's fix it by searching for `) ', "` and replacing with `), "`
content = content.replace(")', \"'", "), \"'")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Syntax error fixed.")
