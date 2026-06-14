import re
import os

vm_file = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\custom-packages\openblock-vm\src\devices\stbBoardV2\stbBoardV2.js'

with open(vm_file, 'r', encoding='utf-8') as f:
    vm_content = f.read()

# We need to replace the `blocks: [...]` array under `id: 'stbv2motores'`.
# Since regex parsing of nested brackets is hard, let's use a simpler approach:
# We will match the start of `blocks: [` under `id: 'stbv2motores'`, and the `menus: {` that comes right after it.

blocks_replacement = """blocks: [
                    {
                        opcode: 'configurarMotores',
                        blockType: BlockType.COMMAND,
                        text: 'configurar motores tamaño de rueda [WHEEL_DIAMETER] cm rpm max [MAX_RPM] ancho entre ruedas [TRACK_WIDTH] cm',
                        arguments: {
                            WHEEL_DIAMETER: {type: ArgumentType.NUMBER, defaultValue: '6.5'},
                            MAX_RPM: {type: ArgumentType.NUMBER, defaultValue: '120'},
                            TRACK_WIDTH: {type: ArgumentType.NUMBER, defaultValue: '14'}
                        }
                    },
                    {
                        opcode: 'configurarMotorLado',
                        blockType: BlockType.COMMAND,
                        text: 'configurar motor [MOTOR] como [SIDE]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_SINGLE_MOTOR_MENU'},
                            SIDE: {type: ArgumentType.STRING, menu: 'STBV2_SIDE_MENU'}
                        }
                    },
                    {
                        opcode: 'definirVelocidadMotor',
                        blockType: BlockType.COMMAND,
                        text: 'definir velocidad motor [MOTOR] al [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '100'}
                        }
                    },
                    {
                        opcode: 'definirDireccionMotor',
                        blockType: BlockType.COMMAND,
                        text: 'definir direccion motor [MOTOR] [DIRECTION]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_SINGLE_MOTOR_MENU'},
                            DIRECTION: {type: ArgumentType.STRING, menu: 'STBV2_DIRECTION_MENU'}
                        }
                    },
                    {
                        opcode: 'avanzarMotor',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'girarMotor',
                        blockType: BlockType.COMMAND,
                        text: 'girar a la [SIDE]',
                        arguments: {
                            SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'}
                        }
                    },
                    {
                        opcode: 'retrocederMotor',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'detenerMotor',
                        blockType: BlockType.COMMAND,
                        text: 'detener motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_STOP_MENU'}
                        }
                    },
                    {
                        opcode: 'avanzarMotorPorDistanciaGuardada',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'}
                        }
                    },
                    {
                        opcode: 'girarMotorPorValorGuardado',
                        blockType: BlockType.COMMAND,
                        text: 'girar a la [SIDE] por [VALUE] [TURN_UNIT]',
                        arguments: {
                            SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                            TURN_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TURN_UNIT_MENU'}
                        }
                    },
                    {
                        opcode: 'retrocederMotorPorDistanciaGuardada',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR] por [VALUE] [DISTANCE_UNIT]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'}
                        }
                    },
                    {
                        opcode: 'avanzarMotorPorTiempoGuardado',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [TIME_UNIT]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                            TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                        }
                    },
                    {
                        opcode: 'retrocederMotorPorTiempoGuardado',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR] por [VALUE] [TIME_UNIT]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                            TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'}
                        }
                    },
                    {
                        opcode: 'avanzarMotorPorDistancia',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'girarMotorPorValor',
                        blockType: BlockType.COMMAND,
                        text: 'girar a la [SIDE] por [VALUE] [TURN_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                            TURN_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TURN_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'retrocederMotorPorDistancia',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'avanzarMotorPorTiempo',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [TIME_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                            TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'retrocederMotorPorTiempo',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR] por [VALUE] [TIME_UNIT] a velocidad [SPEED] %',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                            TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'avanzarMotorPorDistanciaSinEsperar',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] % sin esperar',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'girarMotorPorValorSinEsperar',
                        blockType: BlockType.COMMAND,
                        text: 'girar a la [SIDE] por [VALUE] [TURN_UNIT] a velocidad [SPEED] % sin esperar',
                        arguments: {
                            SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '90'},
                            TURN_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TURN_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'retrocederMotorPorDistanciaSinEsperar',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR] por [VALUE] [DISTANCE_UNIT] a velocidad [SPEED] % sin esperar',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '10'},
                            DISTANCE_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_DISTANCE_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'avanzarMotorPorTiempoSinEsperar',
                        blockType: BlockType.COMMAND,
                        text: 'avanzar motor [MOTOR] por [VALUE] [TIME_UNIT] a velocidad [SPEED] % sin esperar',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                            TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'retrocederMotorPorTiempoSinEsperar',
                        blockType: BlockType.COMMAND,
                        text: 'retroceder motor [MOTOR] por [VALUE] [TIME_UNIT] a velocidad [SPEED] % sin esperar',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: '2'},
                            TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU'},
                            SPEED: {type: ArgumentType.NUMBER, defaultValue: '80'}
                        }
                    },
                    {
                        opcode: 'avanzarHastaQue',
                        blockType: BlockType.LOOP,
                        branchCount: 1,
                        text: 'avanzar motor [MOTOR] hasta que [CONDITION]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            CONDITION: {type: ArgumentType.BOOLEAN}
                        }
                    },
                    {
                        opcode: 'girarHastaQue',
                        blockType: BlockType.LOOP,
                        branchCount: 1,
                        text: 'girar a la [SIDE] hasta que [CONDITION]',
                        arguments: {
                            SIDE: {type: ArgumentType.STRING, menu: 'STBV2_TURN_SIDE_MENU'},
                            CONDITION: {type: ArgumentType.BOOLEAN}
                        }
                    },
                    {
                        opcode: 'retrocederHastaQue',
                        blockType: BlockType.LOOP,
                        branchCount: 1,
                        text: 'retroceder motor [MOTOR] hasta que [CONDITION]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'},
                            CONDITION: {type: ArgumentType.BOOLEAN}
                        }
                    },
                    {
                        opcode: 'detenerSi',
                        blockType: BlockType.CONDITIONAL,
                        text: 'detener motor [MOTOR] si [CONDITION]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_STOP_MENU'},
                            CONDITION: {type: ArgumentType.BOOLEAN}
                        }
                    },
                    {
                        opcode: 'velocidadActualMotor',
                        blockType: BlockType.REPORTER,
                        text: 'velocidad actual de motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'motoresConfigurados',
                        blockType: BlockType.BOOLEAN,
                        text: 'motores configurados?'
                    },
                    {
                        opcode: 'velocidadGuardadaMotor',
                        blockType: BlockType.REPORTER,
                        text: 'velocidad guardada de motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'motorEnMovimiento',
                        blockType: BlockType.BOOLEAN,
                        text: 'motor [MOTOR] esta en movimiento?',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'encoderMotor',
                        blockType: BlockType.REPORTER,
                        text: 'encoder de motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'distanciaRecorridaMotor',
                        blockType: BlockType.REPORTER,
                        text: 'distancia recorrida motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'reiniciarDistanciaMotor',
                        blockType: BlockType.COMMAND,
                        text: 'reiniciar distancia de motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_STOP_MENU'}
                        }
                    },
                    {
                        opcode: 'configurarTrigger',
                        blockType: BlockType.COMMAND,
                        text: 'configurar trigger [TRIGGER] cuando sea [CONDITION] [THRESHOLD] detener [TARGET_MOTORS]',
                        arguments: {
                            TRIGGER: {type: ArgumentType.STRING, menu: 'STBV2_TRIGGER_MENU'},
                            CONDITION: {type: ArgumentType.STRING, menu: 'STBV2_TRIGGER_CONDITION_MENU'},
                            THRESHOLD: {type: ArgumentType.NUMBER, defaultValue: '500'},
                            TARGET_MOTORS: {type: ArgumentType.STRING, menu: 'STBV2_STOP_MENU'}
                        }
                    },
                    {
                        opcode: 'desactivarTrigger',
                        blockType: BlockType.COMMAND,
                        text: 'desactivar trigger [TRIGGER]',
                        arguments: {
                            TRIGGER: {type: ArgumentType.STRING, menu: 'STBV2_TRIGGER_MENU'}
                        }
                    },
                    {
                        opcode: 'desactivarTodosLosTriggers',
                        blockType: BlockType.COMMAND,
                        text: 'desactivar todos los triggers'
                    },
                    {
                        opcode: 'motivoParadaMotor',
                        blockType: BlockType.REPORTER,
                        text: 'motivo de parada de motor [MOTOR]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_MOTOR_MENU'}
                        }
                    },
                    {
                        opcode: 'codigoErrorNodo',
                        blockType: BlockType.REPORTER,
                        text: 'codigo de error [NODE]',
                        arguments: {
                            NODE: {type: ArgumentType.STRING, menu: 'STBV2_NODE_MENU'}
                        }
                    },
                    '---',
                    {
                        opcode: 'ajustarPID',
                        blockType: BlockType.COMMAND,
                        text: 'ajustar PID de [MOTOR] Kp [KP] Ki [KI] Kd [KD]',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_PID_MOTOR_MENU', defaultValue: 'ALL'},
                            KP: {type: ArgumentType.NUMBER, defaultValue: 2.4},
                            KI: {type: ArgumentType.NUMBER, defaultValue: 0.8},
                            KD: {type: ArgumentType.NUMBER, defaultValue: 0.03}
                        }
                    },
                    {
                        opcode: 'restaurarPID',
                        blockType: BlockType.COMMAND,
                        text: 'restaurar PID de [MOTOR] a valores por defecto',
                        arguments: {
                            MOTOR: {type: ArgumentType.STRING, menu: 'STBV2_PID_MOTOR_MENU', defaultValue: 'ALL'}
                        }
                    },
                    '---',
                    {
                        opcode: 'esperarSeguro',
                        blockType: BlockType.COMMAND,
                        text: 'esperar [VALUE] [TIME_UNIT] (mantiene motores)',
                        arguments: {
                            VALUE: {type: ArgumentType.NUMBER, defaultValue: 1},
                            TIME_UNIT: {type: ArgumentType.STRING, menu: 'STBV2_TIME_UNIT_MENU', defaultValue: 'SECONDS'}
                        }
                    }
                ]"""

