import re
import os

file_path = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\custom-packages\openblock-blocks\generators\arduino\arduino.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

bad_str = "function ensureStbV2MegaBase() {"
good_str = """let _stb_v2_ensuring_all = false;
function ensureStbV2MegaBase() {
  if (!_stb_v2_ensuring_all) {
      _stb_v2_ensuring_all = true;
      ensureStbV2MegaTurnHelpers();
      ensureStbV2MegaTriggerHelpers();
      ensureStbV2MegaStatusHelpers();
      _stb_v2_ensuring_all = false;
  }"""

if "let _stb_v2_ensuring_all" not in content:
    content = content.replace(bad_str, good_str)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Patched ensureStbV2MegaBase successfully.")
else:
    print("Already patched.")
