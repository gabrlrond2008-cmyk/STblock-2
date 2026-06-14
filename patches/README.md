# Parches — STBlock Desktop

Este directorio contiene scripts Python one-shot usados durante el desarrollo para
modificar archivos fuente y/o compilados del proyecto. **No deben ejecutarse de nuevo**
a menos que se entienda exactamente qué hacen, pues podrían corromper archivos.

---

## Estado: APLICADOS (legacy)

| Script | Target | Propósito | Estado |
|--------|--------|-----------|--------|
| `patch_arduino_helpers.py` | `openblock-blocks/generators/arduino/arduino.js` | Agrega `ensureStbV2MegaBase()` con helpers de turn/trigger/status | APLICADO |
| `patch_custom_packages.py` | VM + Blocks | Parche completo: duplica bloques `avanzar*` como `retroceder*`, arregla bug de distancia/speed en `stbV2MoveDistanceByIndex` | APLICADO |
| `patch_lib_distance.py` | `lib.min.js` | Primer fix de `stbV2MoveDistanceByIndex` (motionSign, commandedSpeed) | OBSOLETO (reemplazado por estructura custom-packages) |
| `patch_lib_distance2.py` | `lib.min.js` | Fix alternativo de `stbV2SendFrame` con abs(distanceMm) | OBSOLETO |
| `patch_lib_distance_final.py` | `lib.min.js` | Limpieza de líneas duplicadas en lib.min.js | OBSOLETO |
| `patch_lib_distance_final2.py` | `lib.min.js` | Fix de syntax error en lib.min.js | OBSOLETO |
| `patch_retroceder.py` | `lib.min.js` | Inyecta bloques `retrocederMotorPorDistancia/Tiempo` en UI y generadores C++ | OBSOLETO |
| `patch_retroceder2.py` | `lib.min.js` | Variantes restantes de `retroceder*` + `retrocederMotor` | OBSOLETO |
| `patch_stb_v2.py` | `lib.min.js` | Extiende `event_whenarduinobegin` para stbBoardV2, renombra prefijo generador | OBSOLETO |
| `fix_structure.py` | `stbBoardV2.js` | Agrega HAT blocks (`whenArduinoBegin`, `initBootScreen`) antes de categoría motores | APLICADO |
| `fix_syntax.py` | `arduino.js` | Corrige operador de concatenación faltante tras valor negado | APLICADO |
| `fix_syntax2.py` | `stbBoardV2.js` | Elimina trailing commas antes de function definitions | APLICADO |
| `extract.py` | `lib.min.js` | Herramienta de debugging: extrae generador C++ de `stbv2motores_avanzarMotorPorDistancia` | DEBUG |
| `reorder_blocks.py` | `stbBoardV2.js` + `arduino.js` | Reordena y expande el array `blocks` de stbv2motores (37 bloques). Agrega dummy functions y generadores C++ | APLICADO |

---

## Notas

- Los scripts marcados como **OBSOLETO** modificaban `lib.min.js` (el bundle compilado de openblock-gui).
  Desde que se introdujo el sistema `custom-packages/`, las modificaciones se hacen directamente sobre
  los archivos fuente JSX/JS, por lo que esos parches ya no son necesarios.
- Los scripts marcados como **APLICADO** ya fueron ejecutados y sus cambios están reflejados
  en los archivos dentro de `custom-packages/`.
- **No ejecutar ningún script sin antes verificar que el target coincide con la estructura actual del proyecto.**