import re
vm_content = re.sub(r"blocks:\s*\[[\s\S]*?\]\s*,\s*menus:\s*\{", blocks_replacement + ",\n                menus: {", vm_content, 1)

# Ensure the JS functions exist for the new blocks:
def add_func(func_name):
    global vm_content
    if func_name + " ()" not in vm_content and func_name + "()" not in vm_content:
        vm_content = re.sub(
            r"retrocederMotorPorDistanciaGuardada\s*\(\)\s*\{[^\}]*\}",
            lambda m: m.group(0) + f",\n    {func_name} () {{\n        return Promise.resolve();\n    }}",
            vm_content
        )

add_func("girarMotorPorValorGuardado")
add_func("avanzarMotorPorTiempoGuardado")
add_func("retrocederMotorPorTiempoGuardado")

with open(vm_file, 'w', encoding='utf-8') as f:
    f.write(vm_content)
print("VM file reordered.")

# Now for the generator file
blocks_file = r'c:\Users\bello\Downloads\openblock-desktop-main\openblock-desktop-main\custom-packages\openblock-blocks\generators\arduino\arduino.js'
with open(blocks_file, 'r', encoding='utf-8') as f:
    blocks_content = f.read()

# Add generators for the new guardado blocks if they don't exist
gen_girar = """Blockly.Arduino['stbv2motores_girarMotorPorValorGuardado'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  var code = 'stbV2TurnByAmount("' + side + '", ' + value + ', "' + turnUnit + '", stbV2GetStoredSpeedPercent("MOTION"));\\n';
  return code;
};"""

gen_avanzar_tiempo = """Blockly.Arduino['stbv2motores_avanzarMotorPorTiempoGuardado'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '2';
  var duration = timeUnit === 'SECONDS' ? '(' + value + ') * 1000' : value;
  var code = 'stbV2MoveForDurationBlocking("' + motor + '", stbV2GetStoredSpeedPercent("' + motor + '"), ' + duration + ');\\n';
  return code;
};"""

gen_retroceder_tiempo = """Blockly.Arduino['stbv2motores_retrocederMotorPorTiempoGuardado'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '2';
  var duration = timeUnit === 'SECONDS' ? '(' + value + ') * 1000' : value;
  var code = 'stbV2MoveForDurationBlocking("' + motor + '", -stbV2GetStoredSpeedPercent("' + motor + '"), ' + duration + ');\\n';
  return code;
};"""

if "stbv2motores_girarMotorPorValorGuardado" not in blocks_content:
    blocks_content += "\n\n" + gen_girar
if "stbv2motores_avanzarMotorPorTiempoGuardado" not in blocks_content:
    blocks_content += "\n\n" + gen_avanzar_tiempo
if "stbv2motores_retrocederMotorPorTiempoGuardado" not in blocks_content:
    blocks_content += "\n\n" + gen_retroceder_tiempo

with open(blocks_file, 'w', encoding='utf-8') as f:
    f.write(blocks_content)

print("Generator file patched.")
