/**
 * Visual Blocks Language
 *
 * Copyright 2020 openblock.cc.
 * https://github.com/openblockcc/openblock-blocks
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
'use strict';

goog.provide('Blockly.Arduino.arduino');

goog.require('Blockly.Arduino');


Blockly.Arduino['arduino_pin_setPinMode'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || '0';
  var arg1 = block.getFieldValue('MODE') || 'INPUT';
  var code = "pinMode(" + arg0 + ", " + arg1 + ");\n";
  return code;
};

Blockly.Arduino['arduino_pin_setDigitalOutput'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || '0';
  var arg1 = Blockly.Arduino.valueToCode(block, 'LEVEL', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'LOW';
  var code = "digitalWrite(" + arg0 + ", " + arg1 + ");\n";
  return code;
};

Blockly.Arduino['arduino_pin_menu_level'] = function(block) {
  var code = block.getFieldValue('level') || 'LOW';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_pin_setPwmOutput'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || '0';
  var arg1 = Blockly.Arduino.valueToCode(block, 'OUT', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 0;
  var code = "analogWrite(" + arg0 + ", " + arg1 + ");\n";
  return code;
};

Blockly.Arduino['arduino_pin_readDigitalPin'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || '0';
  var code = "digitalRead(" + arg0 + ")";
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_pin_readAnalogPin'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  var code = "analogRead(" + arg0 + ")";
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

function ensureOpenBlockCooperativeDelay() {
  Blockly.Arduino.definitions_['definitions_openblock_cooperative_delay'] = [
    'void stbV2RuntimeTick(void) __attribute__((weak));',
    'void openBlockCooperativeDelay(unsigned long durationMs) {',
    '  unsigned long startMs = millis();',
    '  while (millis() - startMs < durationMs) {',
    '    if (stbV2RuntimeTick) {',
    '      stbV2RuntimeTick();',
    '    }',
    '    unsigned long elapsedMs = millis() - startMs;',
    '    unsigned long remainingMs = durationMs > elapsedMs ? (durationMs - elapsedMs) : 0UL;',
    '    delay(remainingMs > 2UL ? 2UL : 1UL);',
    '  }',
    '}'
  ].join('\n');
}

function ensureServoDefinitionForPin(pin) {
  ensureOpenBlockCooperativeDelay();
  var suffix = String(pin).replace(/[^A-Za-z0-9_]/g, '_');
  Blockly.Arduino.includes_['include_servo'] = '#include <Servo.h>';
  Blockly.Arduino.definitions_['definitions_servo_' + suffix] = [
    'Servo servo_' + suffix + ';',
    'int servo_' + suffix + '_angle = 90;',
    'int servo_' + suffix + '_pulse = 1500;',
    'int servo_' + suffix + '_min = 544;',
    'int servo_' + suffix + '_max = 2400;',
    'bool servo_' + suffix + '_attached = false;',
    'void servoAttach_' + suffix + '(int minUs, int maxUs) {',
    '  if (minUs < 100) minUs = 544;',
    '  if (maxUs <= minUs) maxUs = 2400;',
    '  servo_' + suffix + '_min = minUs;',
    '  servo_' + suffix + '_max = maxUs;',
    '  if (servo_' + suffix + '_attached) {',
    '    servo_' + suffix + '.detach();',
    '  }',
    '  servo_' + suffix + '.attach(' + pin + ', servo_' + suffix + '_min, servo_' + suffix + '_max);',
    '  servo_' + suffix + '_attached = true;',
    '}',
    'void servoEnsure_' + suffix + '() {',
    '  if (!servo_' + suffix + '_attached) {',
    '    servoAttach_' + suffix + '(servo_' + suffix + '_min, servo_' + suffix + '_max);',
    '  }',
    '}',
    'void servoWriteAngle_' + suffix + '(int angle) {',
    '  servoEnsure_' + suffix + '();',
    '  servo_' + suffix + '_angle = constrain(angle, 0, 180);',
    '  servo_' + suffix + '.write(servo_' + suffix + '_angle);',
    '  servo_' + suffix + '_pulse = map(servo_' + suffix + '_angle, 0, 180, servo_' + suffix + '_min, servo_' + suffix + '_max);',
    '}',
    'void servoWritePulse_' + suffix + '(int pulseUs) {',
    '  servoEnsure_' + suffix + '();',
    '  servo_' + suffix + '_pulse = constrain(pulseUs, servo_' + suffix + '_min, servo_' + suffix + '_max);',
    '  servo_' + suffix + '.writeMicroseconds(servo_' + suffix + '_pulse);',
    '  servo_' + suffix + '_angle = map(servo_' + suffix + '_pulse, servo_' + suffix + '_min, servo_' + suffix + '_max, 0, 180);',
    '}',
    'void servoWriteContinuous_' + suffix + '(int speedPercent) {',
    '  servoEnsure_' + suffix + '();',
    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',
    '  servo_' + suffix + '_pulse = map(constrainedSpeed, -100, 100, servo_' + suffix + '_min, servo_' + suffix + '_max);',
    '  servo_' + suffix + '.writeMicroseconds(servo_' + suffix + '_pulse);',
    '}',
    'void servoCenter_' + suffix + '() {',
    '  servoWriteAngle_' + suffix + '(90);',
    '}',
    'void servoStopContinuous_' + suffix + '() {',
    '  servoWritePulse_' + suffix + '(1500);',
    '}',
    'void servoMoveSmooth_' + suffix + '(int targetAngle, unsigned long durationMs) {',
    '  servoEnsure_' + suffix + '();',
    '  int startAngle = servo_' + suffix + '_angle;',
    '  int finalAngle = constrain(targetAngle, 0, 180);',
    '  if (durationMs == 0) {',
    '    servoWriteAngle_' + suffix + '(finalAngle);',
    '    return;',
    '  }',
    '  int delta = finalAngle - startAngle;',
    '  int steps = abs(delta);',
    '  if (steps == 0) {',
    '    servoWriteAngle_' + suffix + '(finalAngle);',
    '    return;',
    '  }',
    '  unsigned long stepDelay = durationMs / static_cast<unsigned long>(steps);',
    '  if (stepDelay == 0) {',
    '    stepDelay = 1;',
    '  }',
    '  int direction = delta > 0 ? 1 : -1;',
    '  for (int current = startAngle; current != finalAngle; current += direction) {',
    '    servoWriteAngle_' + suffix + '(current);',
    '    openBlockCooperativeDelay(stepDelay);',
    '  }',
    '  servoWriteAngle_' + suffix + '(finalAngle);',
    '}',
    'void servoDetach_' + suffix + '() {',
    '  if (servo_' + suffix + '_attached) {',
    '    servo_' + suffix + '.detach();',
    '    servo_' + suffix + '_attached = false;',
    '  }',
    '}'
  ].join('\n');
}

function stbV2ServoPinForPort(portValue) {
  switch (String(portValue)) {
    case '2': return '46';
    case '3': return '45';
    case '4': return '9';
    case '5': return '8';
    case '7': return '4';
    case '8': return '5';
    case '9': return '6';
    case '10': return '7';
    default: return '21';
  }
}

Blockly.Arduino['arduino_pin_setServoOutput'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  var arg1 = Blockly.Arduino.valueToCode(block, 'OUT', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 0;
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  var code = 'servoWriteAngle_' + suffix + '(' + arg1 + ');\n';
  return code;
};

Blockly.Arduino['stbv2puertos_moverServoPuerto'] = function(block) {
  var port = block.getFieldValue('PORT') || '2';
  var angle = Blockly.Arduino.valueToCode(block, 'ANGLE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  var pin = stbV2ServoPinForPort(port);
  if (!pin) {
    return '// Puerto sin soporte para servo: ' + String(port) + '\n';
  }
  ensureServoDefinitionForPin(pin);
  var suffix = String(pin).replace(/[^A-Za-z0-9_]/g, '_');
  return 'servoWriteAngle_' + suffix + '(' + angle + ');\n';
};

Blockly.Arduino['stbv2puertos_moverServoPuertoPorPulsos'] = function(block) {
  var port = block.getFieldValue('PORT') || '2';
  var pulse = Blockly.Arduino.valueToCode(block, 'PULSE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1500';
  var pin = stbV2ServoPinForPort(port);
  if (!pin) {
    return '// Puerto sin soporte para servo: ' + String(port) + '\n';
  }
  ensureServoDefinitionForPin(pin);
  var suffix = String(pin).replace(/[^A-Za-z0-9_]/g, '_');
  return 'servoWritePulse_' + suffix + '(' + pulse + ');\n';
};

Blockly.Arduino['stbv2puertos_desconectarServoPuerto'] = function(block) {
  var port = block.getFieldValue('PORT') || '2';
  var pin = stbV2ServoPinForPort(port);
  if (!pin) {
    return '// Puerto sin soporte para servo: ' + String(port) + '\n';
  }
  ensureServoDefinitionForPin(pin);
  var suffix = String(pin).replace(/[^A-Za-z0-9_]/g, '_');
  return 'servoDetach_' + suffix + '();\n';
};

Blockly.Arduino['stbv2puertos_moverServoPuertoSuavemente'] = function(block) {
  var port = block.getFieldValue('PORT') || '2';
  var angle = Blockly.Arduino.valueToCode(block, 'ANGLE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1000';
  var pin = stbV2ServoPinForPort(port);
  if (!pin) {
    return '// Puerto sin soporte para servo: ' + String(port) + '\n';
  }
  ensureServoDefinitionForPin(pin);
  var suffix = String(pin).replace(/[^A-Za-z0-9_]/g, '_');
  return 'servoMoveSmooth_' + suffix + '(' + angle + ', ' + time + ');\n';
};

Blockly.Arduino['arduino_pin_attachServo'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  var minUs = Blockly.Arduino.valueToCode(block, 'MIN_US', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '544';
  var maxUs = Blockly.Arduino.valueToCode(block, 'MAX_US', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '2400';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  var code = 'servoAttach_' + suffix + '(' + minUs + ', ' + maxUs + ');\n';
  return code;
};

Blockly.Arduino['arduino_pin_setServoPulseOutput'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  var arg1 = Blockly.Arduino.valueToCode(block, 'OUT', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1500';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  var code = 'servoWritePulse_' + suffix + '(' + arg1 + ');\n';
  return code;
};

Blockly.Arduino['arduino_pin_setContinuousServoSpeed'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  var arg1 = Blockly.Arduino.valueToCode(block, 'OUT', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  var code = 'servoWriteContinuous_' + suffix + '(' + arg1 + ');\n';
  return code;
};

Blockly.Arduino['arduino_pin_detachServo'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  var code = 'servoDetach_' + suffix + '();\n';
  return code;
};

Blockly.Arduino['arduino_pin_readServoAngle'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  var code = 'servo_' + suffix + '_angle';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_pin_readServoPulse'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  var code = 'servo_' + suffix + '_pulse';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_pin_centerServo'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  return 'servoCenter_' + suffix + '();\n';
};

Blockly.Arduino['arduino_pin_stopContinuousServo'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  return 'servoStopContinuous_' + suffix + '();\n';
};

Blockly.Arduino['arduino_pin_moveServoSmooth'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  var arg1 = Blockly.Arduino.valueToCode(block, 'OUT', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  var arg2 = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1000';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  return 'servoMoveSmooth_' + suffix + '(' + arg1 + ', ' + arg2 + ');\n';
};

Blockly.Arduino['arduino_pin_isServoAttached'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || 'A1';
  ensureServoDefinitionForPin(arg0);
  var suffix = String(arg0).replace(/[^A-Za-z0-9_]/g, '_');
  return ['servo_' + suffix + '_attached', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_pin_attachInterrupt'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || '2';
  var arg1 = block.getFieldValue('MODE') || 'RISING';

  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);

  Blockly.Arduino.definitions_['definitions_ISR_' + arg1 + arg0] =
    'void ISR_' + arg1 + '_' + arg0 + '() {\n' + branch + '}';

  var code = 'attachInterrupt(digitalPinToInterrupt(' + arg0 + '), ISR_' + arg1 + '_' + arg0 + ', ' + arg1 + ');\n';
  return code;
};

Blockly.Arduino['arduino_pin_detachInterrupt'] = function(block) {
  var arg0 = block.getFieldValue('PIN') || '2';

  var code = 'detachInterrupt(digitalPinToInterrupt(' + arg0 + '));\n';
  return code;
};

Blockly.Arduino['arduino_serial_serialBegin'] = function(block) {
  var arg0 = block.getFieldValue('VALUE') || '9600';

  var code = 'Serial.begin(' + arg0 + ');\n';
  return code;
};

Blockly.Arduino['arduino_serial_serialPrint'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '';
  var eol = block.getFieldValue('EOL') || 'warp';
  var code = '';
  if (eol === 'warp') {
    code = 'Serial.println(' + arg0 + ');\n';
  } else {
    code = 'Serial.print(' + arg0 + ');\n';
  }
  return code;
};

Blockly.Arduino['arduino_serial_serialAvailable'] = function() {
  var code = 'Serial.available()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};


Blockly.Arduino['arduino_serial_serialReadData'] = function() {
  var code = 'Serial.read()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_serial_multiSerialBegin'] = function(block) {
  var arg0 = block.getFieldValue('NO') || '0';
  var arg1 = block.getFieldValue('VALUE') || '9600';

  var code;
  if(arg0 === '0')
  {
    arg0 = '';
  }
  code = 'Serial' + arg0 + '.begin(' + arg1 + ');\n';
  return code;
};

Blockly.Arduino['arduino_serial_multiSerialPrint'] = function(block) {
  var arg0 = block.getFieldValue('NO') || '0';
  var arg1 = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '';
  var eol = block.getFieldValue('EOL') || 'warp';

  var code;
  if(arg0 === '0')
  {
    arg0 = '';
  }
  if (eol === 'warp') {
    code = 'Serial' + arg0 + '.println(' + arg1 + ');\n';
  } else {
    code = 'Serial' + arg0 + '.print(' + arg1 + ');\n';
  }
  return code;
};

Blockly.Arduino['arduino_serial_multiSerialAvailable'] = function(block) {
  var arg0 = block.getFieldValue('NO') || '0';
  var code;
  if(arg0 === '0')
  {
    arg0 = '';
  }

  var code = 'Serial' + arg0 + '.available()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};


Blockly.Arduino['arduino_serial_multiSerialReadAByte'] = function(block) {
  var arg0 = block.getFieldValue('NO') || '0';
  var code;
  if(arg0 === '0')
  {
    arg0 = '';
  }

  var code = 'Serial' + arg0 + '.read()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_data_dataMap'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 0;
  var arg1 = Blockly.Arduino.valueToCode(block, 'ARG0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 1;
  var arg2 = Blockly.Arduino.valueToCode(block, 'ARG1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 100;
  var arg3 = Blockly.Arduino.valueToCode(block, 'ARG2', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 1;
  var arg4 = Blockly.Arduino.valueToCode(block, 'ARG3', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 1000;

  var code = 'map(' + arg0 + ', ' + arg1 + ', ' + arg2 + ', ' + arg3 + ', ' + arg4 + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_data_dataConstrain'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 0;
  var arg1 = Blockly.Arduino.valueToCode(block, 'ARG0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 1;
  var arg2 = Blockly.Arduino.valueToCode(block, 'ARG1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 100;

  var code = 'constrain(' + arg0 + ', ' + arg1 + ', ' + arg2 + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_data_dataConvert'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 0;
  var arg1 = block.getFieldValue('TYPE') || 'INTEGER';

  var code;

  switch(arg1) {
    case 'INTEGER':
      code = 'String(' + arg0 + ').toInt()';
      break;
    case 'DECIMAL':
      code = 'String(' + arg0 + ').toFloat()';
      break;
    case 'STRING':
      code = 'String(' + arg0 + ')';
      break;
  }

  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_data_dataConvertASCIICharacter'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  var code = 'String(char(' + arg0 + '))';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_data_dataConvertASCIINumber'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  var code = 'toascii(String(' + arg0 + ')[0])';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_display_showImage'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  Blockly.Arduino.includes_['include_arduino_led_matrix'] = '#include <Arduino_LED_Matrix.h>';
  Blockly.Arduino.definitions_['definitions_arduino_led_matrix'] = "ArduinoLEDMatrix matrix;";
  Blockly.Arduino.setups_['setups_matrix_begin'] = "matrix.begin();";

  var hexArray = arg0.match(/.{32}/g).map(function(bin) {
    return "0x" + parseInt(bin, 2).toString(16).padStart(8, '0');
  });

  var code = 'matrix.loadFrame((const uint32_t[]){ ' + hexArray[0] + ', ' + hexArray[1] + ', ' + hexArray[2] + ' });\n';
  return code;
};

Blockly.Arduino['arduino_display_showImageUntil'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var arg1 = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  Blockly.Arduino.includes_['include_arduino_led_matrix'] = '#include <Arduino_LED_Matrix.h>';
  Blockly.Arduino.definitions_['definitions_arduino_led_matrix'] = "ArduinoLEDMatrix matrix;";
  Blockly.Arduino.setups_['setups_matrix_begin'] = "matrix.begin();";

  var hexArray = arg0.match(/.{32}/g).map(function(bin) {
    return "0x" + parseInt(bin, 2).toString(16).padStart(8, '0');
  });

  var code = 'matrix.loadFrame((const uint32_t[]){ ' + hexArray[0] + ', ' + hexArray[1] + ', ' + hexArray[2] +
    ' });\ndelay(' + arg1 + ' * 1000);\nmatrix.clear();\n';
  return code;
};

Blockly.Arduino['arduino_display_showUntilScrollDone'] = function(block) {
  var arg0 = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  Blockly.Arduino.includes_['include_arduino_graphics'] = '#include <ArduinoGraphics.h>';
  Blockly.Arduino.includes_['include_arduino_led_matrix'] = '#include <Arduino_LED_Matrix.h>';
  Blockly.Arduino.definitions_['definitions_arduino_led_matrix'] = "ArduinoLEDMatrix matrix;";
  Blockly.Arduino.setups_['setups_matrix_begin'] = "matrix.begin();";
  Blockly.Arduino.setups_['setups_matrix_text_font'] = "matrix.textFont(Font_4x6);";
  Blockly.Arduino.setups_['setups_matrix_text_pos'] = "matrix.beginText(0, 1, 0xFFFFFF);";
  Blockly.Arduino.setups_['setups_matrix_text_speed'] = "matrix.textScrollSpeed(100);";

  var code = 'matrix.println((const char[]){' + arg0 + '});\nmatrix.endText(SCROLL_LEFT);\n';
  return code;
};

Blockly.Arduino['arduino_display_clearDisplay'] = function() {
  Blockly.Arduino.includes_['include_arduino_led_matrix'] = '#include <Arduino_LED_Matrix.h>';
  Blockly.Arduino.definitions_['definitions_arduino_led_matrix'] = "ArduinoLEDMatrix matrix;";
  Blockly.Arduino.setups_['setups_matrix_begin'] = "matrix.begin();";

  var code = 'matrix.clear();\n';
  return code;
};

Blockly.Arduino['arduino_display_lightPixelAt'] = function(block) {
  var sta = block.getFieldValue('STATE');
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  Blockly.Arduino.includes_['include_arduino_led_matrix'] = '#include <Arduino_LED_Matrix.h>';
  Blockly.Arduino.definitions_['definitions_arduino_led_matrix'] = "ArduinoLEDMatrix matrix;";
  Blockly.Arduino.definitions_['definitions_arduino_led_matrix_frame'] = "byte frame[8][12] = { 0 };";
  Blockly.Arduino.setups_['setups_matrix_begin'] = "matrix.begin();";

  var code = 'frame[' + x + '][' + y + '] = ' + sta + ';\nmatrix.renderBitmap(frame, 8, 12);\n';
  return code;
};

function ensureSTBExtensionRuntime() {
  Blockly.Arduino.definitions_['stb_extension_motor_runtime'] = [
    'struct STBExtMotorConfig {',
    '  float wheelDiameterCm;',
    '  float maxRpm;',
    '  float trackWidthCm;',
    '  bool configured;',
    '};',
    '',
    'struct STBExtMotorState {',
    '  int lastSpeedPercent;',
    '  volatile long encoderTicks;',
    '  float distanceCm;',
    '};',
    '',
    'struct STBExtTriggerConfig {',
    '  bool enabled;',
    '  uint8_t pin;',
    '  bool greaterThan;',
    '  int threshold;',
    '  uint8_t targetMask;',
    '};',
    '',
    'const uint8_t STB_EXT_A1_IN1 = 6;',
    'const uint8_t STB_EXT_A1_IN2 = 9;',
    'const uint8_t STB_EXT_A2_IN1 = 10;',
    'const uint8_t STB_EXT_A2_IN2 = 11;',
    'const uint8_t STB_EXT_A1_ENC_A = 2;',
    'const uint8_t STB_EXT_A1_ENC_B = 3;',
    'const uint8_t STB_EXT_A2_ENC_A = 4;',
    'const uint8_t STB_EXT_A2_ENC_B = 5;',
    'const uint8_t STB_EXT_TRIGGER_0 = A0;',
    'const uint8_t STB_EXT_TRIGGER_1 = A1;',
    'const float STB_EXT_DEFAULT_WHEEL_DIAMETER_CM = 6.5f;',
    'const float STB_EXT_DEFAULT_MAX_RPM = 120.0f;',
    'const float STB_EXT_DEFAULT_TRACK_WIDTH_CM = 14.0f;',
    'const float STB_EXT_PULSES_PER_REV = 4320.0f;',
    '',
    'STBExtMotorConfig stbExtMotorConfig = {',
    '  STB_EXT_DEFAULT_WHEEL_DIAMETER_CM,',
    '  STB_EXT_DEFAULT_MAX_RPM,',
    '  STB_EXT_DEFAULT_TRACK_WIDTH_CM,',
    '  false',
    '};',
    '',
    'STBExtMotorState stbExtMotorA1 = {0, 0, 0.0f};',
    'STBExtMotorState stbExtMotorA2 = {0, 0, 0.0f};',
    'STBExtTriggerConfig stbExtTriggers[2] = {',
    '  {false, STB_EXT_TRIGGER_0, true, 500, 3},',
    '  {false, STB_EXT_TRIGGER_1, true, 500, 3}',
    '};',
    'bool stbExtInvertA1 = false;',
    'bool stbExtInvertA2 = false;',
    'volatile uint8_t stbExtPrevA1EncAB = 0;',
    'volatile uint8_t stbExtPrevA2EncAB = 0;',
    '',
    'float stbExtWheelCircumferenceCm() {',
    '  return 3.1415926f * stbExtMotorConfig.wheelDiameterCm;',
    '}',
    '',
    'float stbExtTicksPerCm() {',
    '  return STB_EXT_PULSES_PER_REV / stbExtWheelCircumferenceCm();',
    '}',
    '',
    'void stbExtConfigMotors(float wheelDiameterCm, float maxRpm, float trackWidthCm) {',
    '  stbExtMotorConfig.wheelDiameterCm = wheelDiameterCm > 0 ? wheelDiameterCm : STB_EXT_DEFAULT_WHEEL_DIAMETER_CM;',
    '  stbExtMotorConfig.maxRpm = maxRpm > 0 ? maxRpm : STB_EXT_DEFAULT_MAX_RPM;',
    '  stbExtMotorConfig.trackWidthCm = trackWidthCm > 0 ? trackWidthCm : STB_EXT_DEFAULT_TRACK_WIDTH_CM;',
    '  stbExtMotorConfig.configured = true;',
    '  stbExtMotorA1.lastSpeedPercent = 0;',
    '  stbExtMotorA2.lastSpeedPercent = 0;',
    '  stbExtInvertA1 = false;',
    '  stbExtInvertA2 = false;',
    '  stbExtTriggers[0].enabled = false;',
    '  stbExtTriggers[1].enabled = false;',
    '}',
    '',
    'int stbExtClampSpeedPercent(int speedPercent) {',
    '  return constrain(speedPercent, -100, 100);',
    '}',
    '',
    'uint8_t stbExtMotorMaskFromName(const String& motor) {',
    '  if (motor == "A1") {',
    '    return 1;',
    '  }',
    '  if (motor == "A2") {',
    '    return 2;',
    '  }',
    '  return 3;',
    '}',
    '',
    'float stbExtTicksToCm(long ticks) {',
    '  return ticks / stbExtTicksPerCm();',
    '}',
    '',
    'float stbExtDistanceValueToTicks(float value, const String& unit) {',
    '  float magnitude = value < 0 ? -value : value;',
    '  if (unit == "CM") {',
    '    return magnitude * stbExtTicksPerCm();',
    '  }',
    '  if (unit == "ROTATIONS") {',
    '    return magnitude * STB_EXT_PULSES_PER_REV;',
    '  }',
    '  return (magnitude / 360.0f) * STB_EXT_PULSES_PER_REV;',
    '}',
    '',
    'float stbExtTurnValueToTicks(float value, const String& unit) {',
    '  float magnitude = value < 0 ? -value : value;',
    '  if (unit == "ROTATIONS") {',
    '    return magnitude * STB_EXT_PULSES_PER_REV;',
    '  }',
    '  float arcCm = 3.1415926f * stbExtMotorConfig.trackWidthCm * (magnitude / 360.0f);',
    '  return arcCm * stbExtTicksPerCm();',
    '}',
    '',
    'int stbExtApplyDirection(int speedPercent, bool inverted) {',
    '  return inverted ? -speedPercent : speedPercent;',
    '}',
    '',
    'uint8_t stbExtReadEncoderAB(uint8_t pinA, uint8_t pinB) {',
    '  return static_cast<uint8_t>((digitalRead(pinA) << 1) | digitalRead(pinB));',
    '}',
    '',
    'int8_t stbExtQuadratureDelta(uint8_t previousState, uint8_t currentState) {',
    '  static const int8_t table[16] = {0, -1, 1, 0, 1, 0, 0, -1, -1, 0, 0, 1, 0, 1, -1, 0};',
    '  return table[((previousState & 0x03) << 2) | (currentState & 0x03)];',
    '}',
    '',
    'void stbExtResetEncoderTracking() {',
    '  noInterrupts();',
    '  stbExtPrevA1EncAB = stbExtReadEncoderAB(STB_EXT_A1_ENC_A, STB_EXT_A1_ENC_B);',
    '  stbExtPrevA2EncAB = stbExtReadEncoderAB(STB_EXT_A2_ENC_A, STB_EXT_A2_ENC_B);',
    '  interrupts();',
    '}',
    '',
    'void stbExtSyncMotorDistance(STBExtMotorState& motorState) {',
    '  motorState.distanceCm = stbExtTicksToCm(motorState.encoderTicks);',
    '}',
    '',
    'void stbExtHandleEncoderChange() {',
    '  uint8_t currentA1 = stbExtReadEncoderAB(STB_EXT_A1_ENC_A, STB_EXT_A1_ENC_B);',
    '  int8_t deltaA1 = stbExtQuadratureDelta(stbExtPrevA1EncAB, currentA1);',
    '  if (deltaA1 != 0) {',
    '    stbExtMotorA1.encoderTicks += deltaA1;',
    '    stbExtPrevA1EncAB = currentA1;',
    '  }',
    '  uint8_t currentA2 = stbExtReadEncoderAB(STB_EXT_A2_ENC_A, STB_EXT_A2_ENC_B);',
    '  int8_t deltaA2 = stbExtQuadratureDelta(stbExtPrevA2EncAB, currentA2);',
    '  if (deltaA2 != 0) {',
    '    stbExtMotorA2.encoderTicks += deltaA2;',
    '    stbExtPrevA2EncAB = currentA2;',
    '  }',
    '}',
    '',
    'void stbExtInitEncoderInterrupts() {',
    '  stbExtResetEncoderTracking();',
    '  PCICR |= (1 << PCIE2);',
    '  PCMSK2 |= (1 << PCINT18) | (1 << PCINT19) | (1 << PCINT20) | (1 << PCINT21);',
    '}',
    '',
    'ISR(PCINT2_vect) {',
    '  stbExtHandleEncoderChange();',
    '}',
    '',
    'void stbExtSetMotorDirection(const String& motor, bool inverted) {',
    '  if (motor == "A1") {',
    '    stbExtInvertA1 = inverted;',
    '    return;',
    '  }',
    '  if (motor == "A2") {',
    '    stbExtInvertA2 = inverted;',
    '    return;',
    '  }',
    '}',
    '',
    'void stbExtSetStoredSpeed(const String& motor, int speedPercent) {',
    '  int clamped = stbExtClampSpeedPercent(speedPercent);',
    '  if (motor == "A1") {',
    '    stbExtMotorA1.lastSpeedPercent = clamped;',
    '    return;',
    '  }',
    '  if (motor == "A2") {',
    '    stbExtMotorA2.lastSpeedPercent = clamped;',
    '    return;',
    '  }',
    '  stbExtMotorA1.lastSpeedPercent = clamped;',
    '  stbExtMotorA2.lastSpeedPercent = clamped;',
    '}',
    '',
    'void stbExtConfigureTrigger(uint8_t triggerIndex, bool greaterThan, int threshold, const String& targetMotor) {',
    '  if (triggerIndex > 1) {',
    '    return;',
    '  }',
    '  stbExtTriggers[triggerIndex].enabled = true;',
    '  stbExtTriggers[triggerIndex].pin = triggerIndex == 0 ? STB_EXT_TRIGGER_0 : STB_EXT_TRIGGER_1;',
    '  stbExtTriggers[triggerIndex].greaterThan = greaterThan;',
    '  stbExtTriggers[triggerIndex].threshold = threshold;',
    '  stbExtTriggers[triggerIndex].targetMask = stbExtMotorMaskFromName(targetMotor);',
    '}',
    '',
    'void stbExtDisableTrigger(uint8_t triggerIndex) {',
    '  if (triggerIndex > 1) {',
    '    return;',
    '  }',
    '  stbExtTriggers[triggerIndex].enabled = false;',
    '}',
    '',
    'void stbExtDisableAllTriggers() {',
    '  stbExtTriggers[0].enabled = false;',
    '  stbExtTriggers[1].enabled = false;',
    '}',
    '',
    'void stbExtEvaluateTriggers(bool& stopA1, bool& stopA2) {',
    '  stopA1 = false;',
    '  stopA2 = false;',
    '  for (uint8_t i = 0; i < 2; i++) {',
    '    if (!stbExtTriggers[i].enabled) {',
    '      continue;',
    '    }',
    '    int reading = analogRead(stbExtTriggers[i].pin);',
    '    bool matched = stbExtTriggers[i].greaterThan ? reading > stbExtTriggers[i].threshold : reading < stbExtTriggers[i].threshold;',
    '    if (!matched) {',
    '      continue;',
    '    }',
    '    if ((stbExtTriggers[i].targetMask & 1) != 0) {',
    '      stopA1 = true;',
    '    }',
    '    if ((stbExtTriggers[i].targetMask & 2) != 0) {',
    '      stopA2 = true;',
    '    }',
    '  }',
    '}',
    '',
    'void stbExtCheckTriggers() {',
    '  bool stopA1 = false;',
    '  bool stopA2 = false;',
    '  stbExtEvaluateTriggers(stopA1, stopA2);',
    '  if (stopA1) {',
    '    stbExtStopMotor("A1");',
    '  }',
    '  if (stopA2) {',
    '    stbExtStopMotor("A2");',
    '  }',
    '}',
    '',
    'float stbExtSpeedPercentToRpm(int speedPercent) {',
    '  return (stbExtMotorConfig.maxRpm * speedPercent) / 100.0f;',
    '}',
    '',
    'float stbExtGetCurrentMotorRpm(const String& motor) {',
    '  if (motor == "A1") {',
    '    return stbExtSpeedPercentToRpm(stbExtMotorA1.lastSpeedPercent);',
    '  }',
    '  if (motor == "A2") {',
    '    return stbExtSpeedPercentToRpm(stbExtMotorA2.lastSpeedPercent);',
    '  }',
    '  return (stbExtSpeedPercentToRpm(stbExtMotorA1.lastSpeedPercent) + stbExtSpeedPercentToRpm(stbExtMotorA2.lastSpeedPercent)) / 2.0f;',
    '}',
    '',
    'float stbExtGetCurrentMotorDistanceCm(const String& motor) {',
    '  if (motor == "A1") {',
    '    return stbExtTicksToCm(stbExtMotorA1.encoderTicks);',
    '  }',
    '  if (motor == "A2") {',
    '    return stbExtTicksToCm(stbExtMotorA2.encoderTicks);',
    '  }',
    '  return (stbExtTicksToCm(stbExtMotorA1.encoderTicks) + stbExtTicksToCm(stbExtMotorA2.encoderTicks)) / 2.0f;',
    '}',
    '',
    'void stbExtResetMotorDistance(const String& motor) {',
    '  noInterrupts();',
    '  if (motor == "A1") {',
    '    stbExtMotorA1.encoderTicks = 0;',
    '    stbExtMotorA1.distanceCm = 0.0f;',
    '    interrupts();',
    '    stbExtResetEncoderTracking();',
    '    return;',
    '  }',
    '  if (motor == "A2") {',
    '    stbExtMotorA2.encoderTicks = 0;',
    '    stbExtMotorA2.distanceCm = 0.0f;',
    '    interrupts();',
    '    stbExtResetEncoderTracking();',
    '    return;',
    '  }',
    '  stbExtMotorA1.encoderTicks = 0;',
    '  stbExtMotorA1.distanceCm = 0.0f;',
    '  stbExtMotorA2.encoderTicks = 0;',
    '  stbExtMotorA2.distanceCm = 0.0f;',
    '  interrupts();',
    '  stbExtResetEncoderTracking();',
    '}',
    '',
    'int stbExtGetStoredSpeedPercent(const String& motor) {',
    '  if (motor == "A1") {',
    '    return stbExtMotorA1.lastSpeedPercent;',
    '  }',
    '  if (motor == "A2") {',
    '    return stbExtMotorA2.lastSpeedPercent;',
    '  }',
    '  int a1Magnitude = abs(stbExtMotorA1.lastSpeedPercent);',
    '  int a2Magnitude = abs(stbExtMotorA2.lastSpeedPercent);',
    '  if (a1Magnitude == 0 && a2Magnitude == 0) {',
    '    return 0;',
    '  }',
    '  return a1Magnitude >= a2Magnitude ? stbExtMotorA1.lastSpeedPercent : stbExtMotorA2.lastSpeedPercent;',
    '}',
    '',
    'bool stbExtMotorsConfigured() {',
    '  return stbExtMotorConfig.configured;',
    '}',
    '',
    'bool stbExtIsMotorMoving(const String& motor) {',
    '  if (motor == "A1") {',
    '    return stbExtMotorA1.lastSpeedPercent != 0;',
    '  }',
    '  if (motor == "A2") {',
    '    return stbExtMotorA2.lastSpeedPercent != 0;',
    '  }',
    '  return stbExtMotorA1.lastSpeedPercent != 0 || stbExtMotorA2.lastSpeedPercent != 0;',
    '}',
    '',
    'long stbExtGetMotorEncoderTicks(const String& motor) {',
    '  if (motor == "A1") {',
    '    return stbExtMotorA1.encoderTicks;',
    '  }',
    '  if (motor == "A2") {',
    '    return stbExtMotorA2.encoderTicks;',
    '  }',
    '  return (stbExtMotorA1.encoderTicks + stbExtMotorA2.encoderTicks) / 2;',
    '}',
    '',
    'int stbExtSpeedPercentToPwm(int speedPercent) {',
    '  int magnitude = abs(speedPercent);',
    '  return map(magnitude, 0, 100, 0, 255);',
    '}',
    '',
    'void stbExtDrivePins(uint8_t pinForward, uint8_t pinReverse, int speedPercent) {',
    '  int pwmValue = stbExtSpeedPercentToPwm(speedPercent);',
    '  if (speedPercent > 0) {',
    '    analogWrite(pinForward, pwmValue);',
    '    digitalWrite(pinReverse, LOW);',
    '    return;',
    '  }',
    '  if (speedPercent < 0) {',
    '    digitalWrite(pinForward, LOW);',
    '    analogWrite(pinReverse, pwmValue);',
    '    return;',
    '  }',
    '  digitalWrite(pinForward, LOW);',
    '  digitalWrite(pinReverse, LOW);',
    '}',
    '',
    'void stbExtRunMotor(const String& motor) {',
    '  if (motor == "A1") {',
    '    stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(stbExtMotorA1.lastSpeedPercent, stbExtInvertA1));',
    '    return;',
    '  }',
    '  if (motor == "A2") {',
    '    stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(stbExtMotorA2.lastSpeedPercent, stbExtInvertA2));',
    '    return;',
    '  }',
    '  stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(stbExtMotorA1.lastSpeedPercent, stbExtInvertA1));',
    '  stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(stbExtMotorA2.lastSpeedPercent, stbExtInvertA2));',
    '}',
    '',
    'void stbExtReverseMotor(const String& motor) {',
    '  if (motor == "A1") {',
    '    stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(-abs(stbExtMotorA1.lastSpeedPercent), stbExtInvertA1));',
    '    return;',
    '  }',
    '  if (motor == "A2") {',
    '    stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(-abs(stbExtMotorA2.lastSpeedPercent), stbExtInvertA2));',
    '    return;',
    '  }',
    '  stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(-abs(stbExtMotorA1.lastSpeedPercent), stbExtInvertA1));',
    '  stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(-abs(stbExtMotorA2.lastSpeedPercent), stbExtInvertA2));',
    '}',
    '',
    'void stbExtRunMotorWithSpeed(const String& motor, int speedPercent) {',
    '  int clamped = stbExtClampSpeedPercent(speedPercent);',
    '  if (motor == "A1") {',
    '    stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(clamped, stbExtInvertA1));',
    '    return;',
    '  }',
    '  if (motor == "A2") {',
    '    stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(clamped, stbExtInvertA2));',
    '    return;',
    '  }',
    '  stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(clamped, stbExtInvertA1));',
    '  stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(clamped, stbExtInvertA2));',
    '}',
    '',
    'unsigned long stbExtDurationToMs(float value, const String& unit) {',
    '  float safeValue = value < 0 ? 0 : value;',
    '  if (unit == "SECONDS") {',
    '    return (unsigned long)(safeValue * 1000.0f);',
    '  }',
    '  return (unsigned long)(safeValue);',
    '}',
    '',
    'void stbExtMoveMotorDistance(const String& motor, float value, const String& unit, int speedPercent) {',
    '  int clampedSpeed = stbExtClampSpeedPercent(speedPercent);',
    '  int directionSign = value < 0 ? -1 : 1;',
    '  int commandSpeed = abs(clampedSpeed) * directionSign;',
    '  long startA1Ticks = stbExtMotorA1.encoderTicks;',
    '  long startA2Ticks = stbExtMotorA2.encoderTicks;',
    '  float targetTicks = stbExtTurnValueToTicks(value, unit);',
    '  bool useA1 = (motor == "A1" || motor == "BOTH");',
    '  bool useA2 = (motor == "A2" || motor == "BOTH");',
    '  bool doneA1 = !useA1;',
    '  bool doneA2 = !useA2;',
    '  if (targetTicks <= 0 || commandSpeed == 0) {',
    '    stbExtStopMotor(motor);',
    '    return;',
    '  }',
    '  stbExtResetEncoderTracking();',
    '  if (useA1) {',
    '    stbExtRunMotorWithSpeed("A1", commandSpeed);',
    '  }',
    '  if (useA2) {',
    '    stbExtRunMotorWithSpeed("A2", commandSpeed);',
    '  }',
    '  while (!doneA1 || !doneA2) {',
    '    bool stopA1 = false;',
    '    bool stopA2 = false;',
    '    stbExtEvaluateTriggers(stopA1, stopA2);',
    '    if (stopA1 && useA1 && !doneA1) {',
    '      stbExtStopMotor("A1");',
    '      doneA1 = true;',
    '    }',
    '    if (stopA2 && useA2 && !doneA2) {',
    '      stbExtStopMotor("A2");',
    '      doneA2 = true;',
    '    }',
    '    if (useA1 && !doneA1) {',
    '      stbExtSyncMotorDistance(stbExtMotorA1);',
    '      if ((float)labs(stbExtMotorA1.encoderTicks - startA1Ticks) >= targetTicks) {',
    '        stbExtStopMotor("A1");',
    '        doneA1 = true;',
    '      }',
    '    }',
    '    if (useA2 && !doneA2) {',
    '      stbExtSyncMotorDistance(stbExtMotorA2);',
    '      if ((float)labs(stbExtMotorA2.encoderTicks - startA2Ticks) >= targetTicks) {',
    '        stbExtStopMotor("A2");',
    '        doneA2 = true;',
    '      }',
    '    }',
    '    delay(1);',
    '  }',
    '}',
    '',
    'void stbExtTurnByAmount(const String& side, float value, const String& unit, int speedPercent) {',
    '  int clampedSpeed = abs(stbExtClampSpeedPercent(speedPercent));',
    '  int directionSign = value < 0 ? -1 : 1;',
    '  int a1Command = 0;',
    '  int a2Command = 0;',
    '  long startA1Ticks = stbExtMotorA1.encoderTicks;',
    '  long startA2Ticks = stbExtMotorA2.encoderTicks;',
    '  float targetTicks = stbExtDistanceValueToTicks(value, unit);',
    '  bool doneA1 = false;',
    '  bool doneA2 = false;',
    '  if (targetTicks <= 0 || clampedSpeed == 0) {',
    '    stbExtStopMotor("BOTH");',
    '    return;',
    '  }',
    '  if (side == "RIGHT") {',
    '    a1Command = clampedSpeed * directionSign;',
    '    a2Command = -clampedSpeed * directionSign;',
    '  } else {',
    '    a1Command = -clampedSpeed * directionSign;',
    '    a2Command = clampedSpeed * directionSign;',
    '  }',
    '  stbExtResetEncoderTracking();',
    '  stbExtRunMotorWithSpeed("A1", a1Command);',
    '  stbExtRunMotorWithSpeed("A2", a2Command);',
    '  while (!doneA1 || !doneA2) {',
    '    bool stopA1 = false;',
    '    bool stopA2 = false;',
    '    stbExtEvaluateTriggers(stopA1, stopA2);',
    '    if (stopA1 && !doneA1) {',
    '      stbExtStopMotor("A1");',
    '      doneA1 = true;',
    '    }',
    '    if (stopA2 && !doneA2) {',
    '      stbExtStopMotor("A2");',
    '      doneA2 = true;',
    '    }',
    '    if (!doneA1) {',
    '      stbExtSyncMotorDistance(stbExtMotorA1);',
    '      if ((float)labs(stbExtMotorA1.encoderTicks - startA1Ticks) >= targetTicks) {',
    '        stbExtStopMotor("A1");',
    '        doneA1 = true;',
    '      }',
    '    }',
    '    if (!doneA2) {',
    '      stbExtSyncMotorDistance(stbExtMotorA2);',
    '      if ((float)labs(stbExtMotorA2.encoderTicks - startA2Ticks) >= targetTicks) {',
    '        stbExtStopMotor("A2");',
    '        doneA2 = true;',
    '      }',
    '    }',
    '    delay(1);',
    '  }',
    '}',
    '',
    'void stbExtTurn(const String& side) {',
    '  int a1Magnitude = abs(stbExtMotorA1.lastSpeedPercent);',
    '  int a2Magnitude = abs(stbExtMotorA2.lastSpeedPercent);',
    '  if (side == "RIGHT") {',
    '    stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(a1Magnitude, stbExtInvertA1));',
    '    stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(-a2Magnitude, stbExtInvertA2));',
    '    return;',
    '  }',
    '  stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(-a1Magnitude, stbExtInvertA1));',
    '  stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(a2Magnitude, stbExtInvertA2));',
    '}',
    '',
    'void stbExtStopMotor(const String& motor) {',
    '  if (motor == "A1") {',
    '    digitalWrite(STB_EXT_A1_IN1, LOW);',
    '    digitalWrite(STB_EXT_A1_IN2, LOW);',
    '    return;',
    '  }',
    '  if (motor == "A2") {',
    '    digitalWrite(STB_EXT_A2_IN1, LOW);',
    '    digitalWrite(STB_EXT_A2_IN2, LOW);',
    '    return;',
    '  }',
    '  digitalWrite(STB_EXT_A1_IN1, LOW);',
    '  digitalWrite(STB_EXT_A1_IN2, LOW);',
    '  digitalWrite(STB_EXT_A2_IN1, LOW);',
    '  digitalWrite(STB_EXT_A2_IN2, LOW);',
    '}'
  ].join('\n');

  Blockly.Arduino.setups_['stb_extension_motor_pins'] = [
    'pinMode(STB_EXT_A1_IN1, OUTPUT);',
    'pinMode(STB_EXT_A1_IN2, OUTPUT);',
    'pinMode(STB_EXT_A2_IN1, OUTPUT);',
    'pinMode(STB_EXT_A2_IN2, OUTPUT);',
    'digitalWrite(STB_EXT_A1_IN1, LOW);',
    'digitalWrite(STB_EXT_A1_IN2, LOW);',
    'digitalWrite(STB_EXT_A2_IN1, LOW);',
    'digitalWrite(STB_EXT_A2_IN2, LOW);',
    'pinMode(STB_EXT_A1_ENC_A, INPUT_PULLUP);',
    'pinMode(STB_EXT_A1_ENC_B, INPUT_PULLUP);',
    'pinMode(STB_EXT_A2_ENC_A, INPUT_PULLUP);',
    'pinMode(STB_EXT_A2_ENC_B, INPUT_PULLUP);',
    'pinMode(STB_EXT_TRIGGER_0, INPUT);',
    'pinMode(STB_EXT_TRIGGER_1, INPUT);'
  ].join('\n');
}

function ensureSTBExtensionBase() {
  Blockly.Arduino.includes_['include_servo'] = '#include <Servo.h>';
  Blockly.Arduino.definitions_['stb_extension_motor_base'] = [
    'struct STBExtMotorConfig { float wheelDiameterCm; float maxRpm; float trackWidthCm; bool configured; };',
    'struct STBExtMotorState { int lastSpeedPercent; int appliedSpeedPercent; volatile long encoderTicks; float distanceCm; float estimatedDistanceCm; unsigned long lastEstimateMs; };',
    'struct STBExtTriggerConfig { bool enabled; uint8_t pin; bool greaterThan; int threshold; uint8_t targetMask; };',
    'const uint8_t STB_EXT_A1_IN1 = 6;',
    'const uint8_t STB_EXT_A1_IN2 = 9;',
    'const uint8_t STB_EXT_A2_IN1 = 10;',
    'const uint8_t STB_EXT_A2_IN2 = 11;',
    'const uint8_t STB_EXT_A1_ENC_A = 2;',
    'const uint8_t STB_EXT_A1_ENC_B = 3;',
    'const uint8_t STB_EXT_A2_ENC_A = 4;',
    'const uint8_t STB_EXT_A2_ENC_B = 5;',
    'const uint8_t STB_EXT_TRIGGER_0 = A0;',
    'const uint8_t STB_EXT_TRIGGER_1 = A1;',
    'const float STB_EXT_DEFAULT_WHEEL_DIAMETER_CM = 6.5f;',
    'const float STB_EXT_DEFAULT_MAX_RPM = 120.0f;',
    'const float STB_EXT_DEFAULT_TRACK_WIDTH_CM = 14.0f;',
    'const float STB_EXT_PULSES_PER_REV = 4320.0f;',
    'const uint8_t STB_EXT_SERVO_A1_PIN = 2;',
    'const uint8_t STB_EXT_SERVO_A2_PIN = 3;',
    'const int STB_EXT_SERVO_STOP_US = 1472;',
    'const int STB_EXT_SERVO_MIN_US = 544;',
    'const int STB_EXT_SERVO_MAX_US = 2400;',
    'enum STBExtMotorType { STB_EXT_MOTOR_DC = 0, STB_EXT_MOTOR_SERVO_360 = 1 };',
    'STBExtMotorType stbExtMotorType = STB_EXT_MOTOR_DC;',
    'Servo stbExtServoA1;',
    'Servo stbExtServoA2;',
    'bool stbExtServoA1Attached = false;',
    'bool stbExtServoA2Attached = false;',
    'int stbExtServoA1StopUs = STB_EXT_SERVO_STOP_US;',
    'int stbExtServoA2StopUs = STB_EXT_SERVO_STOP_US;',
    'int stbExtServoMinUs = STB_EXT_SERVO_MIN_US;',
    'int stbExtServoMaxUs = STB_EXT_SERVO_MAX_US;',
    'float stbExtServoDistanceCorrection = 1.0f;',
    'float stbExtServoTurnCorrection = 1.0f;',
    'STBExtMotorConfig stbExtMotorConfig = { STB_EXT_DEFAULT_WHEEL_DIAMETER_CM, STB_EXT_DEFAULT_MAX_RPM, STB_EXT_DEFAULT_TRACK_WIDTH_CM, false };',
    'STBExtMotorState stbExtMotorA1 = {0, 0, 0, 0.0f, 0.0f, 0UL};',
    'STBExtMotorState stbExtMotorA2 = {0, 0, 0, 0.0f, 0.0f, 0UL};',
    'STBExtTriggerConfig stbExtTriggers[2] = { {false, STB_EXT_TRIGGER_0, true, 500, 3}, {false, STB_EXT_TRIGGER_1, true, 500, 3} };',
    'bool stbExtInvertA1 = false;',
    'bool stbExtInvertA2 = false;',
    'volatile uint8_t stbExtPrevA1EncAB = 0;',
    'volatile uint8_t stbExtPrevA2EncAB = 0;',
    'float stbExtWheelCircumferenceCm() { return 3.1415926f * stbExtMotorConfig.wheelDiameterCm; }',
    'float stbExtTicksPerCm() { return STB_EXT_PULSES_PER_REV / stbExtWheelCircumferenceCm(); }',
    'int stbExtClampSpeedPercent(int speedPercent) { return constrain(speedPercent, -100, 100); }',
    'uint8_t stbExtMotorMaskFromName(const String& motor) { if (motor == "A1") { return 1; } if (motor == "A2") { return 2; } return 3; }',
    'float stbExtTicksToCm(long ticks) { return ticks / stbExtTicksPerCm(); }',
    'float stbExtDistanceValueToTicks(float value, const String& unit) { float magnitude = value < 0 ? -value : value; if (unit == "CM") { return magnitude * stbExtTicksPerCm(); } if (unit == "ROTATIONS") { return magnitude * STB_EXT_PULSES_PER_REV; } return (magnitude / 360.0f) * STB_EXT_PULSES_PER_REV; }',
    'float stbExtTurnValueToTicks(float value, const String& unit) { float magnitude = value < 0 ? -value : value; if (unit == "ROTATIONS") { return magnitude * STB_EXT_PULSES_PER_REV; } float arcCm = 3.1415926f * stbExtMotorConfig.trackWidthCm * (magnitude / 360.0f); return arcCm * stbExtTicksPerCm(); }',
    'int stbExtApplyDirection(int speedPercent, bool inverted) { return inverted ? -speedPercent : speedPercent; }',
    'uint8_t stbExtReadEncoderAB(uint8_t pinA, uint8_t pinB) { return static_cast<uint8_t>((digitalRead(pinA) << 1) | digitalRead(pinB)); }',
    'int8_t stbExtQuadratureDelta(uint8_t previousState, uint8_t currentState) { static const int8_t table[16] = {0, -1, 1, 0, 1, 0, 0, -1, -1, 0, 0, 1, 0, 1, -1, 0}; return table[((previousState & 0x03) << 2) | (currentState & 0x03)]; }',
    'void stbExtResetEncoderTracking() { noInterrupts(); stbExtPrevA1EncAB = stbExtReadEncoderAB(STB_EXT_A1_ENC_A, STB_EXT_A1_ENC_B); stbExtPrevA2EncAB = stbExtReadEncoderAB(STB_EXT_A2_ENC_A, STB_EXT_A2_ENC_B); interrupts(); }',
    'void stbExtSyncMotorDistance(STBExtMotorState& motorState) { motorState.distanceCm = stbExtTicksToCm(motorState.encoderTicks); }',
    'void stbExtHandleEncoderChange() { uint8_t currentA1 = stbExtReadEncoderAB(STB_EXT_A1_ENC_A, STB_EXT_A1_ENC_B); int8_t deltaA1 = stbExtQuadratureDelta(stbExtPrevA1EncAB, currentA1); if (deltaA1 != 0) { stbExtMotorA1.encoderTicks += deltaA1; stbExtPrevA1EncAB = currentA1; } uint8_t currentA2 = stbExtReadEncoderAB(STB_EXT_A2_ENC_A, STB_EXT_A2_ENC_B); int8_t deltaA2 = stbExtQuadratureDelta(stbExtPrevA2EncAB, currentA2); if (deltaA2 != 0) { stbExtMotorA2.encoderTicks += deltaA2; stbExtPrevA2EncAB = currentA2; } }',
    'void stbExtInitEncoderInterrupts() { stbExtResetEncoderTracking(); PCICR |= (1 << PCIE2); PCMSK2 |= (1 << PCINT18) | (1 << PCINT19) | (1 << PCINT20) | (1 << PCINT21); }',
    'ISR(PCINT2_vect) { stbExtHandleEncoderChange(); }',
    'int stbExtSpeedPercentToPwm(int speedPercent) { int magnitude = abs(speedPercent); return map(magnitude, 0, 100, 0, 255); }',
    'void stbExtDrivePins(uint8_t pinForward, uint8_t pinReverse, int speedPercent) { int pwmValue = stbExtSpeedPercentToPwm(speedPercent); if (speedPercent > 0) { analogWrite(pinForward, pwmValue); digitalWrite(pinReverse, LOW); return; } if (speedPercent < 0) { digitalWrite(pinForward, LOW); analogWrite(pinReverse, pwmValue); return; } digitalWrite(pinForward, LOW); digitalWrite(pinReverse, LOW); }',
    'void stbExtCheckTriggers();',
    'void stbExtUpdateServoEstimate(STBExtMotorState& motorState) { unsigned long now = millis(); if (motorState.lastEstimateMs == 0UL) { motorState.lastEstimateMs = now; return; } unsigned long elapsedMs = now - motorState.lastEstimateMs; motorState.lastEstimateMs = now; if (stbExtMotorType != STB_EXT_MOTOR_SERVO_360 || motorState.appliedSpeedPercent == 0) { return; } float rpm = stbExtMotorConfig.maxRpm * abs(motorState.appliedSpeedPercent) / 100.0f; float direction = motorState.appliedSpeedPercent < 0 ? -1.0f : 1.0f; motorState.estimatedDistanceCm += direction * stbExtWheelCircumferenceCm() * rpm * elapsedMs * stbExtServoDistanceCorrection / 60000.0f; }',
    'void stbExtSetAppliedSpeed(STBExtMotorState& motorState, int speedPercent) { stbExtUpdateServoEstimate(motorState); motorState.appliedSpeedPercent = stbExtClampSpeedPercent(speedPercent); }',
    'int stbExtServoPulseForSpeed(int speedPercent, int stopUs) { int clamped = stbExtClampSpeedPercent(speedPercent); if (clamped >= 0) { return map(clamped, 0, 100, stopUs, stbExtServoMaxUs); } return map(clamped, -100, 0, stbExtServoMinUs, stopUs); }',
    'void stbExtEnsureServoAttached(const String& motor) { if (motor == "A1" && !stbExtServoA1Attached) { stbExtServoA1.attach(STB_EXT_SERVO_A1_PIN); stbExtServoA1.writeMicroseconds(stbExtServoA1StopUs); stbExtServoA1Attached = true; return; } if (motor == "A2" && !stbExtServoA2Attached) { stbExtServoA2.attach(STB_EXT_SERVO_A2_PIN); stbExtServoA2.writeMicroseconds(stbExtServoA2StopUs); stbExtServoA2Attached = true; } }',
    'void stbExtDriveServo(const String& motor, int speedPercent) { if (motor == "A1") { stbExtEnsureServoAttached("A1"); stbExtServoA1.writeMicroseconds(stbExtServoPulseForSpeed(speedPercent, stbExtServoA1StopUs)); return; } stbExtEnsureServoAttached("A2"); stbExtServoA2.writeMicroseconds(stbExtServoPulseForSpeed(speedPercent, stbExtServoA2StopUs)); }',
    'void stbExtDriveMotor(const String& motor, int speedPercent) { if (motor == "BOTH") { stbExtDriveMotor("A1", speedPercent); stbExtDriveMotor("A2", speedPercent); return; } bool inverted = motor == "A1" ? stbExtInvertA1 : stbExtInvertA2; int appliedSpeed = stbExtApplyDirection(stbExtClampSpeedPercent(speedPercent), inverted); STBExtMotorState& motorState = motor == "A1" ? stbExtMotorA1 : stbExtMotorA2; stbExtSetAppliedSpeed(motorState, appliedSpeed); if (stbExtMotorType == STB_EXT_MOTOR_SERVO_360) { stbExtDriveServo(motor, appliedSpeed); return; } if (motor == "A1") { stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, appliedSpeed); return; } stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, appliedSpeed); }',
    'void stbExtStopMotor(const String& motor) { if (motor == "BOTH") { stbExtStopMotor("A1"); stbExtStopMotor("A2"); return; } STBExtMotorState& motorState = motor == "A1" ? stbExtMotorA1 : stbExtMotorA2; stbExtSetAppliedSpeed(motorState, 0); if (stbExtMotorType == STB_EXT_MOTOR_SERVO_360) { stbExtEnsureServoAttached(motor); if (motor == "A1") { stbExtServoA1.writeMicroseconds(stbExtServoA1StopUs); return; } stbExtServoA2.writeMicroseconds(stbExtServoA2StopUs); return; } if (motor == "A1") { digitalWrite(STB_EXT_A1_IN1, LOW); digitalWrite(STB_EXT_A1_IN2, LOW); return; } digitalWrite(STB_EXT_A2_IN1, LOW); digitalWrite(STB_EXT_A2_IN2, LOW); }',
    'unsigned long stbExtServoDistanceDurationMs(float value, const String& unit, int speedPercent) { float magnitude = value < 0 ? -value : value; float rotations = unit == "CM" ? magnitude / stbExtWheelCircumferenceCm() : (unit == "ROTATIONS" ? magnitude : magnitude / 360.0f); float rpm = stbExtMotorConfig.maxRpm * abs(stbExtClampSpeedPercent(speedPercent)) / 100.0f; float correction = stbExtServoDistanceCorrection > 0.0f ? stbExtServoDistanceCorrection : 1.0f; if (rotations <= 0.0f || rpm <= 0.0f) { return 0UL; } return static_cast<unsigned long>((rotations * 60000.0f) / (rpm * correction)); }',
    'void stbExtMoveServoDistance(const String& motor, float value, const String& unit, int speedPercent) { int directionSign = value < 0 ? -1 : 1; int commandSpeed = abs(stbExtClampSpeedPercent(speedPercent)) * directionSign; unsigned long durationMs = stbExtServoDistanceDurationMs(value, unit, commandSpeed); if (durationMs == 0UL || commandSpeed == 0) { stbExtStopMotor(motor); return; } stbExtDriveMotor(motor, commandSpeed); for (unsigned long startMs = millis(); millis() - startMs < durationMs; delay(1)) { stbExtCheckTriggers(); } stbExtStopMotor(motor); }',
    'unsigned long stbExtServoTurnDurationMs(float value, const String& unit, int speedPercent) { float magnitude = value < 0 ? -value : value; float degrees = unit == "ROTATIONS" ? magnitude * 360.0f : magnitude; float wheelArcCm = 3.1415926f * stbExtMotorConfig.trackWidthCm * (degrees / 360.0f); return static_cast<unsigned long>(stbExtServoDistanceDurationMs(wheelArcCm, String("CM"), speedPercent) * stbExtServoTurnCorrection); }',
    'void stbExtTurnServo(const String& side, int speedPercent) { int magnitude = abs(stbExtClampSpeedPercent(speedPercent)); if (side == "RIGHT") { stbExtDriveMotor("A1", magnitude); stbExtDriveMotor("A2", -magnitude); return; } stbExtDriveMotor("A1", -magnitude); stbExtDriveMotor("A2", magnitude); }',
    'void stbExtTurnServoByAmount(const String& side, float value, const String& unit, int speedPercent) { int magnitude = abs(stbExtClampSpeedPercent(speedPercent)); unsigned long durationMs = stbExtServoTurnDurationMs(value, unit, magnitude); if (durationMs == 0UL || magnitude == 0) { stbExtStopMotor("BOTH"); return; } if (value < 0) { side = side == "RIGHT" ? String("LEFT") : String("RIGHT"); } stbExtTurnServo(side, magnitude); for (unsigned long startMs = millis(); millis() - startMs < durationMs; delay(1)) { stbExtCheckTriggers(); } stbExtStopMotor("BOTH"); }',
    'unsigned long stbExtDurationToMs(float value, const String& unit) { float safeValue = value < 0 ? 0 : value; if (unit == "SECONDS") { return (unsigned long)(safeValue * 1000.0f); } return (unsigned long)(safeValue); }'
  ].join('\n');

  Blockly.Arduino.setups_['stb_extension_motor_pins'] = [
    'pinMode(STB_EXT_A1_IN1, OUTPUT);',
    'pinMode(STB_EXT_A1_IN2, OUTPUT);',
    'pinMode(STB_EXT_A2_IN1, OUTPUT);',
    'pinMode(STB_EXT_A2_IN2, OUTPUT);',
    'digitalWrite(STB_EXT_A1_IN1, LOW);',
    'digitalWrite(STB_EXT_A1_IN2, LOW);',
    'digitalWrite(STB_EXT_A2_IN1, LOW);',
    'digitalWrite(STB_EXT_A2_IN2, LOW);',
    'pinMode(STB_EXT_A1_ENC_A, INPUT_PULLUP);',
    'pinMode(STB_EXT_A1_ENC_B, INPUT_PULLUP);',
    'pinMode(STB_EXT_A2_ENC_A, INPUT_PULLUP);',
    'pinMode(STB_EXT_A2_ENC_B, INPUT_PULLUP);',
    'stbExtInitEncoderInterrupts();',
    'pinMode(STB_EXT_TRIGGER_0, INPUT);',
    'pinMode(STB_EXT_TRIGGER_1, INPUT);'
  ].join('\n');
}

function ensureSTBExtensionConfigHelpers() {
  ensureSTBExtensionBase();
  Blockly.Arduino.definitions_['stb_extension_motor_config'] = [
    'void stbExtConfigMotors(float wheelDiameterCm, float maxRpm, float trackWidthCm) { stbExtMotorConfig.wheelDiameterCm = wheelDiameterCm > 0 ? wheelDiameterCm : STB_EXT_DEFAULT_WHEEL_DIAMETER_CM; stbExtMotorConfig.maxRpm = maxRpm > 0 ? maxRpm : STB_EXT_DEFAULT_MAX_RPM; stbExtMotorConfig.trackWidthCm = trackWidthCm > 0 ? trackWidthCm : STB_EXT_DEFAULT_TRACK_WIDTH_CM; stbExtMotorConfig.configured = true; stbExtMotorA1.lastSpeedPercent = 0; stbExtMotorA2.lastSpeedPercent = 0; stbExtTriggers[0].enabled = false; stbExtTriggers[1].enabled = false; }',
    'void stbExtSetMotorType(STBExtMotorType motorType) { stbExtStopMotor("BOTH"); stbExtMotorType = motorType; if (motorType == STB_EXT_MOTOR_SERVO_360) { PCMSK2 &= ~((1 << PCINT18) | (1 << PCINT19) | (1 << PCINT20) | (1 << PCINT21)); return; } stbExtInitEncoderInterrupts(); }',
    'void stbExtConfigServo360(int stopA1Us, int stopA2Us, int minUs, int maxUs, float distanceCorrection, float turnCorrection) { stbExtServoA1StopUs = constrain(stopA1Us, 544, 2400); stbExtServoA2StopUs = constrain(stopA2Us, 544, 2400); stbExtServoMinUs = constrain(minUs, 544, stbExtServoA1StopUs); stbExtServoMaxUs = constrain(maxUs, stbExtServoA1StopUs, 2400); stbExtServoDistanceCorrection = distanceCorrection > 0.0f ? distanceCorrection : 1.0f; stbExtServoTurnCorrection = turnCorrection > 0.0f ? turnCorrection : 1.0f; if (stbExtMotorType == STB_EXT_MOTOR_SERVO_360) { stbExtStopMotor("BOTH"); } }',
    'void stbExtTestServoPulse(const String& motor, int pulseUs) { if (stbExtMotorType != STB_EXT_MOTOR_SERVO_360) { return; } int pulse = constrain(pulseUs, stbExtServoMinUs, stbExtServoMaxUs); if (motor == "BOTH") { stbExtTestServoPulse("A1", pulse); stbExtTestServoPulse("A2", pulse); return; } stbExtEnsureServoAttached(motor); stbExtSetAppliedSpeed(motor == "A1" ? stbExtMotorA1 : stbExtMotorA2, 0); if (motor == "A1") { stbExtServoA1.writeMicroseconds(pulse); return; } stbExtServoA2.writeMicroseconds(pulse); }',
    'void stbExtSetMotorDirection(const String& motor, bool inverted) { if (motor == "A1") { stbExtInvertA1 = inverted; return; } if (motor == "A2") { stbExtInvertA2 = inverted; return; } }',
    'void stbExtSetStoredSpeed(const String& motor, int speedPercent) { int clamped = stbExtClampSpeedPercent(speedPercent); if (motor == "A1") { stbExtMotorA1.lastSpeedPercent = clamped; return; } if (motor == "A2") { stbExtMotorA2.lastSpeedPercent = clamped; return; } stbExtMotorA1.lastSpeedPercent = clamped; stbExtMotorA2.lastSpeedPercent = clamped; }',
    'bool stbExtMotorsConfigured() { return stbExtMotorConfig.configured; }'
  ].join('\n');
}

function ensureSTBExtensionTriggerHelpers() {
  ensureSTBExtensionBase();
  Blockly.Arduino.definitions_['stb_extension_motor_triggers'] = [
    'void stbExtConfigureTrigger(uint8_t triggerIndex, bool greaterThan, int threshold, const String& targetMotor) { if (triggerIndex > 1) { return; } stbExtTriggers[triggerIndex].enabled = true; stbExtTriggers[triggerIndex].pin = triggerIndex == 0 ? STB_EXT_TRIGGER_0 : STB_EXT_TRIGGER_1; stbExtTriggers[triggerIndex].greaterThan = greaterThan; stbExtTriggers[triggerIndex].threshold = threshold; stbExtTriggers[triggerIndex].targetMask = stbExtMotorMaskFromName(targetMotor); }',
    'void stbExtDisableTrigger(uint8_t triggerIndex) { if (triggerIndex > 1) { return; } stbExtTriggers[triggerIndex].enabled = false; }',
    'void stbExtDisableAllTriggers() { stbExtTriggers[0].enabled = false; stbExtTriggers[1].enabled = false; }',
    'void stbExtEvaluateTriggers(bool& stopA1, bool& stopA2) { stopA1 = false; stopA2 = false; for (uint8_t i = 0; i < 2; i++) { if (!stbExtTriggers[i].enabled) { continue; } int reading = analogRead(stbExtTriggers[i].pin); bool matched = stbExtTriggers[i].greaterThan ? reading > stbExtTriggers[i].threshold : reading < stbExtTriggers[i].threshold; if (!matched) { continue; } if ((stbExtTriggers[i].targetMask & 1) != 0) { stopA1 = true; } if ((stbExtTriggers[i].targetMask & 2) != 0) { stopA2 = true; } } }',
    'void stbExtCheckTriggers() { bool stopA1 = false; bool stopA2 = false; stbExtEvaluateTriggers(stopA1, stopA2); if (stopA1) { stbExtStopMotor("A1"); } if (stopA2) { stbExtStopMotor("A2"); } }'
  ].join('\n');
}

function ensureSTBExtensionStatusHelpers() {
  ensureSTBExtensionBase();
  Blockly.Arduino.definitions_['stb_extension_motor_status'] = [
    'float stbExtSpeedPercentToRpm(int speedPercent) { return (stbExtMotorConfig.maxRpm * speedPercent) / 100.0f; }',
    'float stbExtGetCurrentMotorRpm(const String& motor) { if (motor == "A1") { return stbExtSpeedPercentToRpm(stbExtMotorA1.appliedSpeedPercent); } if (motor == "A2") { return stbExtSpeedPercentToRpm(stbExtMotorA2.appliedSpeedPercent); } return (stbExtSpeedPercentToRpm(stbExtMotorA1.appliedSpeedPercent) + stbExtSpeedPercentToRpm(stbExtMotorA2.appliedSpeedPercent)) / 2.0f; }',
    'int stbExtGetAppliedSpeedPercent(const String& motor) { if (motor == "A1") { return stbExtMotorA1.appliedSpeedPercent; } if (motor == "A2") { return stbExtMotorA2.appliedSpeedPercent; } return (stbExtMotorA1.appliedSpeedPercent + stbExtMotorA2.appliedSpeedPercent) / 2; }',
    'float stbExtGetCurrentMotorDistanceCm(const String& motor) { if (stbExtMotorType == STB_EXT_MOTOR_SERVO_360) { stbExtUpdateServoEstimate(stbExtMotorA1); stbExtUpdateServoEstimate(stbExtMotorA2); if (motor == "A1") { return stbExtMotorA1.estimatedDistanceCm; } if (motor == "A2") { return stbExtMotorA2.estimatedDistanceCm; } return (stbExtMotorA1.estimatedDistanceCm + stbExtMotorA2.estimatedDistanceCm) / 2.0f; } if (motor == "A1") { return stbExtTicksToCm(stbExtMotorA1.encoderTicks); } if (motor == "A2") { return stbExtTicksToCm(stbExtMotorA2.encoderTicks); } return (stbExtTicksToCm(stbExtMotorA1.encoderTicks) + stbExtTicksToCm(stbExtMotorA2.encoderTicks)) / 2.0f; }',
    'void stbExtResetMotorDistance(const String& motor) { stbExtUpdateServoEstimate(stbExtMotorA1); stbExtUpdateServoEstimate(stbExtMotorA2); noInterrupts(); if (motor == "A1") { stbExtMotorA1.encoderTicks = 0; stbExtMotorA1.distanceCm = 0.0f; stbExtMotorA1.estimatedDistanceCm = 0.0f; interrupts(); stbExtResetEncoderTracking(); return; } if (motor == "A2") { stbExtMotorA2.encoderTicks = 0; stbExtMotorA2.distanceCm = 0.0f; stbExtMotorA2.estimatedDistanceCm = 0.0f; interrupts(); stbExtResetEncoderTracking(); return; } stbExtMotorA1.encoderTicks = 0; stbExtMotorA1.distanceCm = 0.0f; stbExtMotorA1.estimatedDistanceCm = 0.0f; stbExtMotorA2.encoderTicks = 0; stbExtMotorA2.distanceCm = 0.0f; stbExtMotorA2.estimatedDistanceCm = 0.0f; interrupts(); stbExtResetEncoderTracking(); }',
    'int stbExtGetStoredSpeedPercent(const String& motor) { if (motor == "A1") { return stbExtMotorA1.lastSpeedPercent; } if (motor == "A2") { return stbExtMotorA2.lastSpeedPercent; } int a1Magnitude = abs(stbExtMotorA1.lastSpeedPercent); int a2Magnitude = abs(stbExtMotorA2.lastSpeedPercent); if (a1Magnitude == 0 && a2Magnitude == 0) { return 0; } return a1Magnitude >= a2Magnitude ? stbExtMotorA1.lastSpeedPercent : stbExtMotorA2.lastSpeedPercent; }',
    'bool stbExtIsMotorMoving(const String& motor) { if (motor == "A1") { return stbExtMotorA1.appliedSpeedPercent != 0; } if (motor == "A2") { return stbExtMotorA2.appliedSpeedPercent != 0; } return stbExtMotorA1.appliedSpeedPercent != 0 || stbExtMotorA2.appliedSpeedPercent != 0; }',
    'long stbExtGetMotorEncoderTicks(const String& motor) { if (motor == "A1") { return stbExtMotorA1.encoderTicks; } if (motor == "A2") { return stbExtMotorA2.encoderTicks; } return (stbExtMotorA1.encoderTicks + stbExtMotorA2.encoderTicks) / 2; }'
  ].join('\n');
}

function ensureSTBExtensionMoveHelpers() {
  ensureSTBExtensionBase();
  Blockly.Arduino.definitions_['stb_extension_motor_move'] = [
    'void stbExtRunMotor(const String& motor) { if (motor == "A1") { stbExtDriveMotor("A1", stbExtMotorA1.lastSpeedPercent); return; } if (motor == "A2") { stbExtDriveMotor("A2", stbExtMotorA2.lastSpeedPercent); return; } stbExtDriveMotor("A1", stbExtMotorA1.lastSpeedPercent); stbExtDriveMotor("A2", stbExtMotorA2.lastSpeedPercent); }',
    'void stbExtReverseMotor(const String& motor) { if (motor == "A1") { stbExtDriveMotor("A1", -abs(stbExtMotorA1.lastSpeedPercent)); return; } if (motor == "A2") { stbExtDriveMotor("A2", -abs(stbExtMotorA2.lastSpeedPercent)); return; } stbExtDriveMotor("A1", -abs(stbExtMotorA1.lastSpeedPercent)); stbExtDriveMotor("A2", -abs(stbExtMotorA2.lastSpeedPercent)); }',
    'void stbExtRunMotorWithSpeed(const String& motor, int speedPercent) { int clamped = stbExtClampSpeedPercent(speedPercent); if (motor == "A1") { stbExtDriveMotor("A1", clamped); return; } if (motor == "A2") { stbExtDriveMotor("A2", clamped); return; } stbExtDriveMotor("A1", clamped); stbExtDriveMotor("A2", clamped); }'
  ].join('\n');
}

function ensureSTBExtensionDistanceHelpers() {
  ensureSTBExtensionBase();
  ensureSTBExtensionMoveHelpers();
  ensureSTBExtensionTriggerHelpers();
  Blockly.Arduino.definitions_['stb_extension_motor_distance'] = 'void stbExtMoveMotorDistance(const String& motor, float value, const String& unit, int speedPercent) { if (stbExtMotorType == STB_EXT_MOTOR_SERVO_360) { stbExtMoveServoDistance(motor, value, unit, speedPercent); return; } int clampedSpeed = stbExtClampSpeedPercent(speedPercent); int directionSign = value < 0 ? -1 : 1; int commandSpeed = abs(clampedSpeed) * directionSign; long startA1Ticks = stbExtMotorA1.encoderTicks; long startA2Ticks = stbExtMotorA2.encoderTicks; float targetTicks = stbExtDistanceValueToTicks(value, unit); bool useA1 = (motor == "A1" || motor == "BOTH"); bool useA2 = (motor == "A2" || motor == "BOTH"); bool doneA1 = !useA1; bool doneA2 = !useA2; if (targetTicks <= 0 || commandSpeed == 0) { stbExtStopMotor(motor); return; } stbExtResetEncoderTracking(); if (useA1) { stbExtRunMotorWithSpeed("A1", commandSpeed); } if (useA2) { stbExtRunMotorWithSpeed("A2", commandSpeed); } while (!doneA1 || !doneA2) { bool stopA1 = false; bool stopA2 = false; stbExtEvaluateTriggers(stopA1, stopA2); if (stopA1 && useA1 && !doneA1) { stbExtStopMotor("A1"); doneA1 = true; } if (stopA2 && useA2 && !doneA2) { stbExtStopMotor("A2"); doneA2 = true; } if (useA1 && !doneA1) { stbExtSyncMotorDistance(stbExtMotorA1); if ((float)labs(stbExtMotorA1.encoderTicks - startA1Ticks) >= targetTicks) { stbExtStopMotor("A1"); doneA1 = true; } } if (useA2 && !doneA2) { stbExtSyncMotorDistance(stbExtMotorA2); if ((float)labs(stbExtMotorA2.encoderTicks - startA2Ticks) >= targetTicks) { stbExtStopMotor("A2"); doneA2 = true; } } delay(1); } }';
}

function ensureSTBExtensionTurnHelpers() {
  ensureSTBExtensionBase();
  ensureSTBExtensionMoveHelpers();
  ensureSTBExtensionTriggerHelpers();
  Blockly.Arduino.definitions_['stb_extension_motor_turn'] = [
    'void stbExtTurn(const String& side) { int a1Magnitude = abs(stbExtMotorA1.lastSpeedPercent); int a2Magnitude = abs(stbExtMotorA2.lastSpeedPercent); if (stbExtMotorType == STB_EXT_MOTOR_SERVO_360) { int turnSpeed = a1Magnitude >= a2Magnitude ? a1Magnitude : a2Magnitude; stbExtTurnServo(side, turnSpeed); return; } if (side == "RIGHT") { stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(a1Magnitude, stbExtInvertA1)); stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(-a2Magnitude, stbExtInvertA2)); return; } stbExtDrivePins(STB_EXT_A1_IN1, STB_EXT_A1_IN2, stbExtApplyDirection(-a1Magnitude, stbExtInvertA1)); stbExtDrivePins(STB_EXT_A2_IN1, STB_EXT_A2_IN2, stbExtApplyDirection(a2Magnitude, stbExtInvertA2)); }',
    'void stbExtTurnByAmount(const String& side, float value, const String& unit, int speedPercent) { int clampedSpeed = abs(stbExtClampSpeedPercent(speedPercent)); if (stbExtMotorType == STB_EXT_MOTOR_SERVO_360) { stbExtTurnServoByAmount(side, value, unit, clampedSpeed); return; } int directionSign = value < 0 ? -1 : 1; int a1Command = 0; int a2Command = 0; long startA1Ticks = stbExtMotorA1.encoderTicks; long startA2Ticks = stbExtMotorA2.encoderTicks; float targetTicks = stbExtTurnValueToTicks(value, unit); bool doneA1 = false; bool doneA2 = false; if (targetTicks <= 0 || clampedSpeed == 0) { stbExtStopMotor("BOTH"); return; } if (side == "RIGHT") { a1Command = clampedSpeed * directionSign; a2Command = -clampedSpeed * directionSign; } else { a1Command = -clampedSpeed * directionSign; a2Command = clampedSpeed * directionSign; } stbExtResetEncoderTracking(); stbExtRunMotorWithSpeed("A1", a1Command); stbExtRunMotorWithSpeed("A2", a2Command); while (!doneA1 || !doneA2) { bool stopA1 = false; bool stopA2 = false; stbExtEvaluateTriggers(stopA1, stopA2); if (stopA1 && !doneA1) { stbExtStopMotor("A1"); doneA1 = true; } if (stopA2 && !doneA2) { stbExtStopMotor("A2"); doneA2 = true; } if (!doneA1) { stbExtSyncMotorDistance(stbExtMotorA1); if ((float)labs(stbExtMotorA1.encoderTicks - startA1Ticks) >= targetTicks) { stbExtStopMotor("A1"); doneA1 = true; } } if (!doneA2) { stbExtSyncMotorDistance(stbExtMotorA2); if ((float)labs(stbExtMotorA2.encoderTicks - startA2Ticks) >= targetTicks) { stbExtStopMotor("A2"); doneA2 = true; } } delay(1); } }'
  ].join('\n');
}

Blockly.Arduino['arduino_motores_seleccionarTipoMotores'] = function(block) {
  ensureSTBExtensionConfigHelpers();
  var motorType = block.getFieldValue('MOTOR_TYPE') || 'DC';
  var motorTypeConstant = motorType === 'SERVO_360' ? 'STB_EXT_MOTOR_SERVO_360' : 'STB_EXT_MOTOR_DC';
  return 'stbExtSetMotorType(' + motorTypeConstant + ');\n';
};

Blockly.Arduino['arduino_motores_configurarMotores'] = function(block) {
  ensureSTBExtensionConfigHelpers();
  var wheelDiameter = Blockly.Arduino.valueToCode(
    block,
    'WHEEL_DIAMETER',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '6.5';
  var maxRpm = Blockly.Arduino.valueToCode(
    block,
    'MAX_RPM',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '120';
  var trackWidth = Blockly.Arduino.valueToCode(
    block,
    'TRACK_WIDTH',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '14';

  return 'stbExtConfigMotors(' + wheelDiameter + ', ' + maxRpm + ', ' + trackWidth + ');\n';
};

Blockly.Arduino['arduino_motores_calibrarServos360'] = function(block) {
  ensureSTBExtensionConfigHelpers();
  var stopA1Us = Blockly.Arduino.valueToCode(block, 'STOP_A1_US', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1472';
  var stopA2Us = Blockly.Arduino.valueToCode(block, 'STOP_A2_US', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1472';
  var minUs = Blockly.Arduino.valueToCode(block, 'MIN_US', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '544';
  var maxUs = Blockly.Arduino.valueToCode(block, 'MAX_US', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '2400';
  var distanceCorrection = Blockly.Arduino.valueToCode(block, 'DISTANCE_CORRECTION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  var turnCorrection = Blockly.Arduino.valueToCode(block, 'TURN_CORRECTION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbExtConfigServo360(' + stopA1Us + ', ' + stopA2Us + ', ' + minUs + ', ' + maxUs + ', ' +
    distanceCorrection + ', ' + turnCorrection + ');\n';
};

Blockly.Arduino['arduino_motores_probarPulsoServo360'] = function(block) {
  ensureSTBExtensionConfigHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var pulseUs = Blockly.Arduino.valueToCode(block, 'PULSE_US', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1472';
  return 'stbExtTestServoPulse("' + motor + '", ' + pulseUs + ');\n';
};

Blockly.Arduino['arduino_motores_definirDireccionMotorA1'] = function(block) {
  ensureSTBExtensionConfigHelpers();
  var direction = block.getFieldValue('DIRECTION') || 'NORMAL';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtSetMotorDirection("A1", ' + (direction === 'INVERTED' ? 'true' : 'false') + ');\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_definirDireccionMotorA2'] = function(block) {
  ensureSTBExtensionConfigHelpers();
  var direction = block.getFieldValue('DIRECTION') || 'NORMAL';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtSetMotorDirection("A2", ' + (direction === 'INVERTED' ? 'true' : 'false') + ');\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_definirVelocidadMotor'] = function(block) {
  ensureSTBExtensionConfigHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var speed = Blockly.Arduino.valueToCode(
    block,
    'SPEED',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '100';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtSetStoredSpeed("' + motor + '", ' + speed + ');\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_avanzarMotor'] = function(block) {
  ensureSTBExtensionMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtRunMotor("' + motor + '");\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_retrocederMotor'] = function(block) {
  ensureSTBExtensionMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtReverseMotor("' + motor + '");\n';
  code += '}\n';
  return code;
};
Blockly.Arduino['arduino_motores_avanzarMotorPorTiempo'] = function(block) {
  ensureSTBExtensionMoveHelpers();
  ensureSTBExtensionTriggerHelpers();
  ensureSTBExtensionBase();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(
    block,
    'VALUE',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '2';
  var speed = Blockly.Arduino.valueToCode(
    block,
    'SPEED',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '80';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtRunMotorWithSpeed("' + motor + '", ' + speed + ');\n';
  code += '  for (unsigned long stbExtTimedStart = millis(); millis() - stbExtTimedStart < stbExtDurationToMs(' + value + ', "' + timeUnit + '"); delay(1)) {\n';
  code += '    stbExtCheckTriggers();\n';
  code += '  }\n';
  code += '  stbExtStopMotor("' + motor + '");\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_avanzarMotorPorDistancia'] = function(block) {
  ensureSTBExtensionDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(
    block,
    'VALUE',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '10';
  var speed = Blockly.Arduino.valueToCode(
    block,
    'SPEED',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '80';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtMoveMotorDistance("' + motor + '", ' + value + ', "' + distanceUnit + '", ' + speed + ');\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_avanzarMotorPorDistanciaGuardada'] = function(block) {
  ensureSTBExtensionDistanceHelpers();
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(
    block,
    'VALUE',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '10';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtMoveMotorDistance("' + motor + '", ' + value + ', "' + distanceUnit + '", stbExtGetStoredSpeedPercent("' + motor + '"));\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_retrocederMotorPorDistancia'] = function(block) {
  ensureSTBExtensionDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(
    block,
    'VALUE',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '10';
  var speed = Blockly.Arduino.valueToCode(
    block,
    'SPEED',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '80';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtMoveMotorDistance("' + motor + '", -(' + value + '), "' + distanceUnit + '", ' + speed + ');\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_retrocederMotorPorDistanciaGuardada'] = function(block) {
  ensureSTBExtensionDistanceHelpers();
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(
    block,
    'VALUE',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '10';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtMoveMotorDistance("' + motor + '", -(' + value + '), "' + distanceUnit + '", stbExtGetStoredSpeedPercent("' + motor + '"));\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_girarMotor'] = function(block) {
  ensureSTBExtensionTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtTurn("' + side + '");\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_girarMotorPorValor'] = function(block) {
  ensureSTBExtensionTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(
    block,
    'VALUE',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '90';
  var speed = Blockly.Arduino.valueToCode(
    block,
    'SPEED',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '80';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtTurnByAmount("' + side + '", ' + value + ', "' + turnUnit + '", ' + speed + ');\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_girarMotorPorValorGuardado'] = function(block) {
  ensureSTBExtensionTurnHelpers();
  ensureSTBExtensionStatusHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(
    block,
    'VALUE',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '90';
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  stbExtTurnByAmount("' + side + '", ' + value + ', "' + turnUnit + '", stbExtGetStoredSpeedPercent("BOTH"));\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_detenerMotor'] = function(block) {
  ensureSTBExtensionBase();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var code = '';
  code += 'stbExtStopMotor("' + motor + '");\n';
  return code;
};

Blockly.Arduino['arduino_motores_avanzarHastaQue'] = function(block) {
  ensureSTBExtensionMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var condition = Blockly.Arduino.valueToCode(
    block,
    'CONDITION',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  while (!(' + condition + ')) {\n';
  code += '    stbExtRunMotor("' + motor + '");\n';
  code += branch;
  code += '    repeat();\n';
  code += '  }\n';
  code += '  stbExtStopMotor("' + motor + '");\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_retrocederHastaQue'] = function(block) {
  ensureSTBExtensionMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var condition = Blockly.Arduino.valueToCode(
    block,
    'CONDITION',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'if (stbExtMotorConfig.configured) {\n';
  code += '  while (!(' + condition + ')) {\n';
  code += '    stbExtReverseMotor("' + motor + '");\n';
  code += branch;
  code += '    repeat();\n';
  code += '  }\n';
  code += '  stbExtStopMotor("' + motor + '");\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_girarHastaQue'] = function(block) {
  ensureSTBExtensionTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var condition = Blockly.Arduino.valueToCode(
    block,
    'CONDITION',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'if (!stbExtMotorConfig.configured) {\n';
  code += '  return;\n';
  code += '}\n';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbExtTurn("' + side + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbExtStopMotor("BOTH");\n';
  return code;
};

Blockly.Arduino['arduino_motores_detenerSi'] = function(block) {
  ensureSTBExtensionBase();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  var condition = Blockly.Arduino.valueToCode(
    block,
    'CONDITION',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'if (' + condition + ') {\n';
  code += Blockly.Arduino.INDENT + 'stbExtStopMotor("' + motor + '");\n';
  code += branch;
  code += '}\n';
  return code;
};

Blockly.Arduino['arduino_motores_configurarTrigger'] = function(block) {
  ensureSTBExtensionTriggerHelpers();
  var pin = block.getFieldValue('PIN') || '0';
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var targetMotors = block.getFieldValue('TARGET_MOTORS') || 'BOTH';
  var threshold = Blockly.Arduino.valueToCode(
    block,
    'THRESHOLD',
    Blockly.Arduino.ORDER_UNARY_POSTFIX
  ) || '500';
  var code = '';
  Blockly.Arduino.loops_['stb_extension_trigger_check'] = 'stbExtCheckTriggers();';
  code += 'stbExtConfigureTrigger(' + pin + ', ' + (condition === 'GT' ? 'true' : 'false') + ', ' + threshold + ', "' + targetMotors + '");\n';
  return code;
};

Blockly.Arduino['arduino_motores_desactivarTrigger'] = function(block) {
  ensureSTBExtensionTriggerHelpers();
  var pin = block.getFieldValue('PIN') || '0';
  return 'stbExtDisableTrigger(' + pin + ');\n';
};

Blockly.Arduino['arduino_motores_desactivarTodosLosTriggers'] = function() {
  ensureSTBExtensionTriggerHelpers();
  return 'stbExtDisableAllTriggers();\n';
};

Blockly.Arduino['arduino_motores_velocidadActualMotor'] = function(block) {
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  return ['stbExtGetCurrentMotorRpm("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_velocidadAplicadaMotor'] = function(block) {
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  return ['stbExtGetAppliedSpeedPercent("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_tipoMotoresSeleccionado'] = function() {
  ensureSTBExtensionBase();
  return ['stbExtMotorType == STB_EXT_MOTOR_SERVO_360 ? String("SERVO_360") : String("DC")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_motoresConfigurados'] = function() {
  ensureSTBExtensionConfigHelpers();
  return ['stbExtMotorsConfigured()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_velocidadGuardadaMotor'] = function(block) {
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  return ['stbExtGetStoredSpeedPercent("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_motorEnMovimiento'] = function(block) {
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  return ['stbExtIsMotorMoving("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_encoderMotor'] = function(block) {
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  return ['stbExtGetMotorEncoderTicks("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_distanciaRecorridaMotor'] = function(block) {
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  return ['stbExtGetCurrentMotorDistanceCm("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_reiniciarDistanciaMotor'] = function(block) {
  ensureSTBExtensionStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'BOTH';
  return 'stbExtResetMotorDistance("' + motor + '");\n';
};

Blockly.Arduino['arduino_motores_leerTrigger'] = function(block) {
  var pin = block.getFieldValue('PIN') || '0';
  var analogPin = pin === '0' ? 'A0' : 'A1';
  return ['analogRead(' + analogPin + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_diametroRuedaConfigurado'] = function() {
  ensureSTBExtensionBase();
  return ['stbExtMotorConfig.wheelDiameterCm', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_rpmMaxConfigurado'] = function() {
  ensureSTBExtensionBase();
  return ['stbExtMotorConfig.maxRpm', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_motores_anchoEntreRuedasConfigurado'] = function() {
  ensureSTBExtensionBase();
  return ['stbExtMotorConfig.trackWidthCm', Blockly.Arduino.ORDER_ATOMIC];
};

function ensureStbV2MegaRuntime() {
  Blockly.Arduino.definitions_['stb_v2_runtime'] = [
    'struct STBV2BoardConfig {',
    '  float wheelDiameterCm;',
    '  float maxRpm;',
    '  float trackWidthCm;',
    '  bool initialized;',
    '};',
    '',
    'struct STBV2MotorState {',
    '  bool enabled;',
    '  bool configured;',
    '  bool invertDirection;',
    '  bool motionActive;',
    '  bool busy;',
    '  bool targetReached;',
    '  uint8_t sideRole;',
    '  int lastSpeedPercent;',
    '  int appliedSpeedPercent;',
    '  int16_t appliedPwm;',
    '  int32_t encoderTicks;',
    '  int32_t measuredRpmX100;',
    '  int32_t distanceCmX100;',
    '  int32_t targetRpmX100;',
    '  uint16_t lastStopReason;',
    '  uint8_t nodeIndex;',
    '  uint8_t localIndex;',
    '};',
    '',
    'struct STBV2NodeState {',
    '  bool configured;',
    '  bool watchdogLatched;',
    '  bool anyMotorBusy;',
    '  bool rxSynced;',
    '  uint8_t rxIndex;',
    '  uint8_t rxBuffer[16];',
    '  uint8_t lastAckTarget;',
    '  uint8_t lastAckCommand;',
    '  uint8_t lastAckCode;',
    '  uint8_t lastErrorTarget;',
    '  uint8_t lastErrorCode;',
    '  uint8_t lastAlertTrigger;',
    '  uint8_t lastAlertMotorMask;',
    '  uint16_t lastAlertReading;',
    '  uint8_t lastRxSequence;',
    '  uint16_t watchdogTimeoutMs;',
    '  uint32_t lastCommAgeMs;',
    '  unsigned long lastStatusRequestMs;',
    '};',
    '',
    'struct STBV2TriggerState {',
    '  bool enabled;',
    '  bool greaterThan;',
    '  bool latched;',
    '  uint16_t lastReading;',
    '  uint16_t threshold;',
    '  uint8_t targetMask;',
    '};',
    '',
    'const uint8_t STB_V2_NODE_COUNT = 2;',
    'const uint8_t STB_V2_MOTOR_COUNT = 4;',
    'const uint8_t STB_V2_CMD_HEARTBEAT = 0x01;',
    'const uint8_t STB_V2_CMD_CONFIG_BOARD = 0x10;',
    'const uint8_t STB_V2_CMD_CONFIG_MOTOR = 0x11;',
    'const uint8_t STB_V2_CMD_CONFIG_TRIGGER = 0x12;',
    'const uint8_t STB_V2_CMD_MOVE = 0x20;',
    'const uint8_t STB_V2_CMD_STOP = 0x21;',
    'const uint8_t STB_V2_CMD_GET_STATUS = 0x22;',
    'const uint8_t STB_V2_CMD_RESET_ENCODER = 0x23;',
    'const uint8_t STB_V2_CMD_SET_PID = 0x24;',
    'const uint8_t STB_V2_CMD_SET_TRIM = 0x25;',
    'const uint8_t STB_V2_CMD_STATUS_BOARD = 0x80;',
    'const uint8_t STB_V2_CMD_STATUS_MOTOR = 0x81;',
    'const uint8_t STB_V2_CMD_ACK = 0x82;',
    'const uint8_t STB_V2_CMD_MOTION_DONE = 0x83;',
    'const uint8_t STB_V2_CMD_STATUS_MOTOR_EXT = 0x84;',
    'const uint8_t STB_V2_CMD_STATUS_TRIGGER = 0x85;',
    'const uint8_t STB_V2_CMD_ERROR = 0xE0;',
    'const uint8_t STB_V2_CMD_ALERT = 0xE1;',
    'const uint8_t STB_V2_MOVE_HAS_DISTANCE = 0x01;',
    'const uint8_t STB_V2_TRIGGER_ENABLED = 0x01;',
    'const uint8_t STB_V2_TRIGGER_GREATER_THAN = 0x02;',
    'const uint8_t STB_V2_TRIGGER_PIN_A1 = 0x04;',
    'const uint8_t STB_V2_SIDE_NONE = 0;',
    'const uint8_t STB_V2_SIDE_LEFT = 1;',
    'const uint8_t STB_V2_SIDE_RIGHT = 2;',
    'const uint16_t STB_V2_REPORT_MS = 40;',
    'const uint16_t STB_V2_WATCHDOG_MS = 5000;',
    'const float STB_V2_DEFAULT_WHEEL_DIAMETER_CM = 6.5f;',
    'const float STB_V2_DEFAULT_MAX_RPM = 120.0f;',
    'const float STB_V2_DEFAULT_TRACK_WIDTH_CM = 14.0f;',
    'const unsigned long STB_V2_HEARTBEAT_INTERVAL_MS = 250UL;',
    'const unsigned long STB_V2_STATUS_POLL_INTERVAL_MS = 35UL;',
    '',
    'STBV2BoardConfig stbV2BoardConfig = {',
    '  STB_V2_DEFAULT_WHEEL_DIAMETER_CM,',
    '  STB_V2_DEFAULT_MAX_RPM,',
    '  STB_V2_DEFAULT_TRACK_WIDTH_CM,',
    '  false',
    '};',
    '',
    'STBV2MotorState stbV2Motors[STB_V2_MOTOR_COUNT];',
    'STBV2NodeState stbV2Nodes[STB_V2_NODE_COUNT];',
    'STBV2TriggerState stbV2Triggers[STB_V2_NODE_COUNT][2];',
    'unsigned long stbV2LastHeartbeatMs = 0;',
    'unsigned long stbV2LastStatusPollMs = 0;',
    'uint8_t stbV2StatusPollPhase = 0;',
    '',
    '// Motor synchronization state',
    'bool stbV2SyncEnabled = true;',
    'unsigned long stbV2LastSyncMs = 0;',
    'const unsigned long STB_V2_SYNC_INTERVAL_MS = 80UL;',
    'const float STB_V2_SYNC_KP = 0.08f;',
    'const int32_t STB_V2_SYNC_DEADBAND = 60;',
    'int32_t stbV2SyncLeftBaseTicks = 0;',
    'int32_t stbV2SyncRightBaseTicks = 0;',
    'bool stbV2SyncActive = false;',
    '',
    'uint8_t stbV2Checksum(const uint8_t *data) {',
    '  uint8_t sum = 0;',
    '  for (uint8_t i = 0; i < 15; ++i) {',
    '    sum = static_cast<uint8_t>(sum + data[i]);',
    '  }',
    '  return sum;',
    '}',
    '',
    'void stbV2WriteI32(uint8_t *data, uint8_t offset, int32_t value) {',
    '  data[offset + 0] = static_cast<uint8_t>(value & 0xFF);',
    '  data[offset + 1] = static_cast<uint8_t>((value >> 8) & 0xFF);',
    '  data[offset + 2] = static_cast<uint8_t>((value >> 16) & 0xFF);',
    '  data[offset + 3] = static_cast<uint8_t>((value >> 24) & 0xFF);',
    '}',
    '',
    'void stbV2WriteU16(uint8_t *data, uint8_t offset, uint16_t value) {',
    '  data[offset + 0] = static_cast<uint8_t>(value & 0xFF);',
    '  data[offset + 1] = static_cast<uint8_t>((value >> 8) & 0xFF);',
    '}',
    '',
    'int32_t stbV2ReadI32(const uint8_t *data, uint8_t offset) {',
    '  return static_cast<int32_t>(',
    '    (static_cast<uint32_t>(data[offset + 0]) << 0) |',
    '    (static_cast<uint32_t>(data[offset + 1]) << 8) |',
    '    (static_cast<uint32_t>(data[offset + 2]) << 16) |',
    '    (static_cast<uint32_t>(data[offset + 3]) << 24)',
    '  );',
    '}',
    '',
    'uint16_t stbV2ReadU16(const uint8_t *data, uint8_t offset) {',
    '  return static_cast<uint16_t>(',
    '    (static_cast<uint16_t>(data[offset + 0]) << 0) |',
    '    (static_cast<uint16_t>(data[offset + 1]) << 8)',
    '  );',
    '}',
    '',
    'HardwareSerial& stbV2PortForNode(uint8_t nodeIndex) {',
    '  return nodeIndex == 0 ? Serial1 : Serial3;',
    '}',
    '',
    'void stbV2SendFrame(uint8_t nodeIndex, uint8_t cmd, uint8_t target, uint8_t flags, int32_t value1, int32_t value2, uint16_t value3, uint8_t extraByte) {',
    '  uint8_t frame[16] = {0};',
    '  frame[0] = 0xAA;',
    '  frame[1] = cmd;',
    '  frame[2] = target;',
    '  frame[3] = flags;',
    '  stbV2WriteI32(frame, 4, value1);',
    '  stbV2WriteI32(frame, 8, value2);',
    '  stbV2WriteU16(frame, 12, value3);',
    '  frame[14] = extraByte;',
    '  frame[15] = stbV2Checksum(frame);',
    '  stbV2PortForNode(nodeIndex).write(frame, 16);',
    '}',
    '',
    'void stbV2PumpSerial(uint8_t nodeIndex) {',
    '  HardwareSerial &port = stbV2PortForNode(nodeIndex);',
    '  STBV2NodeState &node = stbV2Nodes[nodeIndex];',
    '  while (port.available() > 0) {',
    '    uint8_t incoming = static_cast<uint8_t>(port.read());',
    '    if (node.rxIndex == 0) {',
    '      if (incoming != 0xAA) {',
    '        continue;',
    '      }',
    '      node.rxBuffer[node.rxIndex++] = incoming;',
    '      node.rxSynced = true;',
    '      continue;',
    '    }',
    '    if (incoming == 0xAA && node.rxIndex != 0) {',
    '      node.rxBuffer[0] = incoming;',
    '      node.rxIndex = 1;',
    '      node.rxSynced = true;',
    '      continue;',
    '    }',
    '    node.rxBuffer[node.rxIndex++] = incoming;',
    '    if (node.rxIndex < 16) {',
    '      continue;',
    '    }',
    '    node.rxIndex = 0;',
    '    if (stbV2Checksum(node.rxBuffer) != node.rxBuffer[15]) {',
    '      continue;',
    '    }',
    '    stbV2HandleFrame(nodeIndex, node.rxBuffer);',
    '  }',
    '}',
    '',
    'void stbV2SendHeartbeat(uint8_t nodeIndex) {',
    '  stbV2SendFrame(nodeIndex, STB_V2_CMD_HEARTBEAT, 0, 0, 0, 0, 0, 0);',
    '}',
    '',
    'void stbV2RequestStatus(uint8_t nodeIndex, uint8_t target) {',
    '  stbV2SendFrame(nodeIndex, STB_V2_CMD_GET_STATUS, target, 0, 0, 0, 0, 0);',
    '}',
    '',
    'void stbV2InitMotorMap() {',
    '  stbV2Motors[0] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0UL};',
    '  stbV2Motors[1] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0UL};',
    '  stbV2Motors[2] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0UL};',
    '  stbV2Motors[3] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0UL};',
    '  for (uint8_t i = 0; i < STB_V2_NODE_COUNT; ++i) {',
    '    stbV2Nodes[i] = {false, false, false, false, 0, {0}, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0UL, 0UL};',
    '    stbV2Triggers[i][0] = {false, false, false, 0, 0, 0};',
    '    stbV2Triggers[i][1] = {false, false, false, 0, 0, 0};',
    '  }',
    '}',
    '',
    'int8_t stbV2MotorIndexFromNodeLocal(uint8_t nodeIndex, uint8_t localIndex) {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2Motors[i].nodeIndex == nodeIndex && stbV2Motors[i].localIndex == localIndex) {',
    '      return static_cast<int8_t>(i);',
    '    }',
    '  }',
    '  return -1;',
    '}',
    '',
    'void stbV2HandleBoardStatus(uint8_t nodeIndex, const uint8_t *frame) {',
    '  STBV2NodeState &node = stbV2Nodes[nodeIndex];',
    '  node.configured = (frame[3] & 0x01) != 0;',
    '  node.watchdogLatched = (frame[3] & 0x02) != 0;',
    '  node.anyMotorBusy = (frame[3] & 0x04) != 0;',
    '  node.lastCommAgeMs = static_cast<uint32_t>(stbV2ReadI32(frame, 4));',
    '  node.watchdogTimeoutMs = stbV2ReadU16(frame, 12);',
    '}',
    '',
    'void stbV2HandleMotorStatus(uint8_t nodeIndex, const uint8_t *frame) {',
    '  int8_t motorIndex = stbV2MotorIndexFromNodeLocal(nodeIndex, frame[2]);',
    '  if (motorIndex < 0) {',
    '    return;',
    '  }',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  motor.configured = (frame[3] & 0x10) != 0;',
    '  motor.enabled = (frame[3] & 0x20) != 0;',
    '  motor.busy = (frame[3] & 0x40) != 0;',
    '  motor.targetReached = (frame[3] & 0x80) != 0;',
    '  motor.encoderTicks = stbV2ReadI32(frame, 4);',
    '  motor.measuredRpmX100 = stbV2ReadI32(frame, 8);',
    '  motor.appliedPwm = static_cast<int16_t>(stbV2ReadU16(frame, 12));',
    '  if (!motor.busy) {',
    '    motor.motionActive = false;',
    '    if (motor.appliedPwm == 0) {',
    '      motor.appliedSpeedPercent = 0;',
    '    }',
    '  }',
    '}',
    '',
    'void stbV2HandleMotorExtendedStatus(uint8_t nodeIndex, const uint8_t *frame) {',
    '  int8_t motorIndex = stbV2MotorIndexFromNodeLocal(nodeIndex, frame[2]);',
    '  if (motorIndex < 0) {',
    '    return;',
    '  }',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  motor.distanceCmX100 = stbV2ReadI32(frame, 4);',
    '  motor.targetRpmX100 = stbV2ReadI32(frame, 8);',
    '  motor.lastStopReason = stbV2ReadU16(frame, 12);',
    '}',
    '',
    'void stbV2HandleTriggerStatus(uint8_t nodeIndex, const uint8_t *frame) {',
    '  uint8_t triggerIndex = frame[2];',
    '  if (triggerIndex > 1) {',
    '    return;',
    '  }',
    '  STBV2TriggerState &trigger = stbV2Triggers[nodeIndex][triggerIndex];',
    '  trigger.enabled = (frame[3] & 0x01) != 0;',
    '  trigger.greaterThan = (frame[3] & 0x02) != 0;',
    '  trigger.latched = (frame[3] & 0x04) != 0;',
    '  trigger.lastReading = static_cast<uint16_t>(stbV2ReadI32(frame, 4));',
    '  trigger.threshold = static_cast<uint16_t>(stbV2ReadI32(frame, 8));',
    '  trigger.targetMask = static_cast<uint8_t>(stbV2ReadU16(frame, 12) & 0xFF);',
    '}',
    '',
    'void stbV2HandleAck(uint8_t nodeIndex, const uint8_t *frame) {',
    '  STBV2NodeState &node = stbV2Nodes[nodeIndex];',
    '  node.lastAckTarget = frame[2];',
    '  node.lastAckCode = frame[3];',
    '  node.lastAckCommand = static_cast<uint8_t>(stbV2ReadI32(frame, 4) & 0xFF);',
    '}',
    '',
    'void stbV2HandleMotionDone(uint8_t nodeIndex, const uint8_t *frame) {',
    '  int8_t motorIndex = stbV2MotorIndexFromNodeLocal(nodeIndex, frame[2]);',
    '  if (motorIndex < 0) {',
    '    return;',
    '  }',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  motor.lastStopReason = frame[3];',
    '  motor.encoderTicks = stbV2ReadI32(frame, 4);',
    '  motor.measuredRpmX100 = stbV2ReadI32(frame, 8);',
    '  motor.appliedPwm = static_cast<int16_t>(stbV2ReadU16(frame, 12));',
    '  motor.motionActive = false;',
    '  motor.busy = false;',
    '  motor.targetReached = frame[3] == 0;',
    '  motor.appliedSpeedPercent = 0;',
    '}',
    '',
    'void stbV2HandleError(uint8_t nodeIndex, const uint8_t *frame) {',
    '  STBV2NodeState &node = stbV2Nodes[nodeIndex];',
    '  node.lastErrorTarget = frame[2];',
    '  node.lastErrorCode = frame[3];',
    '}',
    '',
    'void stbV2HandleAlert(uint8_t nodeIndex, const uint8_t *frame) {',
    '  STBV2NodeState &node = stbV2Nodes[nodeIndex];',
    '  node.lastAlertTrigger = frame[2];',
    '  node.lastAlertMotorMask = frame[3];',
    '  node.lastAlertReading = static_cast<uint16_t>(stbV2ReadI32(frame, 4));',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2Motors[i].nodeIndex != nodeIndex) {',
    '      continue;',
    '    }',
    '    if ((frame[3] & (1u << stbV2Motors[i].localIndex)) == 0) {',
    '      continue;',
    '    }',
    '    stbV2Motors[i].motionActive = false;',
    '    stbV2Motors[i].busy = false;',
    '    stbV2Motors[i].targetReached = false;',
    '    stbV2Motors[i].appliedSpeedPercent = 0;',
    '    stbV2Motors[i].lastStopReason = 2;',
    '  }',
    '}',
    '',
    'void stbV2HandleFrame(uint8_t nodeIndex, const uint8_t *frame) {',
    '  stbV2Nodes[nodeIndex].lastRxSequence = frame[14];',
    '  switch (frame[1]) {',
    '    case STB_V2_CMD_STATUS_BOARD:',
    '      stbV2HandleBoardStatus(nodeIndex, frame);',
    '      break;',
    '    case STB_V2_CMD_STATUS_MOTOR:',
    '      stbV2HandleMotorStatus(nodeIndex, frame);',
    '      break;',
    '    case STB_V2_CMD_ACK:',
    '      stbV2HandleAck(nodeIndex, frame);',
    '      break;',
    '    case STB_V2_CMD_MOTION_DONE:',
    '      stbV2HandleMotionDone(nodeIndex, frame);',
    '      break;',
    '    case STB_V2_CMD_STATUS_MOTOR_EXT:',
    '      stbV2HandleMotorExtendedStatus(nodeIndex, frame);',
    '      break;',
    '    case STB_V2_CMD_STATUS_TRIGGER:',
    '      stbV2HandleTriggerStatus(nodeIndex, frame);',
    '      break;',
    '    case STB_V2_CMD_ERROR:',
    '      stbV2HandleError(nodeIndex, frame);',
    '      break;',
    '    case STB_V2_CMD_ALERT:',
    '      stbV2HandleAlert(nodeIndex, frame);',
    '      break;',
    '  }',
    '}',
    '',
    'void stbV2SendConfigBoardToNode(uint8_t nodeIndex) {',
    '  stbV2SendFrame(nodeIndex, STB_V2_CMD_CONFIG_BOARD, 0, 0, 0, STB_V2_WATCHDOG_MS, STB_V2_REPORT_MS, 0);',
    '}',
    '',
    'void stbV2InitRuntime() {',
    '  if (stbV2BoardConfig.initialized) {',
    '    return;',
    '  }',
    '  Serial1.begin(115200);',
    '  Serial3.begin(115200);',
    '  delay(1500);',
    '  stbV2InitMotorMap();',
    '  for (uint8_t attempt = 0; attempt < 2; ++attempt) {',
    '    stbV2SendConfigBoardToNode(0);',
    '    delay(80);',
    '    stbV2PumpSerial(0);',
    '  }',
    '  for (uint8_t attempt = 0; attempt < 2; ++attempt) {',
    '    stbV2SendConfigBoardToNode(1);',
    '    delay(80);',
    '    stbV2PumpSerial(1);',
    '  }',
    '  stbV2BoardConfig.initialized = true;',
    '  stbV2LastHeartbeatMs = millis();',
    '  stbV2LastStatusPollMs = millis();',
    '}',
    '',
    'int8_t stbV2FindMotorBySide(uint8_t sideRole) {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2Motors[i].configured && stbV2Motors[i].enabled && stbV2Motors[i].sideRole == sideRole) {',
    '      return static_cast<int8_t>(i);',
    '    }',
    '  }',
    '  return -1;',
    '}',
    '',
    'void stbV2StartSync() {',
    '  int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT);',
    '  int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT);',
    '  if (leftIdx < 0 || rightIdx < 0) {',
    '    stbV2SyncActive = false;',
    '    return;',
    '  }',
    '  stbV2SyncLeftBaseTicks = stbV2Motors[leftIdx].encoderTicks;',
    '  stbV2SyncRightBaseTicks = stbV2Motors[rightIdx].encoderTicks;',
    '  stbV2SyncActive = true;',
    '  stbV2LastSyncMs = millis();',
    '}',
    '',
    'void stbV2StopSync() {',
    '  stbV2SyncActive = false;',
    '}',
    '',
    'void stbV2SyncMotors() {',
    '  if (!stbV2SyncEnabled || !stbV2SyncActive) {',
    '    return;',
    '  }',
    '  unsigned long now = millis();',
    '  if (now - stbV2LastSyncMs < STB_V2_SYNC_INTERVAL_MS) {',
    '    return;',
    '  }',
    '  stbV2LastSyncMs = now;',
    '',
    '  int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT);',
    '  int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT);',
    '  if (leftIdx < 0 || rightIdx < 0) {',
    '    stbV2SyncActive = false;',
    '    return;',
    '  }',
    '',
    '  STBV2MotorState &leftMotor = stbV2Motors[leftIdx];',
    '  STBV2MotorState &rightMotor = stbV2Motors[rightIdx];',
    '',
    '  if (!leftMotor.motionActive || !rightMotor.motionActive) {',
    '    stbV2SyncActive = false;',
    '    return;',
    '  }',
    '',
    '  int32_t leftDelta = labs(leftMotor.encoderTicks - stbV2SyncLeftBaseTicks);',
    '  int32_t rightDelta = labs(rightMotor.encoderTicks - stbV2SyncRightBaseTicks);',
    '  int32_t diff = leftDelta - rightDelta;',
    '',
    '  if (labs(diff) <= STB_V2_SYNC_DEADBAND) {',
    '    return;',
    '  }',
    '',
    '  int baseSpeed = abs(leftMotor.lastSpeedPercent);',
    '  if (baseSpeed < 20) {',
    '    return;',
    '  }',
    '',
    '  float correction = diff * STB_V2_SYNC_KP;',
    '  correction = constrain(correction, -15.0f, 15.0f);',
    '',
    '  int leftNewSpeed = baseSpeed;',
    '  int rightNewSpeed = baseSpeed;',
    '',
    '  if (diff > 0) {',
    '    leftNewSpeed = constrain(baseSpeed - static_cast<int>(correction), 20, 100);',
    '  } else {',
    '    rightNewSpeed = constrain(baseSpeed + static_cast<int>(correction), 20, 100);',
    '  }',
    '',
    '  int leftSign = leftMotor.appliedSpeedPercent < 0 ? -1 : 1;',
    '  int rightSign = rightMotor.appliedSpeedPercent < 0 ? -1 : 1;',
    '  int leftSigned = leftNewSpeed * leftSign;',
    '  int rightSigned = rightNewSpeed * rightSign;',
    '',
    '  if (leftMotor.appliedSpeedPercent != leftSigned) {',
    '    stbV2SendFrame(leftMotor.nodeIndex, STB_V2_CMD_MOVE, leftMotor.localIndex, 0, 0, leftSigned * 10, 0, 0);',
    '    leftMotor.appliedSpeedPercent = leftSigned;',
    '  }',
    '  if (rightMotor.appliedSpeedPercent != rightSigned) {',
    '    stbV2SendFrame(rightMotor.nodeIndex, STB_V2_CMD_MOVE, rightMotor.localIndex, 0, 0, rightSigned * 10, 0, 0);',
    '    rightMotor.appliedSpeedPercent = rightSigned;',
    '  }',
    '}',
    '',
    'void stbV2RuntimeTick() {',
    '  if (!stbV2BoardConfig.initialized) {',
    '    return;',
    '  }',
    '  stbV2PumpSerial(0);',
    '  stbV2PumpSerial(1);',
    '  unsigned long now = millis();',
    '  if (millis() - stbV2LastHeartbeatMs >= STB_V2_HEARTBEAT_INTERVAL_MS) {',
    '    stbV2SendHeartbeat(0);',
    '    stbV2SendHeartbeat(1);',
    '    stbV2LastHeartbeatMs = now;',
    '  }',
    '  if (now - stbV2LastStatusPollMs >= STB_V2_STATUS_POLL_INTERVAL_MS) {',
    '    uint8_t nodeIndex = stbV2StatusPollPhase / 3;',
    '    uint8_t phaseWithinNode = stbV2StatusPollPhase % 3;',
    '    uint8_t target = phaseWithinNode == 0 ? 0xFF : (phaseWithinNode == 1 ? 0xFC : 0xFB);',
    '    stbV2RequestStatus(nodeIndex, target);',
    '    stbV2Nodes[nodeIndex].lastStatusRequestMs = now;',
    '    stbV2LastStatusPollMs = now;',
    '    stbV2StatusPollPhase = static_cast<uint8_t>((stbV2StatusPollPhase + 1) % 6);',
    '  }',
    '  stbV2SyncMotors();',
    '}',
    '',
    'void stbV2SetBoardDefaults(float wheelDiameterCm, float maxRpm, float trackWidthCm) {',
    '  stbV2BoardConfig.wheelDiameterCm = wheelDiameterCm > 0 ? wheelDiameterCm : STB_V2_DEFAULT_WHEEL_DIAMETER_CM;',
    '  stbV2BoardConfig.maxRpm = maxRpm > 0 ? maxRpm : STB_V2_DEFAULT_MAX_RPM;',
    '  stbV2BoardConfig.trackWidthCm = trackWidthCm > 0 ? trackWidthCm : STB_V2_DEFAULT_TRACK_WIDTH_CM;',
    '}',
    '',
    'void stbV2ConfigureMotor(uint8_t motorIndex, uint8_t sideRole) {',
    '  stbV2InitRuntime();',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  motor.enabled = true;',
    '  motor.configured = true;',
    '  motor.sideRole = sideRole;',
    '  motor.motionActive = false;',
    '  motor.appliedSpeedPercent = 0;',
    '  motor.timedMoveStopAtMs = 0UL;',
    '  uint8_t flags = 0x01;',
    '  if (motor.invertDirection) {',
    '    flags |= 0x02;',
    '  }',
    '  flags |= static_cast<uint8_t>((sideRole & 0x03) << 2);',
    '  int32_t diameterMm = lroundf(stbV2BoardConfig.wheelDiameterCm * 10.0f);',
    '  int32_t rpmX100 = lroundf(stbV2BoardConfig.maxRpm * 100.0f);',
    '  stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_CONFIG_MOTOR, motor.localIndex, flags, diameterMm, rpmX100, 0, 0);',
    '  delay(100);',
    '  stbV2PumpSerial(motor.nodeIndex);',
    '}',
    '',
    'void stbV2SetDirection(uint8_t motorIndex, bool inverted) {',
    '  stbV2InitRuntime();',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  if (motor.invertDirection == inverted) {',
    '    return;',
    '  }',
    '  motor.invertDirection = inverted;',
    '  if (motor.configured) {',
    '    stbV2ConfigureMotor(motorIndex, motor.sideRole);',
    '  }',
    '}',
    '',
    'void stbV2SetSpeed(uint8_t motorIndex, int speedPercent) {',
    '  stbV2Motors[motorIndex].lastSpeedPercent = constrain(speedPercent, -100, 100);',
    '}',
    '',
    'bool stbV2MotorInMotionGroup(uint8_t motorIndex) {',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  return motor.enabled && motor.configured && (motor.sideRole == STB_V2_SIDE_LEFT || motor.sideRole == STB_V2_SIDE_RIGHT);',
    '}',
    '',
    'int8_t stbV2SelectorToSingleMotorIndex(const String& selector) {',
    '  if (selector == "A1") {',
    '    return 0;',
    '  }',
    '  if (selector == "A2") {',
    '    return 1;',
    '  }',
    '  if (selector == "B3") {',
    '    return 2;',
    '  }',
    '  if (selector == "B4") {',
    '    return 3;',
    '  }',
    '  return -1;',
    '}',
    '',
    'bool stbV2SelectorMatchesMotor(const String& selector, uint8_t motorIndex) {',
    '  int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector);',
    '  if (singleMotor >= 0) {',
    '    return static_cast<uint8_t>(singleMotor) == motorIndex;',
    '  }',
    '  if (selector == "ALL") {',
    '    return true;',
    '  }',
    '  return selector == "MOTION" && stbV2MotorInMotionGroup(motorIndex);',
    '}',
    '',
    'uint8_t stbV2MotorMaskForNodeSelector(uint8_t nodeIndex, const String& selector) {',
    '  uint8_t mask = 0;',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2Motors[i].nodeIndex != nodeIndex) {',
    '      continue;',
    '    }',
    '    if (stbV2SelectorMatchesMotor(selector, i)) {',
    '      mask |= static_cast<uint8_t>(1u << stbV2Motors[i].localIndex);',
    '    }',
    '  }',
    '  return mask;',
    '}',
    '',
    'bool stbV2ParseTriggerSelector(const String& selector, uint8_t &nodeIndex, uint8_t &triggerIndex, bool &useA1) {',
    '  if (selector == "NA_A0") { nodeIndex = 0; triggerIndex = 0; useA1 = false; return true; }',
    '  if (selector == "NA_A1") { nodeIndex = 0; triggerIndex = 1; useA1 = true; return true; }',
    '  if (selector == "NB_A0") { nodeIndex = 1; triggerIndex = 0; useA1 = false; return true; }',
    '  if (selector == "NB_A1") { nodeIndex = 1; triggerIndex = 1; useA1 = true; return true; }',
    '  return false;',
    '}',
    '',
    'void stbV2SetSpeedBySelector(const String& selector, int speedPercent) {',
    '  int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector);',
    '  if (singleMotor >= 0) {',
    '    stbV2SetSpeed(static_cast<uint8_t>(singleMotor), speedPercent);',
    '    return;',
    '  }',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) {',
    '      stbV2SetSpeed(i, speedPercent);',
    '    }',
    '  }',
    '}',
    '',
    'void stbV2SoftStartMotionPwm(bool reverseMotion) {',
    '  const uint8_t steps = 7;',
    '  const unsigned long stepDelayMs = 35UL;',
    '  int targets[STB_V2_MOTOR_COUNT] = {0, 0, 0, 0};',
    '  bool anyMotion = false;',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (!stbV2MotorInMotionGroup(i)) {',
    '      continue;',
    '    }',
    '    int target = abs(stbV2Motors[i].lastSpeedPercent);',
    '    if (target < 20) { target = 20; }',
    '    targets[i] = reverseMotion ? -target : target;',
    '    anyMotion = true;',
    '  }',
    '  if (!anyMotion) {',
    '    return;',
    '  }',
    '  for (uint8_t step = 1; step <= steps; ++step) {',
    '    for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '      if (!stbV2MotorInMotionGroup(i)) {',
    '        continue;',
    '      }',
    '      int target = targets[i];',
    '      int magnitude = abs(target);',
    '      int ramped = static_cast<int>(lroundf((static_cast<float>(magnitude) * static_cast<float>(step)) / static_cast<float>(steps)));',
    '      if (ramped < 18) { ramped = 18; }',
    '      stbV2MoveMotorPwm(i, target < 0 ? -ramped : ramped);',
    '    }',
    '    unsigned long settleStart = millis();',
    '    while (millis() - settleStart < stepDelayMs) {',
    '      stbV2RuntimeTick();',
    '      delay(1);',
    '    }',
    '  }',
    '}',
    '',
    'int32_t stbV2SoftStartBaseline[STB_V2_MOTOR_COUNT] = {0, 0, 0, 0};',
    'void stbV2CaptureSoftStartBaseline() {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    stbV2SoftStartBaseline[i] = stbV2Motors[i].distanceCmX100;',
    '  }',
    '}',
    'float stbV2AverageSoftStartDeltaCm() {',
    '  float total = 0.0f;',
    '  uint8_t count = 0;',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (!stbV2MotorInMotionGroup(i)) {',
    '      continue;',
    '    }',
    '    total += fabsf(static_cast<float>(stbV2Motors[i].distanceCmX100 - stbV2SoftStartBaseline[i]) / 100.0f);',
    '    count++;',
    '  }',
    '  if (count == 0) {',
    '    return 0.0f;',
    '  }',
    '  return total / count;',
    '}',
    'int32_t stbV2RemainingDistanceAfterSoftStart(int32_t requestedDistanceMm) {',
    '  int32_t movedMm = lroundf(stbV2AverageSoftStartDeltaCm() * 10.0f);',
    '  int32_t remainingMm = abs(requestedDistanceMm) - movedMm;',
    '  if (remainingMm < 0) {',
    '    remainingMm = 0;',
    '  }',
    '  return requestedDistanceMm < 0 ? -remainingMm : remainingMm;',
    '}',
    '',
    'void stbV2MoveBySelector(const String& selector) {',
    '  int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector);',
    '  if (singleMotor >= 0) {',
    '    stbV2MoveMotorPwm(static_cast<uint8_t>(singleMotor), stbV2Motors[singleMotor].lastSpeedPercent);',
    '    return;',
    '  }',
    '  if (selector == "MOTION" && stbV2HasMotionPair()) {',
    '    stbV2PrepareGyroForSync();',
    '    stbV2StartSync();',
    '    stbV2SoftStartMotionPwm(false);',
    '    return;',
    '  }',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) {',
    '      stbV2MoveMotorPwm(i, stbV2Motors[i].lastSpeedPercent);',
    '    }',
    '  }',
    '}',
    '',
    'void stbV2ReverseBySelector(const String& selector) {',
    '  int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector);',
    '  if (singleMotor >= 0) {',
    '    stbV2MoveMotorPwm(static_cast<uint8_t>(singleMotor), -abs(stbV2Motors[singleMotor].lastSpeedPercent));',
    '    return;',
    '  }',
    '  if (selector == "MOTION" && stbV2HasMotionPair()) {',
    '    stbV2PrepareGyroForSync();',
    '    stbV2StartSync();',
    '    stbV2SoftStartMotionPwm(true);',
    '    return;',
    '  }',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) {',
    '      stbV2MoveMotorPwm(i, -abs(stbV2Motors[i].lastSpeedPercent));',
    '    }',
    '  }',
    '}',
    '',
    'void stbV2StopBySelector(const String& selector) {',
    '  stbV2StopSync();',
    '  int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector);',
    '  if (singleMotor >= 0) {',
    '    stbV2StopMotorByIndex(static_cast<uint8_t>(singleMotor));',
    '    return;',
    '  }',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) {',
    '      stbV2StopMotorByIndex(i);',
    '    }',
    '  }',
    '}',
    '',
    'float stbV2WheelCircumferenceCm() {',
    '  return 3.1415926f * stbV2BoardConfig.wheelDiameterCm;',
    '}',
    '',
    'int32_t stbV2DistanceValueToMm(float value, const String& unit) {',
    '  float magnitude = value < 0 ? -value : value;',
    '  float distanceCm = magnitude;',
    '  if (unit == "ROTATIONS") {',
    '    distanceCm = magnitude * stbV2WheelCircumferenceCm();',
    '  } else if (unit == "DEGREES") {',
    '    distanceCm = (magnitude / 360.0f) * stbV2WheelCircumferenceCm();',
    '  }',
    '  int32_t distanceMm = lroundf(distanceCm * 10.0f);',
    '  return value < 0 ? -distanceMm : distanceMm;',
    '}',
    '',
    'int32_t stbV2TurnValueToWheelDistanceMm(float value, const String& unit) {',
    '  float magnitude = value < 0 ? -value : value;',
    '  float distanceCm = 0.0f;',
    '  if (unit == "ROTATIONS") {',
    '    distanceCm = magnitude * stbV2WheelCircumferenceCm();',
    '  } else {',
    '    distanceCm = 3.1415926f * stbV2BoardConfig.trackWidthCm * (magnitude / 360.0f);',
    '  }',
    '  return lroundf(distanceCm * 10.0f);',
    '}',
    '',
    'void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) {',
    '  stbV2RuntimeTick();',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  int motionSign = distanceMm < 0 ? -1 : 1;',
    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',
    '  int commandedSpeed = abs(constrainedSpeed) * motionSign;',
    '  uint8_t flags = STB_V2_MOVE_HAS_DISTANCE;',
    '  stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, abs(distanceMm), commandedSpeed * 10, 0, 0);',
    '  motor.motionActive = distanceMm != 0;',
    '  motor.busy = distanceMm != 0;',
    '  motor.targetReached = false;',
    '  motor.appliedSpeedPercent = commandedSpeed;',
    '}',
    '',
    'void stbV2MoveDistanceBySelector(const String& selector, int32_t distanceMm, int speedPercent) {',
    '  if (selector == "MOTION" && stbV2HasMotionPair()) {',
    '    stbV2PrepareGyroForSync();',
    '    stbV2StartSync();',
    '    stbV2CaptureSoftStartBaseline();',
    '    stbV2SoftStartMotionPwm(distanceMm < 0);',
    '    int32_t remainingDistanceMm = stbV2RemainingDistanceAfterSoftStart(distanceMm);',
    '    if (remainingDistanceMm == 0) {',
    '      stbV2StopBySelector(selector);',
    '      return;',
    '    }',
    '    for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '      if (stbV2SelectorMatchesMotor(selector, i)) {',
    '        stbV2MoveDistanceByIndex(i, remainingDistanceMm, speedPercent);',
    '      }',
    '    }',
    '    return;',
    '  }',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2SelectorMatchesMotor(selector, i)) {',
    '      stbV2MoveDistanceByIndex(i, distanceMm, speedPercent);',
    '    }',
    '  }',
    '}',
    '',
    'void stbV2TurnContinuous(const String& side) {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (!stbV2MotorInMotionGroup(i)) {',
    '      continue;',
    '    }',
    '    int speedPercent = abs(stbV2Motors[i].lastSpeedPercent);',
    '    bool isLeft = stbV2Motors[i].sideRole == STB_V2_SIDE_LEFT;',
    '    int signedSpeed = 0;',
    '    if (side == "RIGHT") {',
    '      signedSpeed = isLeft ? speedPercent : -speedPercent;',
    '    } else {',
    '      signedSpeed = isLeft ? -speedPercent : speedPercent;',
    '    }',
    '    stbV2MoveMotorPwm(i, signedSpeed);',
    '  }',
    '}',
    '',
    'void stbV2TurnByAmount(const String& side, float value, const String& unit, int speedPercent) {',
    '  int32_t wheelDistanceMm = stbV2TurnValueToWheelDistanceMm(value, unit);',
    '  if (wheelDistanceMm == 0) {',
    '    return;',
    '  }',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (!stbV2MotorInMotionGroup(i)) {',
    '      continue;',
    '    }',
    '    bool isLeft = stbV2Motors[i].sideRole == STB_V2_SIDE_LEFT;',
    '    int32_t signedDistance = 0;',
    '    if (side == "RIGHT") {',
    '      signedDistance = isLeft ? wheelDistanceMm : -wheelDistanceMm;',
    '    } else {',
    '      signedDistance = isLeft ? -wheelDistanceMm : wheelDistanceMm;',
    '    }',
    '    stbV2MoveDistanceByIndex(i, signedDistance, speedPercent);',
    '  }',
    '}',
    '',
    'unsigned long stbV2DurationToMs(float value, const String& unit) {',
    '  float safeValue = value < 0 ? 0 : value;',
    '  if (unit == "SECONDS") {',
    '    return static_cast<unsigned long>(safeValue * 1000.0f);',
    '  }',
    '  return static_cast<unsigned long>(safeValue);',
    '}',
    '',
    'bool stbV2MotorsConfigured() {',
    '  bool hasMotionMotor = false;',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (!stbV2MotorInMotionGroup(i)) {',
    '      continue;',
    '    }',
    '    hasMotionMotor = true;',
    '    if (!(stbV2Motors[i].configured && stbV2Motors[i].enabled)) {',
    '      return false;',
    '    }',
    '  }',
    '  return hasMotionMotor;',
    '}',
    '',
    'float stbV2AverageMetricBySelector(const String& selector, uint8_t metricType) {',
    '  float total = 0.0f;',
    '  uint8_t count = 0;',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (!stbV2SelectorMatchesMotor(selector, i)) {',
    '      continue;',
    '    }',
    '    count++;',
    '    switch (metricType) {',
    '      case 0:',
    '        total += static_cast<float>(stbV2Motors[i].lastSpeedPercent);',
    '        break;',
    '      case 1:',
    '        total += static_cast<float>(stbV2Motors[i].measuredRpmX100) / 100.0f;',
    '        break;',
    '      case 2:',
    '        total += static_cast<float>(stbV2Motors[i].encoderTicks);',
    '        break;',
    '      case 3:',
    '        total += static_cast<float>(stbV2Motors[i].distanceCmX100) / 100.0f;',
    '        break;',
    '    }',
    '  }',
    '  if (count == 0) {',
    '    return 0.0f;',
    '  }',
    '  return total / count;',
    '}',
    '',
    'float stbV2GetStoredSpeedPercent(const String& selector) {',
    '  return stbV2AverageMetricBySelector(selector, 0);',
    '}',
    '',
    'float stbV2GetCurrentMotorRpm(const String& selector) {',
    '  return stbV2AverageMetricBySelector(selector, 1);',
    '}',
    '',
    'float stbV2GetEncoderValue(const String& selector) {',
    '  return stbV2AverageMetricBySelector(selector, 2);',
    '}',
    '',
    'float stbV2GetDistanceCm(const String& selector) {',
    '  return stbV2AverageMetricBySelector(selector, 3);',
    '}',
    '',
    'bool stbV2IsMotorMoving(const String& selector) {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2SelectorMatchesMotor(selector, i) && (stbV2Motors[i].motionActive || stbV2Motors[i].busy)) {',
    '      return true;',
    '    }',
    '  }',
    '  return false;',
    '}',
    '',
    'void stbV2ResetDistanceBySelector(const String& selector) {',
    '  for (uint8_t nodeIndex = 0; nodeIndex < STB_V2_NODE_COUNT; ++nodeIndex) {',
    '    uint8_t mask = stbV2MotorMaskForNodeSelector(nodeIndex, selector);',
    '    if (mask == 0) {',
    '      continue;',
    '    }',
    '    stbV2SendFrame(nodeIndex, STB_V2_CMD_RESET_ENCODER, mask, 0, 0, 0, 0, 0);',
    '    for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '      if (stbV2Motors[i].nodeIndex != nodeIndex) {',
    '        continue;',
    '      }',
    '      if ((mask & (1u << stbV2Motors[i].localIndex)) == 0) {',
    '        continue;',
    '      }',
    '      stbV2Motors[i].encoderTicks = 0;',
    '      stbV2Motors[i].distanceCmX100 = 0;',
    '    }',
    '  }',
    '}',
    '',
    'void stbV2ConfigureTriggerBySelector(const String& triggerSelector, bool greaterThan, int threshold, const String& targetSelector) {',
    '  uint8_t nodeIndex = 0;',
    '  uint8_t triggerIndex = 0;',
    '  bool useA1 = false;',
    '  if (!stbV2ParseTriggerSelector(triggerSelector, nodeIndex, triggerIndex, useA1)) {',
    '    return;',
    '  }',
    '  uint8_t mask = stbV2MotorMaskForNodeSelector(nodeIndex, targetSelector);',
    '  uint8_t flags = 0;',
    '  if (mask != 0) {',
    '    flags |= STB_V2_TRIGGER_ENABLED;',
    '  }',
    '  if (greaterThan) {',
    '    flags |= STB_V2_TRIGGER_GREATER_THAN;',
    '  }',
    '  if (useA1) {',
    '    flags |= STB_V2_TRIGGER_PIN_A1;',
    '  }',
    '  stbV2SendFrame(nodeIndex, STB_V2_CMD_CONFIG_TRIGGER, triggerIndex, flags, 0, 0, static_cast<uint16_t>(threshold), mask);',
    '}',
    '',
    'void stbV2DisableTriggerBySelector(const String& triggerSelector) {',
    '  uint8_t nodeIndex = 0;',
    '  uint8_t triggerIndex = 0;',
    '  bool useA1 = false;',
    '  if (!stbV2ParseTriggerSelector(triggerSelector, nodeIndex, triggerIndex, useA1)) {',
    '    return;',
    '  }',
    '  uint8_t flags = useA1 ? STB_V2_TRIGGER_PIN_A1 : 0;',
    '  stbV2SendFrame(nodeIndex, STB_V2_CMD_CONFIG_TRIGGER, triggerIndex, flags, 0, 0, 0, 0);',
    '  stbV2Triggers[nodeIndex][triggerIndex] = {false, false, false, 0, 0, 0};',
    '}',
    '',
    'void stbV2DisableAllTriggers() {',
    '  stbV2DisableTriggerBySelector("NA_A0");',
    '  stbV2DisableTriggerBySelector("NA_A1");',
    '  stbV2DisableTriggerBySelector("NB_A0");',
    '  stbV2DisableTriggerBySelector("NB_A1");',
    '}',
    '',
    'String stbV2StopReasonText(uint16_t reason) {',
    '  switch (reason) {',
    '    case 0: return "objetivo";',
    '    case 1: return "comando";',
    '    case 2: return "trigger";',
    '    case 3: return "watchdog";',
    '    default: return "desconocido";',
    '  }',
    '}',
    '',
    'String stbV2GetLastStopReason(const String& selector) {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2SelectorMatchesMotor(selector, i)) {',
    '      return stbV2StopReasonText(stbV2Motors[i].lastStopReason);',
    '    }',
    '  }',
    '  return "ninguno";',
    '}',
    '',
    'int stbV2GetLastErrorCode(uint8_t nodeIndex) {',
    '  return nodeIndex < STB_V2_NODE_COUNT ? stbV2Nodes[nodeIndex].lastErrorCode : 0;',
    '}',
    '',
    'void stbV2MoveMotorPwm(uint8_t motorIndex, int speedPercent) {',
    '  stbV2RuntimeTick();',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',
    '  if (motor.motionActive && motor.appliedSpeedPercent == constrainedSpeed) {',
    '    return;',
    '  }',
    '  int32_t speedPctX10 = constrainedSpeed * 10;',
    '  stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, 0, 0, speedPctX10, 0, 0);',
    '  motor.motionActive = constrainedSpeed != 0;',
    '  motor.busy = constrainedSpeed != 0;',
    '  motor.targetReached = false;',
    '  motor.appliedSpeedPercent = constrainedSpeed;',
    '}',
    '',
    'void stbV2StopMotorByIndex(uint8_t motorIndex) {',
    '  stbV2RuntimeTick();',
    '  STBV2MotorState &motor = stbV2Motors[motorIndex];',
    '  if (!motor.motionActive && motor.appliedSpeedPercent == 0) {',
    '    return;',
    '  }',
    '  uint8_t stopMask = static_cast<uint8_t>(1u << motor.localIndex);',
    '  stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_STOP, stopMask, 0, 0, 0, 0, 0);',
    '  motor.motionActive = false;',
    '  motor.appliedSpeedPercent = 0;',
    '}'
  ].join('\n');

  Blockly.Arduino.setups_['stb_v2_runtime_setup'] = [
    'stbV2SetBoardDefaults(STB_V2_DEFAULT_WHEEL_DIAMETER_CM, STB_V2_DEFAULT_MAX_RPM, STB_V2_DEFAULT_TRACK_WIDTH_CM);'
  ].join('\n');
}

let _stb_v2_ensuring_all = false;
function ensureStbV2MegaBase() {
  if (!_stb_v2_ensuring_all) {
      _stb_v2_ensuring_all = true;
      ensureStbV2MegaTurnHelpers();
      ensureStbV2MegaTriggerHelpers();
      ensureStbV2MegaStatusHelpers();
      _stb_v2_ensuring_all = false;
  }
  ensureStbV2GyroBase();
  ensureStbV2GyroCalibrationHelpers();
  Blockly.Arduino.definitions_['stb_v2_runtime_base'] = [
    'struct STBV2BoardConfig { float wheelDiameterCm; float maxRpm; float trackWidthCm; bool initialized; };',
    'struct STBV2MotorState { bool enabled; bool configured; bool invertDirection; bool motionActive; bool busy; bool targetReached; uint8_t sideRole; int lastSpeedPercent; int appliedSpeedPercent; int16_t appliedPwm; int32_t encoderTicks; int32_t measuredRpmX100; int32_t distanceCmX100; int32_t targetRpmX100; uint16_t lastStopReason; uint8_t nodeIndex; uint8_t localIndex; unsigned long timedMoveStopAtMs; };',
    'struct STBV2NodeState { bool configured; bool watchdogLatched; bool anyMotorBusy; bool rxSynced; uint8_t rxIndex; uint8_t rxBuffer[16]; uint8_t lastAckTarget; uint8_t lastAckCommand; uint8_t lastAckCode; uint8_t lastErrorTarget; uint8_t lastErrorCode; uint8_t lastAlertTrigger; uint8_t lastAlertMotorMask; uint16_t lastAlertReading; uint8_t lastRxSequence; uint16_t watchdogTimeoutMs; uint32_t lastCommAgeMs; unsigned long lastStatusRequestMs; };',
    'struct STBV2TriggerState { bool enabled; bool greaterThan; bool latched; uint16_t lastReading; uint16_t threshold; uint8_t targetMask; };',
    'const uint8_t STB_V2_NODE_COUNT = 2;',
    'const uint8_t STB_V2_MOTOR_COUNT = 4;',
    'const uint8_t STB_V2_CMD_HEARTBEAT = 0x01;',
    'const uint8_t STB_V2_CMD_CONFIG_BOARD = 0x10;',
    'const uint8_t STB_V2_CMD_CONFIG_MOTOR = 0x11;',
    'const uint8_t STB_V2_CMD_CONFIG_TRIGGER = 0x12;',
    'const uint8_t STB_V2_CMD_MOVE = 0x20;',
    'const uint8_t STB_V2_CMD_STOP = 0x21;',
    'const uint8_t STB_V2_CMD_GET_STATUS = 0x22;',
    'const uint8_t STB_V2_CMD_RESET_ENCODER = 0x23;',
    'const uint8_t STB_V2_CMD_SET_PID = 0x24;',
    'const uint8_t STB_V2_CMD_SET_TRIM = 0x25;',
    'const uint8_t STB_V2_CMD_STATUS_BOARD = 0x80;',
    'const uint8_t STB_V2_CMD_STATUS_MOTOR = 0x81;',
    'const uint8_t STB_V2_CMD_ACK = 0x82;',
    'const uint8_t STB_V2_CMD_MOTION_DONE = 0x83;',
    'const uint8_t STB_V2_CMD_STATUS_MOTOR_EXT = 0x84;',
    'const uint8_t STB_V2_CMD_STATUS_TRIGGER = 0x85;',
    'const uint8_t STB_V2_CMD_ERROR = 0xE0;',
    'const uint8_t STB_V2_CMD_ALERT = 0xE1;',
    'const uint8_t STB_V2_MOVE_HAS_DISTANCE = 0x01;',
    'const uint8_t STB_V2_TRIGGER_ENABLED = 0x01;',
    'const uint8_t STB_V2_TRIGGER_GREATER_THAN = 0x02;',
    'const uint8_t STB_V2_TRIGGER_PIN_A1 = 0x04;',
    'const uint8_t STB_V2_SIDE_NONE = 0;',
    'const uint8_t STB_V2_SIDE_LEFT = 1;',
    'const uint8_t STB_V2_SIDE_RIGHT = 2;',
    'const uint16_t STB_V2_REPORT_MS = 40;',
    'const uint16_t STB_V2_WATCHDOG_MS = 5000;',
    'const float STB_V2_DEFAULT_WHEEL_DIAMETER_CM = 6.5f;',
    'const float STB_V2_DEFAULT_MAX_RPM = 120.0f;',
    'const float STB_V2_DEFAULT_TRACK_WIDTH_CM = 14.0f;',
    'const unsigned long STB_V2_HEARTBEAT_INTERVAL_MS = 250UL;',
    'const unsigned long STB_V2_STATUS_POLL_INTERVAL_MS = 35UL;',
    'STBV2BoardConfig stbV2BoardConfig = { STB_V2_DEFAULT_WHEEL_DIAMETER_CM, STB_V2_DEFAULT_MAX_RPM, STB_V2_DEFAULT_TRACK_WIDTH_CM, false };',
    'STBV2MotorState stbV2Motors[STB_V2_MOTOR_COUNT];',
    'STBV2NodeState stbV2Nodes[STB_V2_NODE_COUNT];',
    'STBV2TriggerState stbV2Triggers[STB_V2_NODE_COUNT][2];',
    'unsigned long stbV2LastHeartbeatMs = 0;',
    'unsigned long stbV2LastStatusPollMs = 0;',
    'uint8_t stbV2StatusPollPhase = 0;',
    'bool stbV2SyncEnabled = true;',
    'bool stbV2SyncActive = false;',
    'bool stbV2UseGyroSync = true;',
    'bool stbV2MotionGyroAssist = false;',
    'const bool STB_V2_SYNC_DEBUG = false;',
    'float stbV2SyncCorrectionFiltered = 0.0f;',
    'float stbV2GyroCorrectionIntegral = 0.0f;',
    'float stbV2GyroTargetYaw = 0.0f;',
    'bool stbV2GyroTurnActive = false;',
    'float stbV2GyroTurnStartAngle = 0.0f;',
    'float stbV2GyroTurnTargetDeg = 0.0f;',
    'String stbV2GyroTurnSide = "";',
    'String stbV2GyroTurnRequestedSide = "";',
    'int stbV2GyroTurnBaseSpeed = 0;',
    'bool stbV2GyroTurnCorrectionPhase = false;',
    'bool stbV2GyroTurnSettleActive = false;',
    'unsigned long stbV2GyroTurnSettleUntilMs = 0UL;',
    'unsigned long stbV2GyroTurnTimeoutAtMs = 0UL;',
    'bool stbV2MotionDistanceActive = false;',
    'bool stbV2MotionContinuousActive = false;',
    'bool stbV2MotionReverse = false;',
    'int stbV2MotionBaseSpeedPercent = 0;',
    'int stbV2MotionLeftBaseSpeedPercent = 0;',
    'int stbV2MotionRightBaseSpeedPercent = 0;',
    'float stbV2MotionTargetDistanceCm = 0.0f;',
    'unsigned long stbV2MotionTimeoutAtMs = 0UL;',
    'unsigned long stbV2MotionRampStartMs = 0UL;',
    'const unsigned long STB_V2_TURN_SETTLE_MS = 200UL;',
    'const float STB_V2_TURN_GYRO_TOLERANCE_DEG = 1.25f;',
    'bool stbV2StraightTurnActive = false;',
    'float stbV2StraightTurnTargetCm = 0.0f;',
    'unsigned long stbV2StraightTurnTimeoutAtMs = 0UL;',
    'int32_t stbV2StraightTurnBaseline[STB_V2_MOTOR_COUNT] = {0, 0, 0, 0};',
    'unsigned long stbV2LastSyncMs = 0;',
    'unsigned long stbV2LastSyncDebugMs = 0;',
    'bool stbV2RuntimeTickRunning = false;',
    'const unsigned long STB_V2_SYNC_INTERVAL_MS = 28UL;',
    'const unsigned long STB_V2_MOTION_RAMP_MS = 200UL;',
    'const float STB_V2_MOTION_GYRO_KP = 3.4f;',
    'const float STB_V2_MOTION_GYRO_KI = 0.24f;',
    'const float STB_V2_MOTION_GYRO_KD = 0.78f;',
    'const unsigned long STB_V2_MOTION_GYRO_ENGAGE_DELAY_MS = 80UL;',
    'const unsigned long STB_V2_MOTION_DISTANCE_GYRO_ENGAGE_DELAY_MS = 60UL;',
    'const float STB_V2_TURN_GYRO_REVERSE_CORRECTION_THRESHOLD_DEG = 4.0f;',
    'const int STB_V2_MOTION_GYRO_MAX_SPEED_PERCENT = 85;',
    'const float STB_V2_MOTION_STARTUP_RAMP_FLOOR = 0.12f;',
    'const float STB_V2_MOTION_STARTUP_TRIM_LIMIT_PCT = 45.0f;',
    'const float STB_V2_MOTION_CRUISE_TRIM_LIMIT_PCT = 35.0f;',
    '#ifndef STB_V2_ENCODER_TICKS_PER_REV',
    '#define STB_V2_ENCODER_TICKS_PER_REV 4320.0f',
    '#endif',
    'int32_t stbV2SyncLeftBaseTicks = 0;',
    'int32_t stbV2SyncRightBaseTicks = 0;',
    'int stbV2LastLeftTrimPctX10 = 0;',
    'int stbV2LastRightTrimPctX10 = 0;',
    'int32_t stbV2StraightDistanceBaseline[STB_V2_MOTOR_COUNT] = {0, 0, 0, 0};',
    'uint8_t stbV2Checksum(const uint8_t *data) { uint8_t sum = 0; for (uint8_t i = 0; i < 15; ++i) { sum = static_cast<uint8_t>(sum + data[i]); } return sum; }',
    'void stbV2WriteI32(uint8_t *data, uint8_t offset, int32_t value) { data[offset + 0] = static_cast<uint8_t>(value & 0xFF); data[offset + 1] = static_cast<uint8_t>((value >> 8) & 0xFF); data[offset + 2] = static_cast<uint8_t>((value >> 16) & 0xFF); data[offset + 3] = static_cast<uint8_t>((value >> 24) & 0xFF); }',
    'void stbV2WriteU16(uint8_t *data, uint8_t offset, uint16_t value) { data[offset + 0] = static_cast<uint8_t>(value & 0xFF); data[offset + 1] = static_cast<uint8_t>((value >> 8) & 0xFF); }',
    'int32_t stbV2ReadI32(const uint8_t *data, uint8_t offset) { return static_cast<int32_t>((static_cast<uint32_t>(data[offset + 0]) << 0) | (static_cast<uint32_t>(data[offset + 1]) << 8) | (static_cast<uint32_t>(data[offset + 2]) << 16) | (static_cast<uint32_t>(data[offset + 3]) << 24)); }',
    'uint16_t stbV2ReadU16(const uint8_t *data, uint8_t offset) { return static_cast<uint16_t>((static_cast<uint16_t>(data[offset + 0]) << 0) | (static_cast<uint16_t>(data[offset + 1]) << 8)); }',
    'HardwareSerial& stbV2PortForNode(uint8_t nodeIndex) { return nodeIndex == 0 ? Serial1 : Serial3; }',
    'void stbV2SendFrame(uint8_t nodeIndex, uint8_t cmd, uint8_t target, uint8_t flags, int32_t value1, int32_t value2, uint16_t value3, uint8_t extraByte) { uint8_t frame[16] = {0}; frame[0] = 0xAA; frame[1] = cmd; frame[2] = target; frame[3] = flags; stbV2WriteI32(frame, 4, value1); stbV2WriteI32(frame, 8, value2); stbV2WriteU16(frame, 12, value3); frame[14] = extraByte; frame[15] = stbV2Checksum(frame); stbV2PortForNode(nodeIndex).write(frame, 16); }',
    'int8_t stbV2MotorIndexFromNodeLocal(uint8_t nodeIndex, uint8_t localIndex) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].nodeIndex == nodeIndex && stbV2Motors[i].localIndex == localIndex) { return static_cast<int8_t>(i); } } return -1; }',
    'void stbV2HandleBoardStatus(uint8_t nodeIndex, const uint8_t *frame) { STBV2NodeState &node = stbV2Nodes[nodeIndex]; node.configured = (frame[3] & 0x01) != 0; node.watchdogLatched = (frame[3] & 0x02) != 0; node.anyMotorBusy = (frame[3] & 0x04) != 0; node.lastCommAgeMs = static_cast<uint32_t>(stbV2ReadI32(frame, 4)); node.watchdogTimeoutMs = stbV2ReadU16(frame, 12); }',
    'void stbV2HandleMotorStatus(uint8_t nodeIndex, const uint8_t *frame) { int8_t motorIndex = stbV2MotorIndexFromNodeLocal(nodeIndex, frame[2]); if (motorIndex < 0) { return; } STBV2MotorState &motor = stbV2Motors[motorIndex]; motor.configured = (frame[3] & 0x10) != 0; motor.enabled = (frame[3] & 0x20) != 0; motor.busy = (frame[3] & 0x40) != 0; motor.targetReached = (frame[3] & 0x80) != 0; motor.encoderTicks = stbV2ReadI32(frame, 4); motor.measuredRpmX100 = stbV2ReadI32(frame, 8); motor.appliedPwm = static_cast<int16_t>(stbV2ReadU16(frame, 12)); if (!motor.busy) { motor.motionActive = false; motor.timedMoveStopAtMs = 0UL; if (motor.appliedPwm == 0) { motor.appliedSpeedPercent = 0; } } }',
    'void stbV2HandleMotorExtendedStatus(uint8_t nodeIndex, const uint8_t *frame) { int8_t motorIndex = stbV2MotorIndexFromNodeLocal(nodeIndex, frame[2]); if (motorIndex < 0) { return; } STBV2MotorState &motor = stbV2Motors[motorIndex]; motor.distanceCmX100 = stbV2ReadI32(frame, 4); motor.targetRpmX100 = stbV2ReadI32(frame, 8); motor.lastStopReason = stbV2ReadU16(frame, 12); }',
    'void stbV2HandleTriggerStatus(uint8_t nodeIndex, const uint8_t *frame) { uint8_t triggerIndex = frame[2]; if (triggerIndex > 1) { return; } STBV2TriggerState &trigger = stbV2Triggers[nodeIndex][triggerIndex]; trigger.enabled = (frame[3] & 0x01) != 0; trigger.greaterThan = (frame[3] & 0x02) != 0; trigger.latched = (frame[3] & 0x04) != 0; trigger.lastReading = static_cast<uint16_t>(stbV2ReadI32(frame, 4)); trigger.threshold = static_cast<uint16_t>(stbV2ReadI32(frame, 8)); trigger.targetMask = static_cast<uint8_t>(stbV2ReadU16(frame, 12) & 0xFF); }',
    'void stbV2HandleAck(uint8_t nodeIndex, const uint8_t *frame) { STBV2NodeState &node = stbV2Nodes[nodeIndex]; node.lastAckTarget = frame[2]; node.lastAckCode = frame[3]; node.lastAckCommand = static_cast<uint8_t>(stbV2ReadI32(frame, 4) & 0xFF); }',
    'void stbV2HandleMotionDone(uint8_t nodeIndex, const uint8_t *frame) { int8_t motorIndex = stbV2MotorIndexFromNodeLocal(nodeIndex, frame[2]); if (motorIndex < 0) { return; } STBV2MotorState &motor = stbV2Motors[motorIndex]; motor.lastStopReason = frame[3]; motor.encoderTicks = stbV2ReadI32(frame, 4); motor.measuredRpmX100 = stbV2ReadI32(frame, 8); motor.appliedPwm = static_cast<int16_t>(stbV2ReadU16(frame, 12)); motor.motionActive = false; motor.busy = false; motor.targetReached = frame[3] == 0; motor.appliedSpeedPercent = 0; motor.timedMoveStopAtMs = 0UL; }',
    'void stbV2HandleError(uint8_t nodeIndex, const uint8_t *frame) { STBV2NodeState &node = stbV2Nodes[nodeIndex]; node.lastErrorTarget = frame[2]; node.lastErrorCode = frame[3]; }',
    'void stbV2HandleAlert(uint8_t nodeIndex, const uint8_t *frame) { STBV2NodeState &node = stbV2Nodes[nodeIndex]; node.lastAlertTrigger = frame[2]; node.lastAlertMotorMask = frame[3]; node.lastAlertReading = static_cast<uint16_t>(stbV2ReadI32(frame, 4)); for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].nodeIndex != nodeIndex) { continue; } if ((frame[3] & (1u << stbV2Motors[i].localIndex)) == 0) { continue; } stbV2Motors[i].motionActive = false; stbV2Motors[i].busy = false; stbV2Motors[i].targetReached = false; stbV2Motors[i].appliedSpeedPercent = 0; stbV2Motors[i].lastStopReason = 2; stbV2Motors[i].timedMoveStopAtMs = 0UL; } }',
    'void stbV2HandleFrame(uint8_t nodeIndex, const uint8_t *frame) { stbV2Nodes[nodeIndex].lastRxSequence = frame[14]; switch (frame[1]) { case STB_V2_CMD_STATUS_BOARD: stbV2HandleBoardStatus(nodeIndex, frame); break; case STB_V2_CMD_STATUS_MOTOR: stbV2HandleMotorStatus(nodeIndex, frame); break; case STB_V2_CMD_ACK: stbV2HandleAck(nodeIndex, frame); break; case STB_V2_CMD_MOTION_DONE: stbV2HandleMotionDone(nodeIndex, frame); break; case STB_V2_CMD_STATUS_MOTOR_EXT: stbV2HandleMotorExtendedStatus(nodeIndex, frame); break; case STB_V2_CMD_STATUS_TRIGGER: stbV2HandleTriggerStatus(nodeIndex, frame); break; case STB_V2_CMD_ERROR: stbV2HandleError(nodeIndex, frame); break; case STB_V2_CMD_ALERT: stbV2HandleAlert(nodeIndex, frame); break; } }',
    'void stbV2PumpSerial(uint8_t nodeIndex) { HardwareSerial &port = stbV2PortForNode(nodeIndex); STBV2NodeState &node = stbV2Nodes[nodeIndex]; while (port.available() > 0) { uint8_t incoming = static_cast<uint8_t>(port.read()); if (node.rxIndex == 0) { if (incoming != 0xAA) { continue; } node.rxBuffer[node.rxIndex++] = incoming; node.rxSynced = true; continue; } if (incoming == 0xAA && node.rxIndex != 0) { node.rxBuffer[0] = incoming; node.rxIndex = 1; node.rxSynced = true; continue; } node.rxBuffer[node.rxIndex++] = incoming; if (node.rxIndex < 16) { continue; } node.rxIndex = 0; if (stbV2Checksum(node.rxBuffer) != node.rxBuffer[15]) { continue; } stbV2HandleFrame(nodeIndex, node.rxBuffer); } }',
    'void stbV2SendHeartbeat(uint8_t nodeIndex) { stbV2SendFrame(nodeIndex, STB_V2_CMD_HEARTBEAT, 0, 0, 0, 0, 0, 0); }',
    'void stbV2RequestStatus(uint8_t nodeIndex, uint8_t target) { stbV2SendFrame(nodeIndex, STB_V2_CMD_GET_STATUS, target, 0, 0, 0, 0, 0); }',
    'void stbV2SendConfigBoardToNode(uint8_t nodeIndex) { stbV2SendFrame(nodeIndex, STB_V2_CMD_CONFIG_BOARD, 0, 0, 0, STB_V2_WATCHDOG_MS, STB_V2_REPORT_MS, 0); }',
    'void stbV2InitMotorMap() { stbV2Motors[0] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0UL}; stbV2Motors[1] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0UL}; stbV2Motors[2] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0UL}; stbV2Motors[3] = {false, false, false, false, false, false, STB_V2_SIDE_NONE, 100, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0UL}; for (uint8_t i = 0; i < STB_V2_NODE_COUNT; ++i) { stbV2Nodes[i] = {false, false, false, false, 0, {0}, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0UL, 0UL}; stbV2Triggers[i][0] = {false, false, false, 0, 0, 0}; stbV2Triggers[i][1] = {false, false, false, 0, 0, 0}; } }',
    'void stbV2InitRuntime() { if (stbV2BoardConfig.initialized) { return; } Serial.begin(115200); Serial1.begin(115200); Serial3.begin(115200); delay(2500); while(Serial1.available()) Serial1.read(); while(Serial3.available()) Serial3.read(); stbV2InitMotorMap(); for (uint8_t attempt = 0; attempt < 2; ++attempt) { stbV2SendConfigBoardToNode(0); delay(80); stbV2PumpSerial(0); } for (uint8_t attempt = 0; attempt < 2; ++attempt) { stbV2SendConfigBoardToNode(1); delay(80); stbV2PumpSerial(1); } stbV2BoardConfig.initialized = true; stbV2LastHeartbeatMs = millis(); stbV2LastStatusPollMs = millis(); }',
    'int8_t stbV2FindMotorBySide(uint8_t sideRole) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].configured && stbV2Motors[i].enabled && stbV2Motors[i].sideRole == sideRole) { return static_cast<int8_t>(i); } } return -1; }',
    'void stbV2SetMotorTrimPercentX10(uint8_t motorIndex, int trimPctX10) { STBV2MotorState &motor = stbV2Motors[motorIndex]; int limitedTrim = constrain(trimPctX10, -350, 350); if (!motor.configured || !motor.enabled) { return; } stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_SET_TRIM, motor.localIndex, 0, limitedTrim, 0, 0, 0); }',
    'void stbV2ClearMotionTrim(bool transmit) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (transmit) { if (leftIdx >= 0 && stbV2LastLeftTrimPctX10 != 0) { stbV2SetMotorTrimPercentX10(static_cast<uint8_t>(leftIdx), 0); } if (rightIdx >= 0 && stbV2LastRightTrimPctX10 != 0) { stbV2SetMotorTrimPercentX10(static_cast<uint8_t>(rightIdx), 0); } } stbV2LastLeftTrimPctX10 = 0; stbV2LastRightTrimPctX10 = 0; }',
    'void stbV2CalibrateGyro();',
    'void stbV2CalibrateGyroPosture();',
    'bool stbV2GyroAssistReady() { return stbV2MotionGyroAssist && stbV2UseGyroSync && stbV2Gyro.ready && stbV2Gyro.calibrated && stbV2Gyro.postureCalibrated; }',
    'void stbV2PrepareGyroForSync() { if (!stbV2UseGyroSync || !stbV2MotionGyroAssist) { return; } stbV2ConfigureGyro(String("Z"), true); if (!stbV2Gyro.ready) { stbV2InitGyroHardware(); } if (!stbV2Gyro.ready) { return; } if (!stbV2Gyro.calibrated) { stbV2CalibrateGyro(); } if (stbV2Gyro.ready && stbV2Gyro.calibrated && !stbV2Gyro.postureCalibrated) { stbV2CalibrateGyroPosture(); } if (stbV2GyroAssistReady()) { stbV2ResetGyroAngle(); } }',
    'void stbV2SetMotionControlMode(const String& mode) { stbV2MotionGyroAssist = (mode == "PID_GYRO" || mode == "GYRO"); if (!stbV2MotionGyroAssist) { return; } stbV2ConfigureGyro(String("Z"), true); }',
    'float stbV2TicksToCm(int32_t ticks) { return (fabsf(static_cast<float>(ticks)) * stbV2WheelCircumferenceCm()) / STB_V2_ENCODER_TICKS_PER_REV; }',
    'float stbV2WrapAngleDeg(float angleDeg) { while (angleDeg > 180.0f) { angleDeg -= 360.0f; } while (angleDeg < -180.0f) { angleDeg += 360.0f; } return angleDeg; }',
    'float stbV2SignedTurnProgressDeg() { float delta = stbV2WrapAngleDeg(stbV2Gyro.angleDeg - stbV2GyroTurnStartAngle); return stbV2GyroTurnRequestedSide == "RIGHT" ? delta : -delta; }',
    'void stbV2StartSync() { if (!stbV2SyncEnabled) { return; } int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) { stbV2SyncActive = false; return; } stbV2PrepareGyroForSync(); stbV2SyncLeftBaseTicks = stbV2Motors[leftIdx].encoderTicks; stbV2SyncRightBaseTicks = stbV2Motors[rightIdx].encoderTicks; stbV2StraightDistanceBaseline[leftIdx] = stbV2Motors[leftIdx].encoderTicks; stbV2StraightDistanceBaseline[rightIdx] = stbV2Motors[rightIdx].encoderTicks; stbV2SyncCorrectionFiltered = 0.0f; stbV2GyroCorrectionIntegral = 0.0f; stbV2LastLeftTrimPctX10 = 0; stbV2LastRightTrimPctX10 = 0; stbV2MotionRampStartMs = millis(); if (stbV2GyroAssistReady()) { stbV2ResetGyroAngle(); } stbV2GyroTargetYaw = 0.0f; stbV2SyncActive = true; stbV2LastSyncMs = millis() - STB_V2_SYNC_INTERVAL_MS; stbV2LastStatusPollMs = millis() - STB_V2_STATUS_POLL_INTERVAL_MS; stbV2RequestStatus(0, 0xFF); stbV2RequestStatus(1, 0xFF); stbV2LastSyncDebugMs = 0UL; }',
    'void stbV2StopSync() { stbV2ClearMotionTrim(true); stbV2SyncActive = false; stbV2SyncCorrectionFiltered = 0.0f; stbV2GyroCorrectionIntegral = 0.0f; }',
    'void stbV2CaptureMotionDistanceBaseline() { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { stbV2StraightDistanceBaseline[i] = stbV2Motors[i].encoderTicks; } }',
    'float stbV2MotionProgressCmForMotor(uint8_t motorIndex) { return stbV2TicksToCm(stbV2Motors[motorIndex].encoderTicks - stbV2StraightDistanceBaseline[motorIndex]); }',
    'float stbV2AverageMotionDistanceDeltaCm() { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) { return 0.0f; } return (stbV2MotionProgressCmForMotor(static_cast<uint8_t>(leftIdx)) + stbV2MotionProgressCmForMotor(static_cast<uint8_t>(rightIdx))) * 0.5f; }',
    'float stbV2MotionMeasuredRpm(uint8_t motorIndex) { return fabsf(static_cast<float>(stbV2Motors[motorIndex].measuredRpmX100) / 100.0f); }',
    'float stbV2MotionTargetRpmFromPercent(int speedPercent) { int absPct = constrain(abs(speedPercent), 0, 100); float pct = static_cast<float>(absPct) / 100.0f; float reserveScale = 0.94f; if (stbV2MotionGyroAssist) { if (absPct >= 90) { reserveScale = 0.70f; } else if (absPct >= 75) { reserveScale = 0.78f; } else if (absPct >= 60) { reserveScale = 0.84f; } else { reserveScale = 0.90f; } } else if (absPct >= 90) { reserveScale = 0.82f; } else if (absPct >= 75) { reserveScale = 0.86f; } else if (absPct >= 60) { reserveScale = 0.90f; } return stbV2BoardConfig.maxRpm * pct * reserveScale; }',
    'void stbV2ApplyGyroAssistSpeedCap(int &leftPercent, int &rightPercent) { if (!stbV2MotionGyroAssist) { return; } int maxBase = max(abs(leftPercent), abs(rightPercent)); if (maxBase <= STB_V2_MOTION_GYRO_MAX_SPEED_PERCENT) { return; } float scale = static_cast<float>(STB_V2_MOTION_GYRO_MAX_SPEED_PERCENT) / static_cast<float>(maxBase); leftPercent = constrain(static_cast<int>(lroundf(static_cast<float>(leftPercent) * scale)), 20, 100); rightPercent = constrain(static_cast<int>(lroundf(static_cast<float>(rightPercent) * scale)), 20, 100); }',
    'void stbV2ApplyMotionTrimTargets(int8_t leftIdx, int8_t rightIdx, float leftTargetRpm, float rightTargetRpm, float baseLeftRpm, float baseRightRpm, float trimLimitPct) { float leftTrimPct = ((leftTargetRpm - baseLeftRpm) / stbV2BoardConfig.maxRpm) * 100.0f; float rightTrimPct = ((rightTargetRpm - baseRightRpm) / stbV2BoardConfig.maxRpm) * 100.0f; int leftTrimPctX10 = static_cast<int>(lroundf(constrain(leftTrimPct, -trimLimitPct, trimLimitPct) * 10.0f)); int rightTrimPctX10 = static_cast<int>(lroundf(constrain(rightTrimPct, -trimLimitPct, trimLimitPct) * 10.0f)); if (abs(leftTrimPctX10 - stbV2LastLeftTrimPctX10) >= 2) { stbV2SetMotorTrimPercentX10(static_cast<uint8_t>(leftIdx), leftTrimPctX10); stbV2LastLeftTrimPctX10 = leftTrimPctX10; } if (abs(rightTrimPctX10 - stbV2LastRightTrimPctX10) >= 2) { stbV2SetMotorTrimPercentX10(static_cast<uint8_t>(rightIdx), rightTrimPctX10); stbV2LastRightTrimPctX10 = rightTrimPctX10; } }',
    'void stbV2SyncMotors() { if (!stbV2SyncEnabled || !stbV2SyncActive) { return; } unsigned long now = millis(); if (now - stbV2LastSyncMs < STB_V2_SYNC_INTERVAL_MS) { return; } stbV2LastSyncMs = now; int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) { stbV2StopBySelector("MOTION"); return; } bool gyroUsed = stbV2GyroAssistReady(); unsigned long startupElapsedMs = now - stbV2MotionRampStartMs; bool inStartupWindow = startupElapsedMs < STB_V2_MOTION_RAMP_MS; float startupProgress = static_cast<float>(startupElapsedMs) / static_cast<float>(STB_V2_MOTION_RAMP_MS); if (startupProgress < 0.0f) { startupProgress = 0.0f; } if (startupProgress > 1.0f) { startupProgress = 1.0f; } float gyroRateDeg = gyroUsed ? stbV2GetYawRateDeg() : 0.0f; if (fabsf(gyroRateDeg) < 0.18f) { gyroRateDeg = 0.0f; } unsigned long engageDelayMs = stbV2MotionDistanceActive ? STB_V2_MOTION_DISTANCE_GYRO_ENGAGE_DELAY_MS : STB_V2_MOTION_GYRO_ENGAGE_DELAY_MS; if (gyroUsed && startupElapsedMs < engageDelayMs) { stbV2GyroTargetYaw = stbV2Gyro.angleDeg; stbV2GyroCorrectionIntegral = 0.0f; stbV2SyncCorrectionFiltered = 0.0f; } float gyroError = gyroUsed ? (stbV2Gyro.angleDeg - stbV2GyroTargetYaw) : 0.0f; if (fabsf(gyroError) < 0.10f) { gyroError = 0.0f; } float leftDistanceCm = stbV2MotionProgressCmForMotor(static_cast<uint8_t>(leftIdx)); float rightDistanceCm = stbV2MotionProgressCmForMotor(static_cast<uint8_t>(rightIdx)); float avgDistanceCm = (leftDistanceCm + rightDistanceCm) * 0.5f; float diffDistanceCm = leftDistanceCm - rightDistanceCm; if (stbV2MotionDistanceActive && avgDistanceCm >= stbV2MotionTargetDistanceCm) { stbV2StopBySelector("MOTION"); return; } if (stbV2MotionTimeoutAtMs > 0UL && now >= stbV2MotionTimeoutAtMs) { stbV2StopBySelector("MOTION"); return; } float rampScale = STB_V2_MOTION_STARTUP_RAMP_FLOOR + ((1.0f - STB_V2_MOTION_STARTUP_RAMP_FLOOR) * powf(startupProgress, 1.5f)); if (rampScale < STB_V2_MOTION_STARTUP_RAMP_FLOOR) { rampScale = STB_V2_MOTION_STARTUP_RAMP_FLOOR; } if (rampScale > 1.0f) { rampScale = 1.0f; } float gyroIntegralInput = gyroUsed ? gyroError : 0.0f; float integralLimit = inStartupWindow ? 5.0f : 7.0f; stbV2GyroCorrectionIntegral = constrain(stbV2GyroCorrectionIntegral + gyroIntegralInput, -integralLimit, integralLimit); float headingCorrectionRpm = 0.0f; if (gyroUsed) { float kp = STB_V2_MOTION_GYRO_KP; float ki = STB_V2_MOTION_GYRO_KI; float kd = STB_V2_MOTION_GYRO_KD; if (inStartupWindow) { kp *= 1.35f; kd *= 1.30f; } headingCorrectionRpm = (gyroError * kp) + (stbV2GyroCorrectionIntegral * ki) + (gyroRateDeg * kd); } float correctionLimit = inStartupWindow ? 34.0f : 26.0f; headingCorrectionRpm = constrain(headingCorrectionRpm, -correctionLimit, correctionLimit); float filterBlend = inStartupWindow ? 0.40f : 0.25f; stbV2SyncCorrectionFiltered = (stbV2SyncCorrectionFiltered * (1.0f - filterBlend)) + (headingCorrectionRpm * filterBlend); float baseLeftRpm = stbV2MotionTargetRpmFromPercent(stbV2MotionLeftBaseSpeedPercent) * rampScale; float baseRightRpm = stbV2MotionTargetRpmFromPercent(stbV2MotionRightBaseSpeedPercent) * rampScale; float leftTargetRpm = constrain(baseLeftRpm - stbV2SyncCorrectionFiltered, 0.0f, stbV2BoardConfig.maxRpm * 0.93f); float rightTargetRpm = constrain(baseRightRpm + stbV2SyncCorrectionFiltered, 0.0f, stbV2BoardConfig.maxRpm * 0.93f); float leftMeasuredRpm = stbV2MotionMeasuredRpm(static_cast<uint8_t>(leftIdx)); float rightMeasuredRpm = stbV2MotionMeasuredRpm(static_cast<uint8_t>(rightIdx)); float trimLimitPct = inStartupWindow ? STB_V2_MOTION_STARTUP_TRIM_LIMIT_PCT : STB_V2_MOTION_CRUISE_TRIM_LIMIT_PCT; stbV2ApplyMotionTrimTargets(leftIdx, rightIdx, leftTargetRpm, rightTargetRpm, baseLeftRpm, baseRightRpm, trimLimitPct); }',
    'bool stbV2MotionPairBusy() { return stbV2SyncActive || stbV2MotionContinuousActive || stbV2MotionDistanceActive; }',
    'void stbV2RuntimeTick() { if (!stbV2BoardConfig.initialized || stbV2RuntimeTickRunning) { return; } stbV2RuntimeTickRunning = true; stbV2UpdateGyro(); stbV2PumpSerial(0); stbV2PumpSerial(1); unsigned long now = millis(); if (millis() - stbV2LastHeartbeatMs >= STB_V2_HEARTBEAT_INTERVAL_MS) { stbV2SendHeartbeat(0); stbV2SendHeartbeat(1); stbV2LastHeartbeatMs = now; } if (now - stbV2LastStatusPollMs >= STB_V2_STATUS_POLL_INTERVAL_MS) { uint8_t phase = stbV2StatusPollPhase % 3; uint8_t target = phase == 0 ? 0xFF : (phase == 1 ? 0xFC : 0xFB); stbV2RequestStatus(0, target); stbV2RequestStatus(1, target); stbV2Nodes[0].lastStatusRequestMs = now; stbV2Nodes[1].lastStatusRequestMs = now; stbV2LastStatusPollMs = now; stbV2StatusPollPhase = static_cast<uint8_t>((phase + 1) % 3); } stbV2SyncMotors(); stbV2UpdateStraightTurn(now); stbV2UpdateGyroTurn(now); for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { STBV2MotorState &motor = stbV2Motors[i]; if (motor.timedMoveStopAtMs == 0UL) { continue; } if (!(motor.motionActive || motor.busy)) { motor.timedMoveStopAtMs = 0UL; continue; } if (now < motor.timedMoveStopAtMs) { continue; } uint8_t stopMask = static_cast<uint8_t>(1u << motor.localIndex); stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_STOP, stopMask, 0, 0, 0, 0, 0); motor.motionActive = false; motor.busy = false; motor.appliedSpeedPercent = 0; motor.timedMoveStopAtMs = 0UL; } stbV2RuntimeTickRunning = false; }',
    'void stbV2SafeDelay(unsigned long durationMs) { unsigned long startMs = millis(); while (millis() - startMs < durationMs) { stbV2RuntimeTick(); delay(10); } }',
    'int8_t stbV2SelectorToSingleMotorIndex(const String& selector) { if (selector == "A1") { return 0; } if (selector == "A2") { return 1; } if (selector == "B3") { return 2; } if (selector == "B4") { return 3; } return -1; }',
    'bool stbV2MotorInMotionGroup(uint8_t motorIndex) { STBV2MotorState &motor = stbV2Motors[motorIndex]; return motor.enabled && motor.configured && (motor.sideRole == STB_V2_SIDE_LEFT || motor.sideRole == STB_V2_SIDE_RIGHT); }',
    'bool stbV2SelectorMatchesMotor(const String& selector, uint8_t motorIndex) { int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector); if (singleMotor >= 0) { return static_cast<uint8_t>(singleMotor) == motorIndex; } if (selector == "ALL") { return true; } return selector == "MOTION" && stbV2MotorInMotionGroup(motorIndex); }',
    'uint8_t stbV2MotorMaskForNodeSelector(uint8_t nodeIndex, const String& selector) { uint8_t mask = 0; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].nodeIndex != nodeIndex) { continue; } if (stbV2SelectorMatchesMotor(selector, i)) { mask |= static_cast<uint8_t>(1u << stbV2Motors[i].localIndex); } } return mask; }',
    'bool stbV2ParseTriggerSelector(const String& selector, uint8_t &nodeIndex, uint8_t &triggerIndex, bool &useA1) { if (selector == "NA_A0") { nodeIndex = 0; triggerIndex = 0; useA1 = false; return true; } if (selector == "NA_A1") { nodeIndex = 0; triggerIndex = 1; useA1 = true; return true; } if (selector == "NB_A0") { nodeIndex = 1; triggerIndex = 0; useA1 = false; return true; } if (selector == "NB_A1") { nodeIndex = 1; triggerIndex = 1; useA1 = true; return true; } return false; }',
    'String stbV2StopReasonText(uint16_t reason) { switch (reason) { case 0: return "objetivo"; case 1: return "comando"; case 2: return "trigger"; case 3: return "watchdog"; default: return "desconocido"; } }'
  ].join('\n');
  Blockly.Arduino.loops_['stb_v2_runtime_loop'] = 'stbV2RuntimeTick();';
}

function ensureStbV2MegaConfigHelpers() {
  ensureStbV2MegaBase();
  Blockly.Arduino.definitions_['stb_v2_runtime_config'] = [
    'void stbV2SetBoardDefaults(float wheelDiameterCm, float maxRpm, float trackWidthCm) { stbV2BoardConfig.wheelDiameterCm = wheelDiameterCm > 0 ? wheelDiameterCm : STB_V2_DEFAULT_WHEEL_DIAMETER_CM; stbV2BoardConfig.maxRpm = maxRpm > 0 ? maxRpm : STB_V2_DEFAULT_MAX_RPM; stbV2BoardConfig.trackWidthCm = trackWidthCm > 0 ? trackWidthCm : STB_V2_DEFAULT_TRACK_WIDTH_CM; }',
    'void stbV2ConfigureMotor(uint8_t motorIndex, uint8_t sideRole) { stbV2InitRuntime(); STBV2MotorState &motor = stbV2Motors[motorIndex]; motor.enabled = true; motor.configured = true; motor.sideRole = sideRole; motor.motionActive = false; motor.appliedSpeedPercent = 0; motor.timedMoveStopAtMs = 0UL; uint8_t flags = 0x01; if (motor.invertDirection) { flags |= 0x02; } flags |= static_cast<uint8_t>((sideRole & 0x03) << 2); int32_t diameterMm = lroundf(stbV2BoardConfig.wheelDiameterCm * 10.0f); int32_t rpmX100 = lroundf(stbV2BoardConfig.maxRpm * 100.0f); for(uint8_t attempt=0; attempt<3; ++attempt){ stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_CONFIG_MOTOR, motor.localIndex, flags, diameterMm, rpmX100, 0, 0); delay(50); stbV2PumpSerial(motor.nodeIndex); } }',
    'void stbV2SetDirection(uint8_t motorIndex, bool inverted) { stbV2InitRuntime(); STBV2MotorState &motor = stbV2Motors[motorIndex]; if (motor.invertDirection == inverted) { return; } motor.invertDirection = inverted; if (motor.configured) { stbV2ConfigureMotor(motorIndex, motor.sideRole); } }',
    'void stbV2SetSpeed(uint8_t motorIndex, int speedPercent) { stbV2Motors[motorIndex].lastSpeedPercent = constrain(speedPercent, -100, 100); }',
    'void stbV2SetSpeedBySelector(const String& selector, int speedPercent) { int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector); if (singleMotor >= 0) { stbV2SetSpeed(static_cast<uint8_t>(singleMotor), speedPercent); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) { stbV2SetSpeed(i, speedPercent); } } }',
    'bool stbV2MotorsConfigured() { bool hasMotionMotor = false; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2MotorInMotionGroup(i)) { continue; } hasMotionMotor = true; if (!(stbV2Motors[i].configured && stbV2Motors[i].enabled)) { return false; } } return hasMotionMotor; }',
    'bool stbV2HasMotionPair() { bool hasLeft = false; bool hasRight = false; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2Motors[i].configured || !stbV2Motors[i].enabled) { continue; } if (stbV2Motors[i].sideRole == STB_V2_SIDE_LEFT) { hasLeft = true; } if (stbV2Motors[i].sideRole == STB_V2_SIDE_RIGHT) { hasRight = true; } } return hasLeft && hasRight; }',
  ].join('\n');
}

function ensureStbV2MegaMoveHelpers() {
  ensureStbV2MegaBase();
  ensureStbV2MegaConfigHelpers();
  Blockly.Arduino.definitions_['stb_v2_runtime_move'] = [
    'void stbV2MoveMotorPwm(uint8_t motorIndex, int speedPercent) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; int constrainedSpeed = constrain(speedPercent, -100, 100); if (motor.motionActive && motor.appliedSpeedPercent == constrainedSpeed) { return; } int32_t speedPctX10 = constrainedSpeed * 10; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, 0, 0, speedPctX10, 0, 0); motor.motionActive = constrainedSpeed != 0; motor.busy = constrainedSpeed != 0; motor.targetReached = false; motor.appliedSpeedPercent = constrainedSpeed; motor.timedMoveStopAtMs = 0UL; }',
    'void stbV2StopMotorByIndex(uint8_t motorIndex) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; if (!motor.motionActive && motor.appliedSpeedPercent == 0 && motor.timedMoveStopAtMs == 0UL) { return; } uint8_t stopMask = static_cast<uint8_t>(1u << motor.localIndex); stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_STOP, stopMask, 0, 0, 0, 0, 0); motor.motionActive = false; motor.busy = false; motor.appliedSpeedPercent = 0; motor.timedMoveStopAtMs = 0UL; }',
    'void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) { stbV2InitRuntime(); stbV2RuntimeTick(); STBV2MotorState &motor = stbV2Motors[motorIndex]; int motionSign = distanceMm < 0 ? -1 : 1;',
    '  int constrainedSpeed = constrain(speedPercent, -100, 100);',
    '  int commandedSpeed = abs(constrainedSpeed) * motionSign; uint8_t flags = STB_V2_MOVE_HAS_DISTANCE; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_MOVE, motor.localIndex, flags, distanceMm, commandedSpeed * 10, 0, 0); motor.motionActive = distanceMm != 0; motor.busy = distanceMm != 0; motor.targetReached = false; motor.encoderTicks = 0; motor.distanceCmX100 = 0; motor.appliedSpeedPercent = commandedSpeed; motor.timedMoveStopAtMs = 0UL; }',
    'int stbV2MotionGroupSpeedPercent() { int total = 0; uint8_t count = 0; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2MotorInMotionGroup(i)) { continue; } total += abs(stbV2Motors[i].lastSpeedPercent); count++; } if (count == 0) { return 0; } int average = total / count; return average < 20 ? 20 : average; }',
    'int stbV2MotionMotorTargetSpeed(uint8_t motorIndex, int requestedSpeed) { int constrainedRequested = constrain(abs(requestedSpeed), 20, 100); int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) { return constrainedRequested; } int leftStored = abs(stbV2Motors[leftIdx].lastSpeedPercent); int rightStored = abs(stbV2Motors[rightIdx].lastSpeedPercent); if (leftStored == 0 && rightStored == 0) { return constrainedRequested; } if (leftStored == 0) { leftStored = rightStored; } if (rightStored == 0) { rightStored = leftStored; } float averageStored = (leftStored + rightStored) * 0.5f; if (averageStored < 1.0f) { return constrainedRequested; } int ownStored = motorIndex == static_cast<uint8_t>(leftIdx) ? leftStored : rightStored; int scaled = static_cast<int>(lroundf((static_cast<float>(constrainedRequested) * static_cast<float>(ownStored)) / averageStored)); return constrain(scaled, 20, 100); }',
    'void stbV2BeginStraightPidMove(int32_t distanceMm, int speedPercent, unsigned long timeoutMs, bool trackDistance) { if (!stbV2HasMotionPair()) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor("MOTION", i)) { stbV2MoveDistanceByIndex(i, distanceMm, speedPercent); } } return; } int constrainedSpeed = constrain(speedPercent, -100, 100); if (distanceMm == 0 || constrainedSpeed == 0) { stbV2StopBySelector("MOTION"); return; } int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) { return; } stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); stbV2RuntimeTick(); stbV2PrepareGyroForSync(); stbV2MotionReverse = distanceMm < 0; stbV2MotionDistanceActive = trackDistance; stbV2MotionContinuousActive = !trackDistance; stbV2MotionBaseSpeedPercent = abs(constrainedSpeed); stbV2MotionLeftBaseSpeedPercent = stbV2MotionMotorTargetSpeed(static_cast<uint8_t>(leftIdx), abs(constrainedSpeed)); stbV2MotionRightBaseSpeedPercent = stbV2MotionMotorTargetSpeed(static_cast<uint8_t>(rightIdx), abs(constrainedSpeed)); stbV2ApplyGyroAssistSpeedCap(stbV2MotionLeftBaseSpeedPercent, stbV2MotionRightBaseSpeedPercent); stbV2MotionTargetDistanceCm = fabsf(static_cast<float>(distanceMm)) / 10.0f; stbV2MotionTimeoutAtMs = timeoutMs > 0UL ? millis() + timeoutMs : 0UL; { uint8_t f = STB_V2_MOVE_HAS_DISTANCE; int ls = abs(stbV2MotionLeftBaseSpeedPercent) * (distanceMm < 0 ? -1 : 1); int rs = abs(stbV2MotionRightBaseSpeedPercent) * (distanceMm < 0 ? -1 : 1); stbV2SendFrame(stbV2Motors[leftIdx].nodeIndex, STB_V2_CMD_MOVE, stbV2Motors[leftIdx].localIndex, f, distanceMm, ls * 10, 0, 0); stbV2SendFrame(stbV2Motors[rightIdx].nodeIndex, STB_V2_CMD_MOVE, stbV2Motors[rightIdx].localIndex, f, distanceMm, rs * 10, 0, 0); stbV2Motors[leftIdx].motionActive = true; stbV2Motors[leftIdx].busy = true; stbV2Motors[leftIdx].targetReached = false; stbV2Motors[leftIdx].encoderTicks = 0; stbV2Motors[leftIdx].distanceCmX100 = 0; stbV2Motors[leftIdx].appliedSpeedPercent = ls; stbV2Motors[leftIdx].timedMoveStopAtMs = 0UL; stbV2Motors[rightIdx].motionActive = true; stbV2Motors[rightIdx].busy = true; stbV2Motors[rightIdx].targetReached = false; stbV2Motors[rightIdx].encoderTicks = 0; stbV2Motors[rightIdx].distanceCmX100 = 0; stbV2Motors[rightIdx].appliedSpeedPercent = rs; stbV2Motors[rightIdx].timedMoveStopAtMs = 0UL; } stbV2StartSync(); }',
    'void stbV2BeginStraightPwmMove(bool reverseMotion, int speedPercent) { if (!stbV2HasMotionPair()) { return; } int constrainedSpeed = constrain(abs(speedPercent), 20, 100); int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) { return; } stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); stbV2RuntimeTick(); stbV2PrepareGyroForSync(); stbV2MotionReverse = reverseMotion; stbV2MotionDistanceActive = false; stbV2MotionContinuousActive = true; stbV2MotionBaseSpeedPercent = constrainedSpeed; stbV2MotionLeftBaseSpeedPercent = stbV2MotionMotorTargetSpeed(static_cast<uint8_t>(leftIdx), constrainedSpeed); stbV2MotionRightBaseSpeedPercent = stbV2MotionMotorTargetSpeed(static_cast<uint8_t>(rightIdx), constrainedSpeed); stbV2ApplyGyroAssistSpeedCap(stbV2MotionLeftBaseSpeedPercent, stbV2MotionRightBaseSpeedPercent); stbV2MotionTargetDistanceCm = 0.0f; stbV2MotionTimeoutAtMs = 0UL; { int ls = stbV2MotionReverse ? -stbV2MotionLeftBaseSpeedPercent : stbV2MotionLeftBaseSpeedPercent; int rs = stbV2MotionReverse ? -stbV2MotionRightBaseSpeedPercent : stbV2MotionRightBaseSpeedPercent; stbV2SendFrame(stbV2Motors[leftIdx].nodeIndex, STB_V2_CMD_MOVE, stbV2Motors[leftIdx].localIndex, 0, 0, ls * 10, 0, 0); stbV2SendFrame(stbV2Motors[rightIdx].nodeIndex, STB_V2_CMD_MOVE, stbV2Motors[rightIdx].localIndex, 0, 0, rs * 10, 0, 0); stbV2Motors[leftIdx].motionActive = ls != 0; stbV2Motors[leftIdx].busy = ls != 0; stbV2Motors[leftIdx].targetReached = false; stbV2Motors[leftIdx].appliedSpeedPercent = ls; stbV2Motors[leftIdx].timedMoveStopAtMs = 0UL; stbV2Motors[rightIdx].motionActive = rs != 0; stbV2Motors[rightIdx].busy = rs != 0; stbV2Motors[rightIdx].targetReached = false; stbV2Motors[rightIdx].appliedSpeedPercent = rs; stbV2Motors[rightIdx].timedMoveStopAtMs = 0UL; } stbV2StartSync(); }',
    'void stbV2MoveBySelector(const String& selector) { int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector); if (singleMotor >= 0) { stbV2MoveMotorPwm(static_cast<uint8_t>(singleMotor), stbV2Motors[singleMotor].lastSpeedPercent); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { stbV2BeginStraightPwmMove(false, stbV2MotionGroupSpeedPercent()); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) { stbV2MoveMotorPwm(i, stbV2Motors[i].lastSpeedPercent); } } }',
    'void stbV2ReverseBySelector(const String& selector) { int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector); if (singleMotor >= 0) { stbV2MoveMotorPwm(static_cast<uint8_t>(singleMotor), -abs(stbV2Motors[singleMotor].lastSpeedPercent)); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { stbV2BeginStraightPwmMove(true, stbV2MotionGroupSpeedPercent()); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) { stbV2MoveMotorPwm(i, -abs(stbV2Motors[i].lastSpeedPercent)); } } }',
    'void stbV2StopBySelector(const String& selector) { stbV2StopSync(); if (selector == "ALL" || selector == "MOTION") { stbV2MotionDistanceActive = false; stbV2MotionContinuousActive = false; stbV2MotionTimeoutAtMs = 0UL; stbV2MotionTargetDistanceCm = 0.0f; stbV2ClearTurnStates(); } int8_t singleMotor = stbV2SelectorToSingleMotorIndex(selector); if (singleMotor >= 0) { stbV2StopMotorByIndex(static_cast<uint8_t>(singleMotor)); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) { stbV2StopMotorByIndex(i); } } }'
  ].join('\n');
}

function ensureStbV2MegaDistanceHelpers() {
  ensureStbV2MegaMoveHelpers();
  Blockly.Arduino.definitions_['stb_v2_runtime_distance'] = [
    'float stbV2WheelCircumferenceCm() { return 3.1415926f * stbV2BoardConfig.wheelDiameterCm; }',
    'int32_t stbV2DistanceValueToMm(float value, const String& unit) { float magnitude = value < 0 ? -value : value; float distanceCm = magnitude; if (unit == "ROTATIONS") { distanceCm = magnitude * stbV2WheelCircumferenceCm(); } else if (unit == "DEGREES") { distanceCm = (magnitude / 360.0f) * stbV2WheelCircumferenceCm(); } int32_t distanceMm = lroundf(distanceCm * 10.0f); return value < 0 ? -distanceMm : distanceMm; }',
    'unsigned long stbV2DurationToMs(float value, const String& unit) { float safeValue = value < 0 ? 0 : value; if (unit == "SECONDS") { return static_cast<unsigned long>(safeValue * 1000.0f); } return static_cast<unsigned long>(safeValue); }',
    'void stbV2BeginStraightDistance(int32_t distanceMm, int speedPercent, unsigned long timeoutMs) { stbV2BeginStraightPidMove(distanceMm, speedPercent, timeoutMs, true); }',
    'void stbV2MoveDistanceBySelector(const String& selector, int32_t distanceMm, int speedPercent) { if (selector == "MOTION" && stbV2HasMotionPair()) { stbV2BeginStraightDistance(distanceMm, speedPercent, 120000UL); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i)) { stbV2MoveDistanceByIndex(i, distanceMm, speedPercent); } } }',
    'bool stbV2SelectorHasActiveMotion(const String& selector) { if (selector == "MOTION" && (stbV2SyncActive || stbV2MotionDistanceActive || stbV2MotionContinuousActive)) { return true; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i) && (stbV2Motors[i].motionActive || stbV2Motors[i].busy)) { return true; } } return false; }',
    'void stbV2WaitForSelectorIdle(const String& selector, unsigned long timeoutMs) { unsigned long waitStart = millis(); while (stbV2SelectorHasActiveMotion(selector)) { stbV2RuntimeTick(); if (timeoutMs > 0UL && millis() - waitStart >= timeoutMs) { stbV2StopBySelector(selector); break; } delay(1); } unsigned long settleStart = millis(); while (millis() - settleStart < 80UL) { stbV2RuntimeTick(); delay(1); } stbV2RuntimeTick(); }',
    'void stbV2MoveDistanceBlocking(const String& selector, int32_t distanceMm, int speedPercent) { if (distanceMm == 0 || speedPercent == 0) { stbV2StopBySelector(selector); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { stbV2BeginStraightDistance(distanceMm, speedPercent, 120000UL); stbV2WaitForSelectorIdle(selector, 120000UL); return; } stbV2MoveDistanceBySelector(selector, distanceMm, speedPercent); stbV2WaitForSelectorIdle(selector, 120000UL); }',
    'void stbV2MoveForDurationBlocking(const String& selector, int speedPercent, unsigned long durationMs) { if (durationMs == 0UL || speedPercent == 0) { stbV2StopBySelector(selector); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { if (stbV2MotionGyroAssist) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); int leftSpeed = abs(stbV2Motors[leftIdx].lastSpeedPercent); int rightSpeed = abs(stbV2Motors[rightIdx].lastSpeedPercent); stbV2ScaleMotionPairSpeeds(abs(speedPercent), leftSpeed, rightSpeed); stbV2ApplyGyroAssistSpeedCap(leftSpeed, rightSpeed); long sentinel = speedPercent < 0 ? -2147483647L : 2147483647L; stbV2BeginMotionPair(sentinel, sentinel, leftSpeed, rightSpeed, speedPercent < 0); } else { stbV2SetSpeedBySelector(selector, speedPercent); if (speedPercent >= 0) stbV2MoveBySelector(selector); else stbV2ReverseBySelector(selector); } stbV2MotionTimeoutAtMs = millis() + durationMs; stbV2WaitForSelectorIdle(selector, durationMs + 4000UL); return; } stbV2SetSpeedBySelector(selector, speedPercent); stbV2MoveBySelector(selector); unsigned long moveStart = millis(); while (millis() - moveStart < durationMs) { stbV2RuntimeTick(); delay(1); } stbV2StopBySelector(selector); stbV2WaitForSelectorIdle(selector, 2000UL); }',
    'void stbV2MoveForDurationAsync(const String& selector, int speedPercent, unsigned long durationMs) { if (durationMs == 0UL || speedPercent == 0) { stbV2StopBySelector(selector); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { if (stbV2MotionGyroAssist) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); int leftSpeed = abs(stbV2Motors[leftIdx].lastSpeedPercent); int rightSpeed = abs(stbV2Motors[rightIdx].lastSpeedPercent); stbV2ScaleMotionPairSpeeds(abs(speedPercent), leftSpeed, rightSpeed); stbV2ApplyGyroAssistSpeedCap(leftSpeed, rightSpeed); long sentinel = speedPercent < 0 ? -2147483647L : 2147483647L; stbV2BeginMotionPair(sentinel, sentinel, leftSpeed, rightSpeed, speedPercent < 0); } else { stbV2SetSpeedBySelector(selector, speedPercent); if (speedPercent >= 0) stbV2MoveBySelector(selector); else stbV2ReverseBySelector(selector); } stbV2MotionTimeoutAtMs = millis() + durationMs; return; } stbV2SetSpeedBySelector(selector, speedPercent); stbV2MoveBySelector(selector); unsigned long stopAt = millis() + durationMs; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i)) { stbV2Motors[i].timedMoveStopAtMs = stopAt; } } }'
  ].join('\n');
}

function ensureStbV2MegaTurnHelpers() {
  ensureStbV2MegaDistanceHelpers();
  ensureStbV2MegaMoveHelpers();
  Blockly.Arduino.definitions_['stb_v2_runtime_turn'] = [
    'int32_t stbV2TurnValueToWheelDistanceMm(float value, const String& unit) { float magnitude = value < 0 ? -value : value; float distanceCm = 0.0f; if (unit == "ROTATIONS") { distanceCm = magnitude * stbV2WheelCircumferenceCm(); } else { distanceCm = 3.1415926f * stbV2BoardConfig.trackWidthCm * (magnitude / 360.0f); } return lroundf(distanceCm * 10.0f); }',
    'float stbV2AverageTurnDistanceDeltaCm() { float total = 0.0f; uint8_t count = 0; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2MotorInMotionGroup(i)) { continue; } total += fabsf(stbV2TicksToCm(stbV2Motors[i].encoderTicks - stbV2StraightTurnBaseline[i])); count++; } if (count == 0) { return 0.0f; } return total / count; }',
    'String stbV2OppositeTurnSide(const String& side) { return side == "RIGHT" ? String("LEFT") : String("RIGHT"); }',
    'void stbV2ApplyTurnPwm(const String& side, int speedPercent) { int commanded = constrain(abs(speedPercent), 20, 100); for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2MotorInMotionGroup(i)) { continue; } bool isLeft = stbV2Motors[i].sideRole == STB_V2_SIDE_LEFT; int signedSpeed = (side == "RIGHT") ? (isLeft ? commanded : -commanded) : (isLeft ? -commanded : commanded); if (stbV2Motors[i].appliedSpeedPercent != signedSpeed) { stbV2MoveMotorPwm(i, signedSpeed); } } }',
    'bool stbV2PrepareTurnGyro() { stbV2ConfigureGyro(String("Z"), true); if (!stbV2InitGyroHardware()) { return false; } if (!stbV2Gyro.calibrated) { stbV2CalibrateGyro(); } if (stbV2Gyro.ready && stbV2Gyro.calibrated && !stbV2Gyro.postureCalibrated) { stbV2CalibrateGyroPosture(); } stbV2UpdateGyro(); return stbV2Gyro.ready && stbV2Gyro.calibrated && stbV2Gyro.postureCalibrated; }',
    'void stbV2ClearTurnStates() { stbV2StraightTurnActive = false; stbV2GyroTurnActive = false; stbV2GyroTurnCorrectionPhase = false; stbV2GyroTurnSettleActive = false; stbV2GyroTurnSettleUntilMs = 0UL; stbV2GyroTurnTimeoutAtMs = 0UL; stbV2GyroTurnSide = ""; stbV2GyroTurnRequestedSide = ""; }',
    'void stbV2BeginGyroTurnCorrection(unsigned long nowMs) { float currentTurnedDeg = stbV2SignedTurnProgressDeg(); float remainingDeg = stbV2GyroTurnTargetDeg - currentTurnedDeg; if (fabsf(remainingDeg) <= STB_V2_TURN_GYRO_TOLERANCE_DEG) { stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); return; } if (remainingDeg < 0.0f && fabsf(remainingDeg) < STB_V2_TURN_GYRO_REVERSE_CORRECTION_THRESHOLD_DEG) { stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); return; } stbV2GyroTurnCorrectionPhase = true; stbV2GyroTurnSettleActive = false; stbV2GyroTurnSide = remainingDeg >= 0.0f ? stbV2GyroTurnRequestedSide : stbV2OppositeTurnSide(stbV2GyroTurnRequestedSide); float magnitude = fabsf(remainingDeg); int correctionSpeed = constrain(abs(stbV2GyroTurnBaseSpeed), 20, 42); if (magnitude < 12.0f) { correctionSpeed = 24; } if (magnitude < 5.0f) { correctionSpeed = 20; } stbV2ApplyTurnPwm(stbV2GyroTurnSide, correctionSpeed); }',
    'void stbV2UpdateStraightTurn(unsigned long now) { if (!stbV2StraightTurnActive) { return; } bool anyMotionActive = false; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { STBV2MotorState &motor = stbV2Motors[i]; if (!stbV2MotorInMotionGroup(i)) { continue; } if (motor.motionActive || motor.busy) { anyMotionActive = true; break; } } bool reached = stbV2AverageTurnDistanceDeltaCm() >= stbV2StraightTurnTargetCm; bool timedOut = stbV2StraightTurnTimeoutAtMs > 0UL && now >= stbV2StraightTurnTimeoutAtMs; if (!(reached || timedOut || !anyMotionActive)) { return; } stbV2StraightTurnActive = false; stbV2StopBySelector("MOTION"); if (stbV2GyroTurnActive && !timedOut) { stbV2GyroTurnSettleActive = true; stbV2GyroTurnCorrectionPhase = false; stbV2GyroTurnSettleUntilMs = now + STB_V2_TURN_SETTLE_MS; } else if (timedOut) { stbV2ClearTurnStates(); } }',
    'void stbV2UpdateGyroTurn(unsigned long now) { if (!stbV2GyroTurnActive) { return; } if (stbV2GyroTurnTimeoutAtMs > 0UL && now >= stbV2GyroTurnTimeoutAtMs) { stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); return; } if (stbV2GyroTurnSettleActive) { if (now < stbV2GyroTurnSettleUntilMs) { return; } stbV2BeginGyroTurnCorrection(now); return; } if (!stbV2GyroTurnCorrectionPhase) { return; } float currentTurnedDeg = stbV2SignedTurnProgressDeg(); float remainingDeg = stbV2GyroTurnTargetDeg - currentTurnedDeg; if (fabsf(remainingDeg) <= STB_V2_TURN_GYRO_TOLERANCE_DEG) { stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); return; } if (remainingDeg < 0.0f && fabsf(remainingDeg) < STB_V2_TURN_GYRO_REVERSE_CORRECTION_THRESHOLD_DEG) { stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); return; } String desiredSide = remainingDeg >= 0.0f ? stbV2GyroTurnRequestedSide : stbV2OppositeTurnSide(stbV2GyroTurnRequestedSide); float magnitude = fabsf(remainingDeg); int correctionSpeed = constrain(abs(stbV2GyroTurnBaseSpeed), 20, 34); if (magnitude < 10.0f) { correctionSpeed = 22; } if (magnitude < 4.0f) { correctionSpeed = 20; } if (desiredSide != stbV2GyroTurnSide) { stbV2GyroTurnSide = desiredSide; } stbV2ApplyTurnPwm(stbV2GyroTurnSide, correctionSpeed); }',
    'void stbV2TurnContinuous(const String& side) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2MotorInMotionGroup(i)) { continue; } int speedPercent = abs(stbV2Motors[i].lastSpeedPercent); bool isLeft = stbV2Motors[i].sideRole == STB_V2_SIDE_LEFT; int signedSpeed = 0; if (side == "RIGHT") { signedSpeed = isLeft ? speedPercent : -speedPercent; } else { signedSpeed = isLeft ? -speedPercent : speedPercent; } stbV2MoveMotorPwm(i, signedSpeed); } }',
    'void stbV2TurnByAmount(const String& side, float value, const String& unit, int speedPercent) { int32_t wheelDistanceMm = stbV2TurnValueToWheelDistanceMm(value, unit); if (wheelDistanceMm == 0) { return; } stbV2StopBySelector("MOTION"); stbV2ClearTurnStates(); int constrainedSpeed = constrain(abs(speedPercent), 20, 100); if (constrainedSpeed == 0) { return; } stbV2RuntimeTick(); bool useGyroConfirm = unit == "DEGREES" && stbV2UseGyroSync && stbV2PrepareTurnGyro(); if (useGyroConfirm) { stbV2GyroTurnActive = true; stbV2GyroTurnCorrectionPhase = false; stbV2GyroTurnSettleActive = false; stbV2GyroTurnStartAngle = stbV2Gyro.angleDeg; stbV2GyroTurnTargetDeg = fabsf(value); stbV2GyroTurnRequestedSide = side; stbV2GyroTurnSide = side; stbV2GyroTurnBaseSpeed = constrainedSpeed; unsigned long durationMs = static_cast<unsigned long>((fabsf(value) / 90.0f) * 3200.0f) + 3200UL; stbV2GyroTurnTimeoutAtMs = millis() + (durationMs < 4500UL ? 4500UL : (durationMs > 14000UL ? 14000UL : durationMs)); } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { stbV2StraightTurnBaseline[i] = stbV2Motors[i].encoderTicks; } stbV2ApplyTurnPwm(side, constrainedSpeed); stbV2StraightTurnTargetCm = fabsf(static_cast<float>(wheelDistanceMm)) / 10.0f; unsigned long durationMs = static_cast<unsigned long>((stbV2StraightTurnTargetCm / 5.0f) * 1500.0f) + 3000UL; stbV2StraightTurnTimeoutAtMs = millis() + (durationMs < 4000UL ? 4000UL : (durationMs > 15000UL ? 15000UL : durationMs)); stbV2StraightTurnActive = true; }'
  ].join('\n');
}

function ensureStbV2MegaStatusHelpers() {
  ensureStbV2MegaBase();
  Blockly.Arduino.definitions_['stb_v2_runtime_status'] = [
    'float stbV2AverageMetricBySelector(const String& selector, uint8_t metricType) { float total = 0.0f; uint8_t count = 0; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2SelectorMatchesMotor(selector, i)) { continue; } count++; switch (metricType) { case 0: total += static_cast<float>(stbV2Motors[i].lastSpeedPercent); break; case 1: total += static_cast<float>(stbV2Motors[i].measuredRpmX100) / 100.0f; break; case 2: total += static_cast<float>(stbV2Motors[i].encoderTicks); break; case 3: total += static_cast<float>(stbV2Motors[i].distanceCmX100) / 100.0f; break; } } if (count == 0) { return 0.0f; } return total / count; }',
    'float stbV2GetStoredSpeedPercent(const String& selector) { return stbV2AverageMetricBySelector(selector, 0); }',
    'float stbV2GetCurrentMotorRpm(const String& selector) { return stbV2AverageMetricBySelector(selector, 1); }',
    'float stbV2GetEncoderValue(const String& selector) { return stbV2AverageMetricBySelector(selector, 2); }',
    'float stbV2GetDistanceCm(const String& selector) { return stbV2AverageMetricBySelector(selector, 3); }',
    'bool stbV2IsMotorMoving(const String& selector) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i) && (stbV2Motors[i].motionActive || stbV2Motors[i].busy)) { return true; } } return false; }',
    'void stbV2ResetDistanceBySelector(const String& selector) { for (uint8_t nodeIndex = 0; nodeIndex < STB_V2_NODE_COUNT; ++nodeIndex) { uint8_t mask = stbV2MotorMaskForNodeSelector(nodeIndex, selector); if (mask == 0) { continue; } stbV2SendFrame(nodeIndex, STB_V2_CMD_RESET_ENCODER, mask, 0, 0, 0, 0, 0); for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].nodeIndex != nodeIndex) { continue; } if ((mask & (1u << stbV2Motors[i].localIndex)) == 0) { continue; } stbV2Motors[i].encoderTicks = 0; stbV2Motors[i].distanceCmX100 = 0; } } }',
    'String stbV2GetLastStopReason(const String& selector) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i)) { return stbV2StopReasonText(stbV2Motors[i].lastStopReason); } } return "ninguno"; }',
    'int stbV2GetLastErrorCode(uint8_t nodeIndex) { return nodeIndex < STB_V2_NODE_COUNT ? stbV2Nodes[nodeIndex].lastErrorCode : 0; }'
  ].join('\n');
}

function ensureStbV2MegaTriggerHelpers() {
  ensureStbV2MegaBase();
  Blockly.Arduino.definitions_['stb_v2_runtime_triggers'] = [
    'void stbV2ConfigureTriggerBySelector(const String& triggerSelector, bool greaterThan, int threshold, const String& targetSelector) { uint8_t nodeIndex = 0; uint8_t triggerIndex = 0; bool useA1 = false; if (!stbV2ParseTriggerSelector(triggerSelector, nodeIndex, triggerIndex, useA1)) { return; } uint8_t mask = stbV2MotorMaskForNodeSelector(nodeIndex, targetSelector); uint8_t flags = 0; if (mask != 0) { flags |= STB_V2_TRIGGER_ENABLED; } if (greaterThan) { flags |= STB_V2_TRIGGER_GREATER_THAN; } if (useA1) { flags |= STB_V2_TRIGGER_PIN_A1; } stbV2SendFrame(nodeIndex, STB_V2_CMD_CONFIG_TRIGGER, triggerIndex, flags, 0, 0, static_cast<uint16_t>(threshold), mask); }',
    'void stbV2DisableTriggerBySelector(const String& triggerSelector) { uint8_t nodeIndex = 0; uint8_t triggerIndex = 0; bool useA1 = false; if (!stbV2ParseTriggerSelector(triggerSelector, nodeIndex, triggerIndex, useA1)) { return; } uint8_t flags = useA1 ? STB_V2_TRIGGER_PIN_A1 : 0; stbV2SendFrame(nodeIndex, STB_V2_CMD_CONFIG_TRIGGER, triggerIndex, flags, 0, 0, 0, 0); stbV2Triggers[nodeIndex][triggerIndex] = {false, false, false, 0, 0, 0}; }',
    'void stbV2DisableAllTriggers() { stbV2DisableTriggerBySelector("NA_A0"); stbV2DisableTriggerBySelector("NA_A1"); stbV2DisableTriggerBySelector("NB_A0"); stbV2DisableTriggerBySelector("NB_A1"); }'
  ].join('\n');
}

function ensureStbV2LocalRuntime() {
  Blockly.Arduino.definitions_['stb_v2_local_runtime'] = [
    'struct STBV2LocalButtonState {',
    '  uint8_t pin;',
    '  bool currentPressed;',
    '  bool lastRawPressed;',
    '  unsigned long lastChangeMs;',
    '  uint32_t pressCount;',
    '};',
    '',
    'struct STBV2LocalInfraredState {',
    '  uint8_t receiverPin;',
    '  uint8_t emitterPin;',
    '  bool receiverDetected;',
    '  bool lastRawDetected;',
    '  bool emitterActive;',
    '  unsigned long lastChangeMs;',
    '  uint32_t detectionCount;',
    '};',
    '',
    'struct STBV2LocalBuzzerState {',
    '  uint8_t pin;',
    '  bool active;',
    '  uint16_t frequencyHz;',
    '};',
    '',
    'struct STBV2LocalMicrophoneState {',
    '  uint8_t pin;',
    '  bool calibrated;',
    '  uint16_t baselineRaw;',
    '};',
    '',
    'struct STBV2LocalBluetoothState {',
    '  bool started;',
    '  unsigned long baudRate;',
    '};',
    '',
    'const uint8_t STB_V2_LOCAL_MIC_PIN = A13;',
    'const uint8_t STB_V2_LOCAL_LM335_PIN = A14;',
    'const uint8_t STB_V2_LOCAL_LDR_PIN = A15;',
    'const unsigned long STB_V2_LOCAL_BUTTON_DEBOUNCE_MS = 20UL;',
    'const unsigned long STB_V2_LOCAL_IR_DEBOUNCE_MS = 5UL;',
    '',
    'bool stbV2LocalRuntimeInitialized = false;',
    'STBV2LocalButtonState stbV2LocalButtons[6] = {',
    '  {38, false, false, 0UL, 0UL},',
    '  {39, false, false, 0UL, 0UL},',
    '  {40, false, false, 0UL, 0UL},',
    '  {41, false, false, 0UL, 0UL},',
    '  {42, false, false, 0UL, 0UL},',
    '  {43, false, false, 0UL, 0UL}',
    '};',
    'STBV2LocalInfraredState stbV2LocalInfrared = {13, 44, false, false, false, 0UL, 0UL};',
    'STBV2LocalBuzzerState stbV2LocalBuzzer = {12, false, 0};',
    'STBV2LocalMicrophoneState stbV2LocalMicrophone = {STB_V2_LOCAL_MIC_PIN, false, 0};',
    'STBV2LocalBluetoothState stbV2LocalBluetooth = {false, 0UL};',
    '',
    'unsigned long stbV2LocalDurationMs(float value, const String& unit) {',
    '  if (value < 0.0f) {',
    '    value = 0.0f;',
    '  }',
    '  return unit == "SECONDS" ? static_cast<unsigned long>(value * 1000.0f) : static_cast<unsigned long>(value);',
    '}',
    '',
    'bool stbV2LocalCompareFloat(float leftValue, const String& comparison, float rightValue) {',
    '  if (comparison == "GT") { return leftValue > rightValue; }',
    '  if (comparison == "LT") { return leftValue < rightValue; }',
    '  if (comparison == "GTE") { return leftValue >= rightValue; }',
    '  if (comparison == "LTE") { return leftValue <= rightValue; }',
    '  if (comparison == "EQ") { return fabsf(leftValue - rightValue) <= 0.01f; }',
    '  if (comparison == "NEQ") { return fabsf(leftValue - rightValue) > 0.01f; }',
    '  return false;',
    '}',
    '',
    'int8_t stbV2LocalButtonIndexFromName(const String& buttonName) {',
    '  if (buttonName == "B1") return 0;',
    '  if (buttonName == "B2") return 1;',
    '  if (buttonName == "B3") return 2;',
    '  if (buttonName == "B4") return 3;',
    '  if (buttonName == "B5") return 4;',
    '  if (buttonName == "B6") return 5;',
    '  return -1;',
    '}',
    '',
    'void stbV2LocalUpdateButtons() {',
    '  unsigned long now = millis();',
    '  for (uint8_t i = 0; i < 6; ++i) {',
    '    STBV2LocalButtonState &button = stbV2LocalButtons[i];',
    '    bool rawPressed = digitalRead(button.pin) == HIGH;',
    '    if (rawPressed != button.lastRawPressed) {',
    '      button.lastRawPressed = rawPressed;',
    '      button.lastChangeMs = now;',
    '    }',
    '    if ((now - button.lastChangeMs) >= STB_V2_LOCAL_BUTTON_DEBOUNCE_MS && button.currentPressed != rawPressed) {',
    '      button.currentPressed = rawPressed;',
    '      if (button.currentPressed) {',
    '        button.pressCount++;',
    '      }',
    '    }',
    '  }',
    '}',
    '',
    'bool stbV2LocalReadButton(const String& buttonName) {',
    '  int8_t index = stbV2LocalButtonIndexFromName(buttonName);',
    '  if (index < 0) { return false; }',
    '  stbV2LocalUpdateButtons();',
    '  return stbV2LocalButtons[index].currentPressed;',
    '}',
    '',
    'uint32_t stbV2LocalGetButtonCount(const String& buttonName) {',
    '  int8_t index = stbV2LocalButtonIndexFromName(buttonName);',
    '  if (index < 0) { return 0; }',
    '  stbV2LocalUpdateButtons();',
    '  return stbV2LocalButtons[index].pressCount;',
    '}',
    '',
    'void stbV2LocalResetButtonCount(const String& buttonName) {',
    '  int8_t index = stbV2LocalButtonIndexFromName(buttonName);',
    '  if (index < 0) { return; }',
    '  stbV2LocalButtons[index].pressCount = 0;',
    '}',
    '',
    'void stbV2LocalUpdateInfrared() {',
    '  bool rawDetected = digitalRead(stbV2LocalInfrared.receiverPin) == HIGH;',
    '  unsigned long now = millis();',
    '  if (rawDetected != stbV2LocalInfrared.lastRawDetected) {',
    '    stbV2LocalInfrared.lastRawDetected = rawDetected;',
    '    stbV2LocalInfrared.lastChangeMs = now;',
    '  }',
    '  if ((now - stbV2LocalInfrared.lastChangeMs) >= STB_V2_LOCAL_IR_DEBOUNCE_MS && rawDetected != stbV2LocalInfrared.receiverDetected) {',
    '    stbV2LocalInfrared.receiverDetected = rawDetected;',
    '    if (rawDetected) {',
    '      stbV2LocalInfrared.detectionCount++;',
    '    }',
    '  }',
    '}',
    '',
    'bool stbV2LocalInfraredDetected() {',
    '  stbV2LocalUpdateInfrared();',
    '  return stbV2LocalInfrared.receiverDetected;',
    '}',
    '',
    'uint32_t stbV2LocalGetInfraredDetectionCount() {',
    '  stbV2LocalUpdateInfrared();',
    '  return stbV2LocalInfrared.detectionCount;',
    '}',
    '',
    'void stbV2LocalResetInfraredDetectionCount() {',
    '  stbV2LocalInfrared.detectionCount = 0;',
    '}',
    '',
    'void stbV2LocalSetInfraredEmitter(bool active) {',
    '  stbV2LocalInfrared.emitterActive = active;',
    '  digitalWrite(stbV2LocalInfrared.emitterPin, active ? HIGH : LOW);',
    '}',
    '',
    'bool stbV2LocalInfraredEmitterActive() {',
    '  return stbV2LocalInfrared.emitterActive;',
    '}',
    '',
    'uint32_t stbV2LocalMeasureInfraredPulses(unsigned long durationMs) {',
    '  if (durationMs == 0UL) { return 0UL; }',
    '  unsigned long startMs = millis();',
    '  bool lastState = stbV2LocalInfraredDetected();',
    '  uint32_t pulseCount = 0UL;',
    '  while ((millis() - startMs) < durationMs) {',
    '    stbV2LocalRuntimeTick();',
    '    bool currentState = stbV2LocalInfrared.receiverDetected;',
    '    if (currentState && !lastState) {',
    '      pulseCount++;',
    '    }',
    '    lastState = currentState;',
    '  }',
    '  return pulseCount;',
    '}',
    '',
    'void stbV2LocalEmitInfraredPulses(uint32_t pulseCount, unsigned long durationMs) {',
    '  if (pulseCount == 0UL) {',
    '    stbV2LocalSetInfraredEmitter(false);',
    '    return;',
    '  }',
    '  if (durationMs == 0UL) { durationMs = pulseCount; }',
    '  unsigned long totalUs = durationMs * 1000UL;',
    '  unsigned long periodUs = totalUs / pulseCount;',
    '  if (periodUs < 2UL) { periodUs = 2UL; }',
    '  unsigned long onUs = periodUs / 2UL;',
    '  unsigned long offUs = periodUs - onUs;',
    '  if (onUs == 0UL) { onUs = 1UL; }',
    '  if (offUs == 0UL) { offUs = 1UL; }',
    '  for (uint32_t i = 0; i < pulseCount; ++i) {',
    '    stbV2LocalSetInfraredEmitter(true);',
    '    delayMicroseconds(static_cast<unsigned int>(onUs));',
    '    stbV2LocalSetInfraredEmitter(false);',
    '    if (i + 1UL < pulseCount) {',
    '      delayMicroseconds(static_cast<unsigned int>(offUs));',
    '    }',
    '  }',
    '  stbV2LocalSetInfraredEmitter(false);',
    '}',
    '',
    'uint16_t stbV2LocalNoteFrequency(const String& note) {',
    '  if (note == "C4") return 262;',
    '  if (note == "D4") return 294;',
    '  if (note == "E4") return 330;',
    '  if (note == "F4") return 349;',
    '  if (note == "G4") return 392;',
    '  if (note == "A4") return 440;',
    '  if (note == "B4") return 494;',
    '  if (note == "C5") return 523;',
    '  return 440;',
    '}',
    '',
    'void stbV2LocalBuzzerOn(uint16_t frequencyHz) {',
    '  if (frequencyHz == 0) { frequencyHz = 440; }',
    '  tone(stbV2LocalBuzzer.pin, frequencyHz);',
    '  stbV2LocalBuzzer.active = true;',
    '  stbV2LocalBuzzer.frequencyHz = frequencyHz;',
    '}',
    '',
    'void stbV2LocalBuzzerOff() {',
    '  noTone(stbV2LocalBuzzer.pin);',
    '  stbV2LocalBuzzer.active = false;',
    '  stbV2LocalBuzzer.frequencyHz = 0;',
    '}',
    '',
    'void stbV2LocalPlayTone(uint16_t frequencyHz, unsigned long durationMs) {',
    '  stbV2LocalBuzzerOn(frequencyHz);',
    '  if (durationMs > 0UL) {',
    '    delay(durationMs);',
    '    stbV2LocalBuzzerOff();',
    '  }',
    '}',
    '',
    'void stbV2LocalPlayNote(const String& note, unsigned long durationMs) {',
    '  stbV2LocalPlayTone(stbV2LocalNoteFrequency(note), durationMs);',
    '}',
    '',
    'bool stbV2LocalBuzzerActive() { return stbV2LocalBuzzer.active; }',
    'uint16_t stbV2LocalBuzzerFrequency() { return stbV2LocalBuzzer.frequencyHz; }',
    '',
    'int stbV2LocalReadLightRaw() { return analogRead(STB_V2_LOCAL_LDR_PIN); }',
    '',
    'float stbV2LocalReadLightPercent() {',
    '  int raw = constrain(stbV2LocalReadLightRaw(), 0, 1023);',
    '  return ((1023.0f - static_cast<float>(raw)) * 100.0f) / 1023.0f;',
    '}',
    '',
    'bool stbV2LocalHasBrightLight() { return stbV2LocalReadLightPercent() >= 70.0f; }',
    'bool stbV2LocalHasLowLight() { return stbV2LocalReadLightPercent() <= 30.0f; }',
    '',
    'int stbV2LocalReadTemperatureRaw() { return analogRead(STB_V2_LOCAL_LM335_PIN); }',
    'float stbV2LocalReadTemperatureVoltage() { return (static_cast<float>(stbV2LocalReadTemperatureRaw()) * 5.0f) / 1023.0f; }',
    'float stbV2LocalReadTemperatureKelvin() { return stbV2LocalReadTemperatureVoltage() * 100.0f; }',
    'float stbV2LocalReadTemperatureCelsius() { return stbV2LocalReadTemperatureKelvin() - 273.15f; }',
    'bool stbV2LocalIsHot() { return stbV2LocalReadTemperatureCelsius() >= 30.0f; }',
    'bool stbV2LocalIsCold() { return stbV2LocalReadTemperatureCelsius() <= 20.0f; }',
    '',
    'int stbV2LocalReadMicrophoneRaw() { return analogRead(stbV2LocalMicrophone.pin); }',
    '',
    'void stbV2LocalCalibrateMicrophone() {',
    '  const uint16_t samples = 200;',
    '  uint32_t total = 0UL;',
    '  for (uint16_t i = 0; i < samples; ++i) {',
    '    total += static_cast<uint32_t>(stbV2LocalReadMicrophoneRaw());',
    '    delay(2);',
    '  }',
    '  stbV2LocalMicrophone.baselineRaw = static_cast<uint16_t>(total / samples);',
    '  stbV2LocalMicrophone.calibrated = true;',
    '}',
    '',
    'bool stbV2LocalMicrophoneCalibrated() { return stbV2LocalMicrophone.calibrated; }',
    '',
    'float stbV2LocalReadSoundLevelPercent() {',
    '  int raw = stbV2LocalReadMicrophoneRaw();',
    '  int baseline = stbV2LocalMicrophone.calibrated ? stbV2LocalMicrophone.baselineRaw : 512;',
    '  int deviation = abs(raw - baseline);',
    '  float percent = (static_cast<float>(deviation) * 100.0f) / 512.0f;',
    '  if (percent < 0.0f) { percent = 0.0f; }',
    '  if (percent > 100.0f) { percent = 100.0f; }',
    '  return percent;',
    '}',
    '',
    'bool stbV2LocalHasLoudSound() { return stbV2LocalReadSoundLevelPercent() >= 60.0f; }',
    'bool stbV2LocalHasLowSound() { return stbV2LocalReadSoundLevelPercent() <= 15.0f; }',
    '',
    'HardwareSerial& stbV2LocalBluetoothPort() { return Serial2; }',
    '',
    'void stbV2LocalBluetoothBegin(unsigned long baudRate) {',
    '  if (baudRate == 0UL) { baudRate = 9600UL; }',
    '  stbV2LocalBluetoothPort().begin(baudRate);',
    '  stbV2LocalBluetooth.started = true;',
    '  stbV2LocalBluetooth.baudRate = baudRate;',
    '}',
    '',
    'void stbV2LocalBluetoothEnd() {',
    '  if (stbV2LocalBluetooth.started) {',
    '    stbV2LocalBluetoothPort().end();',
    '  }',
    '  stbV2LocalBluetooth.started = false;',
    '  stbV2LocalBluetooth.baudRate = 0UL;',
    '}',
    '',
    'bool stbV2LocalBluetoothStarted() { return stbV2LocalBluetooth.started; }',
    'int stbV2LocalBluetoothAvailable() { return stbV2LocalBluetooth.started ? stbV2LocalBluetoothPort().available() : 0; }',
    'bool stbV2LocalBluetoothHasData() { return stbV2LocalBluetoothAvailable() > 0; }',
    '',
    'void stbV2LocalBluetoothPrint(const String& text) {',
    '  if (!stbV2LocalBluetooth.started) { stbV2LocalBluetoothBegin(9600UL); }',
    '  stbV2LocalBluetoothPort().print(text);',
    '}',
    '',
    'void stbV2LocalBluetoothPrintLine(const String& text) {',
    '  if (!stbV2LocalBluetooth.started) { stbV2LocalBluetoothBegin(9600UL); }',
    '  stbV2LocalBluetoothPort().println(text);',
    '}',
    '',
    'void stbV2LocalBluetoothWriteByte(uint8_t value) {',
    '  if (!stbV2LocalBluetooth.started) { stbV2LocalBluetoothBegin(9600UL); }',
    '  stbV2LocalBluetoothPort().write(value);',
    '}',
    '',
    'int stbV2LocalBluetoothReadByte() {',
    '  if (!stbV2LocalBluetooth.started || !stbV2LocalBluetoothHasData()) { return -1; }',
    '  return stbV2LocalBluetoothPort().read();',
    '}',
    '',
    'String stbV2LocalBluetoothReadString() {',
    '  if (!stbV2LocalBluetooth.started || !stbV2LocalBluetoothHasData()) { return String(""); }',
    '  return stbV2LocalBluetoothPort().readString();',
    '}',
    '',
    'String stbV2LocalBluetoothReadLine() {',
    '  if (!stbV2LocalBluetooth.started || !stbV2LocalBluetoothHasData()) { return String(""); }',
    '  return stbV2LocalBluetoothPort().readStringUntil(\'\\n\');',
    '}',
    '',
    'void stbV2LocalBluetoothClearBuffer() {',
    '  while (stbV2LocalBluetoothHasData()) {',
    '    stbV2LocalBluetoothPort().read();',
    '  }',
    '}',
    '',
    'void stbV2LocalInitRuntime() {',
    '  if (stbV2LocalRuntimeInitialized) { return; }',
    '  for (uint8_t i = 0; i < 6; ++i) {',
    '    pinMode(stbV2LocalButtons[i].pin, INPUT);',
    '  }',
    '  pinMode(stbV2LocalInfrared.receiverPin, INPUT);',
    '  pinMode(stbV2LocalInfrared.emitterPin, OUTPUT);',
    '  digitalWrite(stbV2LocalInfrared.emitterPin, LOW);',
    '  pinMode(stbV2LocalBuzzer.pin, OUTPUT);',
    '  noTone(stbV2LocalBuzzer.pin);',
    '  stbV2LocalUpdateButtons();',
    '  stbV2LocalUpdateInfrared();',
    '  stbV2LocalRuntimeInitialized = true;',
    '}',
    '',
    'void stbV2LocalRuntimeTick() {',
    '  if (!stbV2LocalRuntimeInitialized) { return; }',
    '  stbV2LocalUpdateButtons();',
    '  stbV2LocalUpdateInfrared();',
    '}'
  ].join('\n');

  Blockly.Arduino.setups_['stb_v2_local_runtime_setup'] = 'stbV2LocalInitRuntime();';
  Blockly.Arduino.loops_['stb_v2_local_runtime_loop'] = 'stbV2LocalRuntimeTick();';
}

function ensureStbV2LocalUtilsRuntime() {
  Blockly.Arduino.definitions_['stb_v2_local_utils_runtime'] = [
    'unsigned long stbV2LocalDurationMs(float value, const String& unit) {',
    '  if (value < 0.0f) { value = 0.0f; }',
    '  return unit == "SECONDS" ? static_cast<unsigned long>(value * 1000.0f) : static_cast<unsigned long>(value);',
    '}',
    '',
    'bool stbV2LocalCompareFloat(float leftValue, const String& comparison, float rightValue) {',
    '  if (comparison == "GT") { return leftValue > rightValue; }',
    '  if (comparison == "LT") { return leftValue < rightValue; }',
    '  if (comparison == "GTE") { return leftValue >= rightValue; }',
    '  if (comparison == "LTE") { return leftValue <= rightValue; }',
    '  if (comparison == "EQ") { return fabsf(leftValue - rightValue) <= 0.01f; }',
    '  if (comparison == "NEQ") { return fabsf(leftValue - rightValue) > 0.01f; }',
    '  return false;',
    '}'
  ].join('\n');
}

function ensureStbV2ButtonsRuntime() {
  Blockly.Arduino.definitions_['stb_v2_buttons_runtime'] = [
    'struct STBV2ButtonState { uint8_t pin; bool currentPressed; bool lastRawPressed; unsigned long lastChangeMs; uint32_t pressCount; };',
    'const unsigned long STB_V2_BUTTON_DEBOUNCE_MS = 20UL;',
    'bool stbV2ButtonsInitialized = false;',
    'STBV2ButtonState stbV2Buttons[6] = {{38,false,false,0UL,0UL},{39,false,false,0UL,0UL},{40,false,false,0UL,0UL},{41,false,false,0UL,0UL},{42,false,false,0UL,0UL},{43,false,false,0UL,0UL}};',
    'int8_t stbV2ButtonIndexFromName(const String& buttonName) { if (buttonName == "B1") return 0; if (buttonName == "B2") return 1; if (buttonName == "B3") return 2; if (buttonName == "B4") return 3; if (buttonName == "B5") return 4; if (buttonName == "B6") return 5; return -1; }',
    'void stbV2ButtonsTick() { unsigned long now = millis(); for (uint8_t i = 0; i < 6; ++i) { STBV2ButtonState &button = stbV2Buttons[i]; bool rawPressed = digitalRead(button.pin) == HIGH; if (rawPressed != button.lastRawPressed) { button.lastRawPressed = rawPressed; button.lastChangeMs = now; } if ((now - button.lastChangeMs) >= STB_V2_BUTTON_DEBOUNCE_MS && button.currentPressed != rawPressed) { button.currentPressed = rawPressed; if (button.currentPressed) { button.pressCount++; } } } }',
    'void stbV2ButtonsInit() { if (stbV2ButtonsInitialized) return; for (uint8_t i = 0; i < 6; ++i) { pinMode(stbV2Buttons[i].pin, INPUT); } stbV2ButtonsTick(); stbV2ButtonsInitialized = true; }',
    'bool stbV2ReadButton(const String& buttonName) { int8_t index = stbV2ButtonIndexFromName(buttonName); if (index < 0) return false; stbV2ButtonsTick(); return stbV2Buttons[index].currentPressed; }',
    'uint32_t stbV2GetButtonCount(const String& buttonName) { int8_t index = stbV2ButtonIndexFromName(buttonName); if (index < 0) return 0; stbV2ButtonsTick(); return stbV2Buttons[index].pressCount; }',
    'void stbV2ResetButtonCount(const String& buttonName) { int8_t index = stbV2ButtonIndexFromName(buttonName); if (index < 0) return; stbV2Buttons[index].pressCount = 0; }'
  ].join('\n');
  Blockly.Arduino.setups_['stb_v2_buttons_setup'] = 'stbV2ButtonsInit();';
  Blockly.Arduino.loops_['stb_v2_buttons_loop'] = 'stbV2ButtonsTick();';
}

function ensureStbV2ButtonsBase() {
  Blockly.Arduino.definitions_['stb_v2_buttons_base'] = [
    'struct STBV2ButtonState { uint8_t pin; bool currentPressed; bool lastRawPressed; unsigned long lastChangeMs; uint32_t pressCount; };',
    'const unsigned long STB_V2_BUTTON_DEBOUNCE_MS = 20UL;',
    'bool stbV2ButtonsInitialized = false;',
    'STBV2ButtonState stbV2Buttons[6] = {{38,false,false,0UL,0UL},{39,false,false,0UL,0UL},{40,false,false,0UL,0UL},{41,false,false,0UL,0UL},{42,false,false,0UL,0UL},{43,false,false,0UL,0UL}};',
    'int8_t stbV2ButtonIndexFromName(const String& buttonName) { if (buttonName == "B1") return 0; if (buttonName == "B2") return 1; if (buttonName == "B3") return 2; if (buttonName == "B4") return 3; if (buttonName == "B5") return 4; if (buttonName == "B6") return 5; return -1; }',
    'void stbV2ButtonsTick() { unsigned long now = millis(); for (uint8_t i = 0; i < 6; ++i) { STBV2ButtonState &button = stbV2Buttons[i]; bool rawPressed = digitalRead(button.pin) == HIGH; if (rawPressed != button.lastRawPressed) { button.lastRawPressed = rawPressed; button.lastChangeMs = now; } if ((now - button.lastChangeMs) >= STB_V2_BUTTON_DEBOUNCE_MS && button.currentPressed != rawPressed) { button.currentPressed = rawPressed; if (button.currentPressed) { button.pressCount++; } } } }',
    'void stbV2ButtonsInit() { if (stbV2ButtonsInitialized) return; for (uint8_t i = 0; i < 6; ++i) { pinMode(stbV2Buttons[i].pin, INPUT); } stbV2ButtonsTick(); stbV2ButtonsInitialized = true; }'
  ].join('\n');
  Blockly.Arduino.setups_['stb_v2_buttons_setup'] = 'stbV2ButtonsInit();';
  Blockly.Arduino.loops_['stb_v2_buttons_loop'] = 'stbV2ButtonsTick();';
}

function ensureStbV2ButtonsReadHelper() {
  ensureStbV2ButtonsBase();
  Blockly.Arduino.definitions_['stb_v2_buttons_read'] = 'bool stbV2ReadButton(const String& buttonName) { int8_t index = stbV2ButtonIndexFromName(buttonName); if (index < 0) return false; stbV2ButtonsTick(); return stbV2Buttons[index].currentPressed; }';
}

function ensureStbV2ButtonsCountHelper() {
  ensureStbV2ButtonsBase();
  Blockly.Arduino.definitions_['stb_v2_buttons_count'] = 'uint32_t stbV2GetButtonCount(const String& buttonName) { int8_t index = stbV2ButtonIndexFromName(buttonName); if (index < 0) return 0; stbV2ButtonsTick(); return stbV2Buttons[index].pressCount; }';
}

function ensureStbV2ButtonsResetHelper() {
  ensureStbV2ButtonsBase();
  Blockly.Arduino.definitions_['stb_v2_buttons_reset'] = 'void stbV2ResetButtonCount(const String& buttonName) { int8_t index = stbV2ButtonIndexFromName(buttonName); if (index < 0) return; stbV2Buttons[index].pressCount = 0; }';
}

function ensureStbV2InfraredRuntime() {
  ensureStbV2LocalUtilsRuntime();
  Blockly.Arduino.definitions_['stb_v2_infrared_runtime'] = [
    'struct STBV2InfraredState { uint8_t receiverPin; uint8_t emitterPin; bool receiverDetected; bool lastRawDetected; bool emitterActive; unsigned long lastChangeMs; uint32_t detectionCount; };',
    'const unsigned long STB_V2_IR_DEBOUNCE_MS = 5UL;',
    'bool stbV2InfraredInitialized = false;',
    'STBV2InfraredState stbV2Infrared = {13, 44, false, false, false, 0UL, 0UL};',
    'void stbV2InfraredTick() { bool rawDetected = digitalRead(stbV2Infrared.receiverPin) == HIGH; unsigned long now = millis(); if (rawDetected != stbV2Infrared.lastRawDetected) { stbV2Infrared.lastRawDetected = rawDetected; stbV2Infrared.lastChangeMs = now; } if ((now - stbV2Infrared.lastChangeMs) >= STB_V2_IR_DEBOUNCE_MS && rawDetected != stbV2Infrared.receiverDetected) { stbV2Infrared.receiverDetected = rawDetected; if (rawDetected) { stbV2Infrared.detectionCount++; } } }',
    'void stbV2InfraredInit() { if (stbV2InfraredInitialized) return; pinMode(stbV2Infrared.receiverPin, INPUT); pinMode(stbV2Infrared.emitterPin, OUTPUT); digitalWrite(stbV2Infrared.emitterPin, LOW); stbV2InfraredTick(); stbV2InfraredInitialized = true; }',
    'bool stbV2InfraredDetected() { stbV2InfraredTick(); return stbV2Infrared.receiverDetected; }',
    'uint32_t stbV2GetInfraredDetectionCount() { stbV2InfraredTick(); return stbV2Infrared.detectionCount; }',
    'void stbV2ResetInfraredDetectionCount() { stbV2Infrared.detectionCount = 0; }',
    'void stbV2SetInfraredEmitter(bool active) { stbV2Infrared.emitterActive = active; digitalWrite(stbV2Infrared.emitterPin, active ? HIGH : LOW); }',
    'bool stbV2InfraredEmitterActive() { return stbV2Infrared.emitterActive; }',
    'uint32_t stbV2MeasureInfraredPulses(unsigned long durationMs) { if (durationMs == 0UL) return 0UL; unsigned long startMs = millis(); bool lastState = stbV2InfraredDetected(); uint32_t pulseCount = 0UL; while ((millis() - startMs) < durationMs) { stbV2InfraredTick(); bool currentState = stbV2Infrared.receiverDetected; if (currentState && !lastState) { pulseCount++; } lastState = currentState; } return pulseCount; }',
    'void stbV2EmitInfraredPulses(uint32_t pulseCount, unsigned long durationMs) { if (pulseCount == 0UL) { stbV2SetInfraredEmitter(false); return; } if (durationMs == 0UL) { durationMs = pulseCount; } unsigned long totalUs = durationMs * 1000UL; unsigned long periodUs = totalUs / pulseCount; if (periodUs < 2UL) { periodUs = 2UL; } unsigned long onUs = periodUs / 2UL; unsigned long offUs = periodUs - onUs; if (onUs == 0UL) { onUs = 1UL; } if (offUs == 0UL) { offUs = 1UL; } for (uint32_t i = 0; i < pulseCount; ++i) { stbV2SetInfraredEmitter(true); delayMicroseconds(static_cast<unsigned int>(onUs)); stbV2SetInfraredEmitter(false); if (i + 1UL < pulseCount) { delayMicroseconds(static_cast<unsigned int>(offUs)); } } stbV2SetInfraredEmitter(false); }'
  ].join('\n');
  Blockly.Arduino.setups_['stb_v2_infrared_setup'] = 'stbV2InfraredInit();';
  Blockly.Arduino.loops_['stb_v2_infrared_loop'] = 'stbV2InfraredTick();';
}

function ensureStbV2InfraredBase() {
  ensureStbV2LocalUtilsRuntime();
  Blockly.Arduino.definitions_['stb_v2_infrared_base'] = [
    'struct STBV2InfraredState { uint8_t receiverPin; uint8_t emitterPin; bool receiverDetected; bool lastRawDetected; bool emitterActive; unsigned long lastChangeMs; uint32_t detectionCount; };',
    'const unsigned long STB_V2_IR_DEBOUNCE_MS = 5UL;',
    'bool stbV2InfraredInitialized = false;',
    'STBV2InfraredState stbV2Infrared = {13, 44, false, false, false, 0UL, 0UL};',
    'void stbV2InfraredTick() { bool rawDetected = digitalRead(stbV2Infrared.receiverPin) == HIGH; unsigned long now = millis(); if (rawDetected != stbV2Infrared.lastRawDetected) { stbV2Infrared.lastRawDetected = rawDetected; stbV2Infrared.lastChangeMs = now; } if ((now - stbV2Infrared.lastChangeMs) >= STB_V2_IR_DEBOUNCE_MS && rawDetected != stbV2Infrared.receiverDetected) { stbV2Infrared.receiverDetected = rawDetected; if (rawDetected) { stbV2Infrared.detectionCount++; } } }',
    'void stbV2InfraredInit() { if (stbV2InfraredInitialized) return; pinMode(stbV2Infrared.receiverPin, INPUT); pinMode(stbV2Infrared.emitterPin, OUTPUT); digitalWrite(stbV2Infrared.emitterPin, LOW); stbV2InfraredTick(); stbV2InfraredInitialized = true; }'
  ].join('\n');
}

function ensureStbV2InfraredDetectHelper() {
  ensureStbV2InfraredBase();
  Blockly.Arduino.definitions_['stb_v2_infrared_detect'] = 'bool stbV2InfraredDetected() { stbV2InfraredInit(); stbV2InfraredTick(); return stbV2Infrared.receiverDetected; }';
}

function ensureStbV2InfraredCountHelpers() {
  ensureStbV2InfraredBase();
  Blockly.Arduino.definitions_['stb_v2_infrared_count'] = [
    'uint32_t stbV2GetInfraredDetectionCount() { stbV2InfraredInit(); stbV2InfraredTick(); return stbV2Infrared.detectionCount; }',
    'void stbV2ResetInfraredDetectionCount() { stbV2InfraredInit(); stbV2Infrared.detectionCount = 0; }'
  ].join('\n');
}

function ensureStbV2InfraredEmitterHelpers() {
  ensureOpenBlockCooperativeDelay();
  ensureStbV2InfraredBase();
  Blockly.Arduino.definitions_['stb_v2_infrared_emitter'] = [
    'void stbV2SetInfraredEmitter(bool active) { stbV2InfraredInit(); stbV2Infrared.emitterActive = active; digitalWrite(stbV2Infrared.emitterPin, active ? HIGH : LOW); }',
    'bool stbV2InfraredEmitterActive() { stbV2InfraredInit(); return stbV2Infrared.emitterActive; }'
  ].join('\n');
}

function ensureStbV2InfraredPulseHelpers() {
  ensureStbV2InfraredDetectHelper();
  ensureStbV2InfraredEmitterHelpers();
  Blockly.Arduino.definitions_['stb_v2_infrared_pulses'] = [
    'uint32_t stbV2MeasureInfraredPulses(unsigned long durationMs) { if (durationMs == 0UL) return 0UL; unsigned long startMs = millis(); bool lastState = stbV2InfraredDetected(); uint32_t pulseCount = 0UL; while ((millis() - startMs) < durationMs) { stbV2InfraredTick(); bool currentState = stbV2Infrared.receiverDetected; if (currentState && !lastState) { pulseCount++; } lastState = currentState; } return pulseCount; }',
    'void stbV2EmitInfraredPulses(uint32_t pulseCount, unsigned long durationMs) { if (pulseCount == 0UL) { stbV2SetInfraredEmitter(false); return; } if (durationMs == 0UL) { durationMs = pulseCount; } unsigned long totalUs = durationMs * 1000UL; unsigned long periodUs = totalUs / pulseCount; if (periodUs < 2UL) { periodUs = 2UL; } unsigned long onUs = periodUs / 2UL; unsigned long offUs = periodUs - onUs; if (onUs == 0UL) { onUs = 1UL; } if (offUs == 0UL) { offUs = 1UL; } for (uint32_t i = 0; i < pulseCount; ++i) { stbV2SetInfraredEmitter(true); delayMicroseconds(static_cast<unsigned int>(onUs)); stbV2SetInfraredEmitter(false); if (i + 1UL < pulseCount) { delayMicroseconds(static_cast<unsigned int>(offUs)); } } stbV2SetInfraredEmitter(false); }'
  ].join('\n');
}

function ensureStbV2BuzzerRuntime() {
  ensureStbV2LocalUtilsRuntime();
  Blockly.Arduino.definitions_['stb_v2_buzzer_runtime'] = [
    'struct STBV2BuzzerState { uint8_t pin; bool active; uint16_t frequencyHz; };',
    'bool stbV2BuzzerInitialized = false;',
    'STBV2BuzzerState stbV2Buzzer = {12, false, 0};',
    'void stbV2BuzzerInit() { if (stbV2BuzzerInitialized) return; pinMode(stbV2Buzzer.pin, OUTPUT); noTone(stbV2Buzzer.pin); stbV2BuzzerInitialized = true; }',
    'uint16_t stbV2NoteFrequency(const String& note) { if (note == "C4") return 262; if (note == "D4") return 294; if (note == "E4") return 330; if (note == "F4") return 349; if (note == "G4") return 392; if (note == "A4") return 440; if (note == "B4") return 494; if (note == "C5") return 523; return 440; }',
    'void stbV2BuzzerOn(uint16_t frequencyHz) { stbV2BuzzerInit(); if (frequencyHz == 0) { frequencyHz = 440; } tone(stbV2Buzzer.pin, frequencyHz); stbV2Buzzer.active = true; stbV2Buzzer.frequencyHz = frequencyHz; }',
    'void stbV2BuzzerOff() { stbV2BuzzerInit(); noTone(stbV2Buzzer.pin); stbV2Buzzer.active = false; stbV2Buzzer.frequencyHz = 0; }',
    'void stbV2PlayTone(uint16_t frequencyHz, unsigned long durationMs) { stbV2BuzzerOn(frequencyHz); if (durationMs > 0UL) { openBlockCooperativeDelay(durationMs); stbV2BuzzerOff(); } }',
    'void stbV2PlayNote(const String& note, unsigned long durationMs) { stbV2PlayTone(stbV2NoteFrequency(note), durationMs); }',
    'bool stbV2BuzzerActive() { return stbV2Buzzer.active; }',
    'uint16_t stbV2BuzzerFrequency() { return stbV2Buzzer.frequencyHz; }'
  ].join('\n');
  Blockly.Arduino.setups_['stb_v2_buzzer_setup'] = 'stbV2BuzzerInit();';
}

function ensureStbV2BuzzerBase() {
  ensureStbV2LocalUtilsRuntime();
  Blockly.Arduino.definitions_['stb_v2_buzzer_base'] = [
    'struct STBV2BuzzerState { uint8_t pin; bool active; uint16_t frequencyHz; };',
    'bool stbV2BuzzerInitialized = false;',
    'STBV2BuzzerState stbV2Buzzer = {12, false, 0};',
    'void stbV2BuzzerInit() { if (stbV2BuzzerInitialized) return; pinMode(stbV2Buzzer.pin, OUTPUT); noTone(stbV2Buzzer.pin); stbV2BuzzerInitialized = true; }',
    'uint16_t stbV2NoteFrequency(const String& note) { if (note == "C4") return 262; if (note == "D4") return 294; if (note == "E4") return 330; if (note == "F4") return 349; if (note == "G4") return 392; if (note == "A4") return 440; if (note == "B4") return 494; if (note == "C5") return 523; return 440; }'
  ].join('\n');
  Blockly.Arduino.setups_['stb_v2_buzzer_setup'] = 'stbV2BuzzerInit();';
}

function ensureStbV2BuzzerOnOffHelpers() {
  ensureOpenBlockCooperativeDelay();
  ensureStbV2BuzzerBase();
  Blockly.Arduino.definitions_['stb_v2_buzzer_onoff'] = [
    'void stbV2BuzzerOn(uint16_t frequencyHz) { stbV2BuzzerInit(); if (frequencyHz == 0) { frequencyHz = 440; } tone(stbV2Buzzer.pin, frequencyHz); stbV2Buzzer.active = true; stbV2Buzzer.frequencyHz = frequencyHz; }',
    'void stbV2BuzzerOff() { stbV2BuzzerInit(); noTone(stbV2Buzzer.pin); stbV2Buzzer.active = false; stbV2Buzzer.frequencyHz = 0; }'
  ].join('\n');
}

function ensureStbV2BuzzerPlayToneHelper() {
  ensureStbV2BuzzerOnOffHelpers();
  Blockly.Arduino.definitions_['stb_v2_buzzer_play_tone'] = 'void stbV2PlayTone(uint16_t frequencyHz, unsigned long durationMs) { stbV2BuzzerOn(frequencyHz); if (durationMs > 0UL) { openBlockCooperativeDelay(durationMs); stbV2BuzzerOff(); } }';
}

function ensureStbV2BuzzerPlayNoteHelper() {
  ensureStbV2BuzzerPlayToneHelper();
  Blockly.Arduino.definitions_['stb_v2_buzzer_play_note'] = 'void stbV2PlayNote(const String& note, unsigned long durationMs) { stbV2PlayTone(stbV2NoteFrequency(note), durationMs); }';
}

function ensureStbV2BuzzerStateHelpers() {
  ensureStbV2BuzzerBase();
  Blockly.Arduino.definitions_['stb_v2_buzzer_state'] = [
    'bool stbV2BuzzerActive() { return stbV2Buzzer.active; }',
    'uint16_t stbV2BuzzerFrequency() { return stbV2Buzzer.frequencyHz; }'
  ].join('\n');
}

function ensureStbV2LightRuntime() {
  ensureStbV2LocalUtilsRuntime();
  Blockly.Arduino.definitions_['stb_v2_light_runtime'] = [
    'const uint8_t STB_V2_LDR_PIN = A15;',
    'int stbV2ReadLightRaw() { return analogRead(STB_V2_LDR_PIN); }',
    'float stbV2ReadLightPercent() { int raw = constrain(stbV2ReadLightRaw(), 0, 1023); return ((1023.0f - static_cast<float>(raw)) * 100.0f) / 1023.0f; }',
    'bool stbV2HasBrightLight() { return stbV2ReadLightPercent() >= 70.0f; }',
    'bool stbV2HasLowLight() { return stbV2ReadLightPercent() <= 30.0f; }'
  ].join('\n');
}

function ensureStbV2LightBase() {
  Blockly.Arduino.definitions_['stb_v2_light_base'] = [
    'const uint8_t STB_V2_LDR_PIN = A15;',
    'int stbV2ReadLightRaw() { return analogRead(STB_V2_LDR_PIN); }'
  ].join('\n');
}

function ensureStbV2LightPercentHelper() {
  ensureStbV2LightBase();
  Blockly.Arduino.definitions_['stb_v2_light_percent'] = 'float stbV2ReadLightPercent() { int raw = constrain(stbV2ReadLightRaw(), 0, 1023); return ((1023.0f - static_cast<float>(raw)) * 100.0f) / 1023.0f; }';
}

function ensureStbV2LightStateHelpers() {
  ensureStbV2LightPercentHelper();
  Blockly.Arduino.definitions_['stb_v2_light_state'] = [
    'bool stbV2HasBrightLight() { return stbV2ReadLightPercent() >= 70.0f; }',
    'bool stbV2HasLowLight() { return stbV2ReadLightPercent() <= 30.0f; }'
  ].join('\n');
}

function ensureStbV2TemperatureRuntime() {
  ensureStbV2LocalUtilsRuntime();
  Blockly.Arduino.definitions_['stb_v2_temperature_runtime'] = [
    'const uint8_t STB_V2_LM335_PIN = A14;',
    'int stbV2ReadTemperatureRaw() { return analogRead(STB_V2_LM335_PIN); }',
    'float stbV2ReadTemperatureVoltage() { return (static_cast<float>(stbV2ReadTemperatureRaw()) * 5.0f) / 1023.0f; }',
    'float stbV2ReadTemperatureKelvin() { return stbV2ReadTemperatureVoltage() * 100.0f; }',
    'float stbV2ReadTemperatureCelsius() { return stbV2ReadTemperatureKelvin() - 273.15f; }',
    'bool stbV2IsHot() { return stbV2ReadTemperatureCelsius() >= 30.0f; }',
    'bool stbV2IsCold() { return stbV2ReadTemperatureCelsius() <= 20.0f; }'
  ].join('\n');
}

function ensureStbV2TemperatureBase() {
  Blockly.Arduino.definitions_['stb_v2_temperature_base'] = [
    'const uint8_t STB_V2_LM335_PIN = A14;',
    'int stbV2ReadTemperatureRaw() { return analogRead(STB_V2_LM335_PIN); }',
    'float stbV2ReadTemperatureVoltage() { return (static_cast<float>(stbV2ReadTemperatureRaw()) * 5.0f) / 1023.0f; }'
  ].join('\n');
}

function ensureStbV2TemperatureKelvinHelper() {
  ensureStbV2TemperatureBase();
  Blockly.Arduino.definitions_['stb_v2_temperature_kelvin'] = 'float stbV2ReadTemperatureKelvin() { return stbV2ReadTemperatureVoltage() * 100.0f; }';
}

function ensureStbV2TemperatureCelsiusHelper() {
  ensureStbV2TemperatureKelvinHelper();
  Blockly.Arduino.definitions_['stb_v2_temperature_celsius'] = 'float stbV2ReadTemperatureCelsius() { return stbV2ReadTemperatureKelvin() - 273.15f; }';
}

function ensureStbV2TemperatureStateHelpers() {
  ensureStbV2TemperatureCelsiusHelper();
  Blockly.Arduino.definitions_['stb_v2_temperature_state'] = [
    'bool stbV2IsHot() { return stbV2ReadTemperatureCelsius() >= 30.0f; }',
    'bool stbV2IsCold() { return stbV2ReadTemperatureCelsius() <= 20.0f; }'
  ].join('\n');
}

function ensureStbV2MicrophoneRuntime() {
  ensureStbV2LocalUtilsRuntime();
  Blockly.Arduino.definitions_['stb_v2_microphone_runtime'] = [
    'struct STBV2MicrophoneState { uint8_t pin; bool calibrated; uint16_t baselineRaw; };',
    'STBV2MicrophoneState stbV2Microphone = {A13, false, 0};',
    'int stbV2ReadMicrophoneRaw() { return analogRead(stbV2Microphone.pin); }',
    'void stbV2CalibrateMicrophone() { const uint16_t samples = 200; uint32_t total = 0UL; for (uint16_t i = 0; i < samples; ++i) { total += static_cast<uint32_t>(stbV2ReadMicrophoneRaw()); delay(2); } stbV2Microphone.baselineRaw = static_cast<uint16_t>(total / samples); stbV2Microphone.calibrated = true; }',
    'bool stbV2MicrophoneCalibrated() { return stbV2Microphone.calibrated; }',
    'float stbV2ReadSoundLevelPercent() { int raw = stbV2ReadMicrophoneRaw(); int baseline = stbV2Microphone.calibrated ? stbV2Microphone.baselineRaw : 512; int deviation = abs(raw - baseline); float percent = (static_cast<float>(deviation) * 100.0f) / 512.0f; if (percent < 0.0f) { percent = 0.0f; } if (percent > 100.0f) { percent = 100.0f; } return percent; }',
    'bool stbV2HasLoudSound() { return stbV2ReadSoundLevelPercent() >= 60.0f; }',
    'bool stbV2HasLowSound() { return stbV2ReadSoundLevelPercent() <= 15.0f; }'
  ].join('\n');
}

function ensureStbV2MicrophoneBase() {
  Blockly.Arduino.definitions_['stb_v2_microphone_base'] = [
    'struct STBV2MicrophoneState { uint8_t pin; bool calibrated; uint16_t baselineRaw; };',
    'STBV2MicrophoneState stbV2Microphone = {A13, false, 0};',
    'int stbV2ReadMicrophoneRaw() { return analogRead(stbV2Microphone.pin); }'
  ].join('\n');
}

function ensureStbV2MicrophoneCalibrateHelper() {
  ensureStbV2MicrophoneBase();
  Blockly.Arduino.definitions_['stb_v2_microphone_calibrate'] = [
    'void stbV2CalibrateMicrophone() { const uint16_t samples = 200; uint32_t total = 0UL; for (uint16_t i = 0; i < samples; ++i) { total += static_cast<uint32_t>(stbV2ReadMicrophoneRaw()); delay(2); } stbV2Microphone.baselineRaw = static_cast<uint16_t>(total / samples); stbV2Microphone.calibrated = true; }',
    'bool stbV2MicrophoneCalibrated() { return stbV2Microphone.calibrated; }'
  ].join('\n');
}

function ensureStbV2MicrophoneSoundLevelHelper() {
  ensureStbV2MicrophoneBase();
  Blockly.Arduino.definitions_['stb_v2_microphone_sound_level'] = 'float stbV2ReadSoundLevelPercent() { int raw = stbV2ReadMicrophoneRaw(); int baseline = stbV2Microphone.calibrated ? stbV2Microphone.baselineRaw : 512; int deviation = abs(raw - baseline); float percent = (static_cast<float>(deviation) * 100.0f) / 512.0f; if (percent < 0.0f) { percent = 0.0f; } if (percent > 100.0f) { percent = 100.0f; } return percent; }';
}

function ensureStbV2MicrophoneStateHelpers() {
  ensureStbV2MicrophoneSoundLevelHelper();
  Blockly.Arduino.definitions_['stb_v2_microphone_state'] = [
    'bool stbV2HasLoudSound() { return stbV2ReadSoundLevelPercent() >= 60.0f; }',
    'bool stbV2HasLowSound() { return stbV2ReadSoundLevelPercent() <= 15.0f; }'
  ].join('\n');
}

function ensureStbV2BluetoothRuntime() {
  Blockly.Arduino.definitions_['stb_v2_bluetooth_runtime'] = [
    'struct STBV2BluetoothState { bool started; unsigned long baudRate; };',
    'STBV2BluetoothState stbV2Bluetooth = {false, 0UL};',
    'HardwareSerial& stbV2BluetoothPort() { return Serial2; }',
    'void stbV2BluetoothBegin(unsigned long baudRate) { if (baudRate == 0UL) { baudRate = 9600UL; } stbV2BluetoothPort().begin(baudRate); stbV2Bluetooth.started = true; stbV2Bluetooth.baudRate = baudRate; }',
    'void stbV2BluetoothEnd() { if (stbV2Bluetooth.started) { stbV2BluetoothPort().end(); } stbV2Bluetooth.started = false; stbV2Bluetooth.baudRate = 0UL; }',
    'bool stbV2BluetoothStarted() { return stbV2Bluetooth.started; }',
    'int stbV2BluetoothAvailable() { return stbV2Bluetooth.started ? stbV2BluetoothPort().available() : 0; }',
    'bool stbV2BluetoothHasData() { return stbV2BluetoothAvailable() > 0; }',
    'void stbV2BluetoothPrint(const String& text) { if (!stbV2Bluetooth.started) { stbV2BluetoothBegin(9600UL); } stbV2BluetoothPort().print(text); }',
    'void stbV2BluetoothPrintLine(const String& text) { if (!stbV2Bluetooth.started) { stbV2BluetoothBegin(9600UL); } stbV2BluetoothPort().println(text); }',
    'void stbV2BluetoothWriteByte(uint8_t value) { if (!stbV2Bluetooth.started) { stbV2BluetoothBegin(9600UL); } stbV2BluetoothPort().write(value); }',
    'int stbV2BluetoothReadByte() { if (!stbV2Bluetooth.started || !stbV2BluetoothHasData()) { return -1; } return stbV2BluetoothPort().read(); }',
    'String stbV2BluetoothReadString() { if (!stbV2Bluetooth.started || !stbV2BluetoothHasData()) { return String(""); } return stbV2BluetoothPort().readString(); }',
    'String stbV2BluetoothReadLine() { if (!stbV2Bluetooth.started || !stbV2BluetoothHasData()) { return String(""); } return stbV2BluetoothPort().readStringUntil(\'\\n\'); }',
    'void stbV2BluetoothClearBuffer() { while (stbV2BluetoothHasData()) { stbV2BluetoothPort().read(); } }'
  ].join('\n');
}

function ensureStbV2BluetoothBase() {
  Blockly.Arduino.definitions_['stb_v2_bluetooth_base'] = [
    'struct STBV2BluetoothState { bool started; unsigned long baudRate; };',
    'STBV2BluetoothState stbV2Bluetooth = {false, 0UL};',
    'HardwareSerial& stbV2BluetoothPort() { return Serial2; }',
    'void stbV2BluetoothBegin(unsigned long baudRate) { if (baudRate == 0UL) { baudRate = 9600UL; } stbV2BluetoothPort().begin(baudRate); stbV2Bluetooth.started = true; stbV2Bluetooth.baudRate = baudRate; }',
    'void stbV2BluetoothEnd() { if (stbV2Bluetooth.started) { stbV2BluetoothPort().end(); } stbV2Bluetooth.started = false; stbV2Bluetooth.baudRate = 0UL; }',
    'bool stbV2BluetoothStarted() { return stbV2Bluetooth.started; }',
    'int stbV2BluetoothAvailable() { return stbV2Bluetooth.started ? stbV2BluetoothPort().available() : 0; }',
    'bool stbV2BluetoothHasData() { return stbV2BluetoothAvailable() > 0; }'
  ].join('\n');
}

function ensureStbV2BluetoothPrintHelpers() {
  ensureStbV2BluetoothBase();
  Blockly.Arduino.definitions_['stb_v2_bluetooth_print'] = [
    'void stbV2BluetoothPrint(const String& text) { if (!stbV2Bluetooth.started) { stbV2BluetoothBegin(9600UL); } stbV2BluetoothPort().print(text); }',
    'void stbV2BluetoothPrintLine(const String& text) { if (!stbV2Bluetooth.started) { stbV2BluetoothBegin(9600UL); } stbV2BluetoothPort().println(text); }',
    'void stbV2BluetoothWriteByte(uint8_t value) { if (!stbV2Bluetooth.started) { stbV2BluetoothBegin(9600UL); } stbV2BluetoothPort().write(value); }'
  ].join('\n');
}

function ensureStbV2BluetoothReadHelpers() {
  ensureStbV2BluetoothBase();
  Blockly.Arduino.definitions_['stb_v2_bluetooth_read'] = [
    'int stbV2BluetoothReadByte() { if (!stbV2Bluetooth.started || !stbV2BluetoothHasData()) { return -1; } return stbV2BluetoothPort().read(); }',
    'String stbV2BluetoothReadString() { if (!stbV2Bluetooth.started || !stbV2BluetoothHasData()) { return String(""); } return stbV2BluetoothPort().readString(); }',
    'String stbV2BluetoothReadLine() { if (!stbV2Bluetooth.started || !stbV2BluetoothHasData()) { return String(""); } return stbV2BluetoothPort().readStringUntil(\'\\n\'); }',
    'void stbV2BluetoothClearBuffer() { while (stbV2BluetoothHasData()) { stbV2BluetoothPort().read(); } }'
  ].join('\n');
}

function ensureStbV2GyroRuntime() {
  Blockly.Arduino.includes_.stb_v2_gyro = [
    '#include <Wire.h>',
    '#include <Adafruit_MPU6050.h>',
    '#include <Adafruit_Sensor.h>'
  ].join('\n');

  Blockly.Arduino.definitions_['stb_v2_gyro_runtime'] = [
    'struct STBV2GyroState {',
    '  bool ready;',
    '  bool calibrated;',
    '  bool postureCalibrated;',
    '  uint8_t yawAxis;',
    '  int8_t yawSign;',
    '  float accel[3];',
    '  float gyro[3];',
    '  float gyroBias[3];',
    '  float baselineAccel[3];',
    '  float angleDeg;',
    '  unsigned long lastUpdateMs;',
    '};',
    '',
    'const uint8_t STB_V2_GYRO_AXIS_X = 0;',
    'const uint8_t STB_V2_GYRO_AXIS_Y = 1;',
    'const uint8_t STB_V2_GYRO_AXIS_Z = 2;',
    'const float STB_V2_GYRO_ENCODER_MIN_RATIO = 0.70f;',
    'const float STB_V2_GYRO_ENCODER_MAX_RATIO = 1.30f;',
    'const float STB_V2_GYRO_SHAKE_ACCEL_DELTA = 3.5f;',
    'const float STB_V2_GYRO_SHAKE_RATE_DEG = 120.0f;',
    'const float STB_V2_GYRO_TILT_THRESHOLD_DEG = 18.0f;',
    'const unsigned long STB_V2_GYRO_TURN_TIMEOUT_MS = 8000UL;',
    '',
    'Adafruit_MPU6050 stbV2Mpu;',
    'sensors_event_t stbV2MpuAccelEvent, stbV2MpuGyroEvent, stbV2MpuTempEvent;',
    'STBV2GyroState stbV2Gyro = {false, false, false, STB_V2_GYRO_AXIS_Z, 1, {0.0f, 0.0f, 0.0f}, {0.0f, 0.0f, 0.0f}, {0.0f, 0.0f, 0.0f}, {0.0f, 0.0f, 0.0f}, 0.0f, 0UL};',
    '',
    'uint8_t stbV2GyroAxisFromText(const String& axis) {',
    '  if (axis == "X") {',
    '    return STB_V2_GYRO_AXIS_X;',
    '  }',
    '  if (axis == "Y") {',
    '    return STB_V2_GYRO_AXIS_Y;',
    '  }',
    '  return STB_V2_GYRO_AXIS_Z;',
    '}',
    '',
    'float stbV2GyroArrayValue(const float values[3], uint8_t axis) {',
    '  if (axis > 2) {',
    '    return 0.0f;',
    '  }',
    '  return values[axis];',
    '}',
    '',
    'float stbV2GyroVectorMagnitude(const float values[3]) {',
    '  return sqrtf((values[0] * values[0]) + (values[1] * values[1]) + (values[2] * values[2]));',
    '}',
    '',
    'float stbV2GyroVectorDot(const float a[3], const float b[3]) {',
    '  return (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);',
    '}',
    '',
    'float stbV2GetYawRateDeg() {',
    '  float corrected[3] = {',
    '    stbV2Gyro.gyro[0] - stbV2Gyro.gyroBias[0],',
    '    stbV2Gyro.gyro[1] - stbV2Gyro.gyroBias[1],',
    '    stbV2Gyro.gyro[2] - stbV2Gyro.gyroBias[2]',
    '  };',
    '  if (stbV2Gyro.postureCalibrated) {',
    '    float gravity[3] = {stbV2Gyro.accel[0], stbV2Gyro.accel[1], stbV2Gyro.accel[2]};',
    '    float gravityMag = stbV2GyroVectorMagnitude(gravity);',
    '    if (gravityMag < 6.0f || gravityMag > 13.5f) {',
    '      gravity[0] = stbV2Gyro.baselineAccel[0];',
    '      gravity[1] = stbV2Gyro.baselineAccel[1];',
    '      gravity[2] = stbV2Gyro.baselineAccel[2];',
    '      gravityMag = stbV2GyroVectorMagnitude(gravity);',
    '    }',
    '    if (gravityMag > 0.001f) {',
    '      return (stbV2GyroVectorDot(corrected, gravity) / gravityMag) * 57.2957795f * static_cast<float>(stbV2Gyro.yawSign);',
    '    }',
    '  }',
    '  float axisRateRad = stbV2GyroArrayValue(corrected, stbV2Gyro.yawAxis);',
    '  return axisRateRad * 57.2957795f * static_cast<float>(stbV2Gyro.yawSign);',
    '}',
    '',
    'bool stbV2InitGyroHardware() {',
    '  if (stbV2Gyro.ready) {',
    '    return true;',
    '  }',
    '  Wire.begin();',
    '  if (!stbV2Mpu.begin()) {',
    '    stbV2Gyro.ready = false;',
    '    return false;',
    '  }',
    '  stbV2Mpu.setAccelerometerRange(MPU6050_RANGE_4_G);',
    '  stbV2Mpu.setGyroRange(MPU6050_RANGE_500_DEG);',
    '  stbV2Mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);',
    '  stbV2Gyro.ready = true;',
    '  stbV2Gyro.lastUpdateMs = millis();',
    '  return true;',
    '}',
    '',
    'void stbV2ConfigureGyro(const String& axis, bool inverted) {',
    '  stbV2InitGyroHardware();',
    '  stbV2Gyro.yawAxis = stbV2GyroAxisFromText(axis);',
    '  stbV2Gyro.yawSign = inverted ? -1 : 1;',
    '}',
    '',
    'void stbV2ResetGyroAngle() {',
    '  stbV2Gyro.angleDeg = 0.0f;',
    '  stbV2Gyro.lastUpdateMs = millis();',
    '}',
    '',
    'void stbV2UpdateGyro() {',
    '  if (!stbV2InitGyroHardware()) {',
    '    return;',
    '  }',
    '  stbV2Mpu.getEvent(&stbV2MpuAccelEvent, &stbV2MpuGyroEvent, &stbV2MpuTempEvent);',
    '  stbV2Gyro.accel[0] = stbV2MpuAccelEvent.acceleration.x;',
    '  stbV2Gyro.accel[1] = stbV2MpuAccelEvent.acceleration.y;',
    '  stbV2Gyro.accel[2] = stbV2MpuAccelEvent.acceleration.z;',
    '  stbV2Gyro.gyro[0] = stbV2MpuGyroEvent.gyro.x;',
    '  stbV2Gyro.gyro[1] = stbV2MpuGyroEvent.gyro.y;',
    '  stbV2Gyro.gyro[2] = stbV2MpuGyroEvent.gyro.z;',
    '  unsigned long now = millis();',
    '  if (stbV2Gyro.lastUpdateMs == 0UL) {',
    '    stbV2Gyro.lastUpdateMs = now;',
    '    return;',
    '  }',
    '  float dt = static_cast<float>(now - stbV2Gyro.lastUpdateMs) / 1000.0f;',
    '  stbV2Gyro.lastUpdateMs = now;',
    '  if (dt <= 0.0f || dt > 0.25f) {',
    '    return;',
    '  }',
    '  float yawRateDeg = stbV2GetYawRateDeg();',
    '  stbV2Gyro.angleDeg += yawRateDeg * dt;',
    '}',
    '',
    'void stbV2CalibrateGyro() {',
    '  if (!stbV2InitGyroHardware()) {',
    '    return;',
    '  }',
    '  float sums[3] = {0.0f, 0.0f, 0.0f};',
    '  const uint16_t samples = 200;',
    '  for (uint16_t i = 0; i < samples; ++i) {',
    '    stbV2Mpu.getEvent(&stbV2MpuAccelEvent, &stbV2MpuGyroEvent, &stbV2MpuTempEvent);',
    '    sums[0] += stbV2MpuGyroEvent.gyro.x;',
    '    sums[1] += stbV2MpuGyroEvent.gyro.y;',
    '    sums[2] += stbV2MpuGyroEvent.gyro.z;',
    '    delay(2);',
    '  }',
    '  for (uint8_t i = 0; i < 3; ++i) {',
    '    stbV2Gyro.gyroBias[i] = sums[i] / static_cast<float>(samples);',
    '  }',
    '  stbV2Gyro.calibrated = true;',
    '  stbV2ResetGyroAngle();',
    '  stbV2UpdateGyro();',
    '  for (uint8_t i = 0; i < 3; ++i) {',
    '    stbV2Gyro.baselineAccel[i] = stbV2Gyro.accel[i];',
    '  }',
    '  stbV2Gyro.postureCalibrated = true;',
    '}',
    '',
    'void stbV2CalibrateGyroPosture() {',
    '  stbV2UpdateGyro();',
    '  for (uint8_t i = 0; i < 3; ++i) {',
    '    stbV2Gyro.baselineAccel[i] = stbV2Gyro.accel[i];',
    '  }',
    '  stbV2Gyro.postureCalibrated = true;',
    '}',
    '',
    'bool stbV2GyroReady() {',
    '  return stbV2Gyro.ready;',
    '}',
    '',
    'float stbV2GetGyroAcceleration(const String& axis) {',
    '  stbV2UpdateGyro();',
    '  return stbV2GyroArrayValue(stbV2Gyro.accel, stbV2GyroAxisFromText(axis));',
    '}',
    '',
    'float stbV2GetGyroAngularVelocity(const String& axis) {',
    '  stbV2UpdateGyro();',
    '  uint8_t axisIndex = stbV2GyroAxisFromText(axis);',
    '  float axisRateRad = stbV2GyroArrayValue(stbV2Gyro.gyro, axisIndex) - stbV2GyroArrayValue(stbV2Gyro.gyroBias, axisIndex);',
    '  return axisRateRad * 57.2957795f;',
    '}',
    '',
    'float stbV2GetGyroAngle() {',
    '  stbV2UpdateGyro();',
    '  return stbV2Gyro.angleDeg;',
    '}',
    '',
    'float stbV2GetTiltAngleDeg() {',
    '  stbV2UpdateGyro();',
    '  if (!stbV2Gyro.postureCalibrated) {',
    '    return 0.0f;',
    '  }',
    '  float baselineMag = stbV2GyroVectorMagnitude(stbV2Gyro.baselineAccel);',
    '  float currentMag = stbV2GyroVectorMagnitude(stbV2Gyro.accel);',
    '  if (baselineMag < 0.001f || currentMag < 0.001f) {',
    '    return 0.0f;',
    '  }',
    '  float cosine = stbV2GyroVectorDot(stbV2Gyro.baselineAccel, stbV2Gyro.accel) / (baselineMag * currentMag);',
    '  if (cosine > 1.0f) {',
    '    cosine = 1.0f;',
    '  }',
    '  if (cosine < -1.0f) {',
    '    cosine = -1.0f;',
    '  }',
    '  return acosf(cosine) * 57.2957795f;',
    '}',
    '',
    'bool stbV2IsShaken() {',
    '  stbV2UpdateGyro();',
    '  if (!stbV2Gyro.postureCalibrated) {',
    '    return false;',
    '  }',
    '  float delta[3] = {',
    '    stbV2Gyro.accel[0] - stbV2Gyro.baselineAccel[0],',
    '    stbV2Gyro.accel[1] - stbV2Gyro.baselineAccel[1],',
    '    stbV2Gyro.accel[2] - stbV2Gyro.baselineAccel[2]',
    '  };',
    '  float accelDelta = stbV2GyroVectorMagnitude(delta);',
    '  float maxRate = fabsf(stbV2GetGyroAngularVelocity(String("X")));',
    '  maxRate = max(maxRate, fabsf(stbV2GetGyroAngularVelocity(String("Y"))));',
    '  maxRate = max(maxRate, fabsf(stbV2GetGyroAngularVelocity(String("Z"))));',
    '  return accelDelta >= STB_V2_GYRO_SHAKE_ACCEL_DELTA || maxRate >= STB_V2_GYRO_SHAKE_RATE_DEG;',
    '}',
    '',
    'bool stbV2CompareFloat(float leftValue, const String& comparison, float rightValue) {',
    '  if (comparison == "GT") {',
    '    return leftValue > rightValue;',
    '  }',
    '  if (comparison == "LT") {',
    '    return leftValue < rightValue;',
    '  }',
    '  if (comparison == "GTE") {',
    '    return leftValue >= rightValue;',
    '  }',
    '  if (comparison == "LTE") {',
    '    return leftValue <= rightValue;',
    '  }',
    '  if (comparison == "EQ") {',
    '    return fabsf(leftValue - rightValue) <= 0.01f;',
    '  }',
    '  if (comparison == "NEQ") {',
    '    return fabsf(leftValue - rightValue) > 0.01f;',
    '  }',
    '  return false;',
    '}'
  ].join('\n');

  Blockly.Arduino.setups_['stb_v2_gyro_setup'] = [
    'stbV2InitGyroHardware();',
    'stbV2ConfigureGyro(String("Z"), true);'
  ].join('\n');
}

function ensureStbV2GyroBase() {
  Blockly.Arduino.includes_.stb_v2_gyro = [
    '#include <Wire.h>',
    '#include <Adafruit_MPU6050.h>',
    '#include <Adafruit_Sensor.h>'
  ].join('\n');

  Blockly.Arduino.definitions_['stb_v2_gyro_base'] = [
    'struct STBV2GyroState {',
    '  bool ready;',
    '  bool calibrated;',
    '  bool postureCalibrated;',
    '  uint8_t yawAxis;',
    '  int8_t yawSign;',
    '  float accel[3];',
    '  float gyro[3];',
    '  float gyroBias[3];',
    '  float baselineAccel[3];',
    '  float angleDeg;',
    '  unsigned long lastUpdateMs;',
    '};',
    '',
    'const uint8_t STB_V2_GYRO_AXIS_X = 0;',
    'const uint8_t STB_V2_GYRO_AXIS_Y = 1;',
    'const uint8_t STB_V2_GYRO_AXIS_Z = 2;',
    'const float STB_V2_GYRO_SHAKE_ACCEL_DELTA = 3.5f;',
    'const float STB_V2_GYRO_SHAKE_RATE_DEG = 120.0f;',
    'const float STB_V2_GYRO_TILT_THRESHOLD_DEG = 18.0f;',
    'const unsigned long STB_V2_GYRO_TURN_TIMEOUT_MS = 8000UL;',
    '',
    'Adafruit_MPU6050 stbV2Mpu;',
    'sensors_event_t stbV2MpuAccelEvent, stbV2MpuGyroEvent, stbV2MpuTempEvent;',
    'STBV2GyroState stbV2Gyro = {false, false, false, STB_V2_GYRO_AXIS_Z, 1, {0.0f, 0.0f, 0.0f}, {0.0f, 0.0f, 0.0f}, {0.0f, 0.0f, 0.0f}, {0.0f, 0.0f, 0.0f}, 0.0f, 0UL};',
    '',
    'uint8_t stbV2GyroAxisFromText(const String& axis) { if (axis == "X") { return STB_V2_GYRO_AXIS_X; } if (axis == "Y") { return STB_V2_GYRO_AXIS_Y; } return STB_V2_GYRO_AXIS_Z; }',
    'float stbV2GyroArrayValue(const float values[3], uint8_t axis) { if (axis > 2) { return 0.0f; } return values[axis]; }',
    'float stbV2GyroVectorMagnitude(const float values[3]) { return sqrtf((values[0] * values[0]) + (values[1] * values[1]) + (values[2] * values[2])); }',
    'float stbV2GyroVectorDot(const float a[3], const float b[3]) { return (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]); }',
    'float stbV2GetYawRateDeg() { float corrected[3] = { stbV2Gyro.gyro[0] - stbV2Gyro.gyroBias[0], stbV2Gyro.gyro[1] - stbV2Gyro.gyroBias[1], stbV2Gyro.gyro[2] - stbV2Gyro.gyroBias[2] }; float axisRateRad = stbV2GyroArrayValue(corrected, stbV2Gyro.yawAxis); return axisRateRad * 57.2957795f * static_cast<float>(stbV2Gyro.yawSign); }',
    'bool stbV2InitGyroHardware() { if (stbV2Gyro.ready) { return true; } Wire.begin(); Wire.setWireTimeout(25000UL, true); Wire.clearWireTimeoutFlag(); if (!stbV2Mpu.begin()) { stbV2Gyro.ready = false; return false; } stbV2Mpu.setAccelerometerRange(MPU6050_RANGE_4_G); stbV2Mpu.setGyroRange(MPU6050_RANGE_500_DEG); stbV2Mpu.setFilterBandwidth(MPU6050_BAND_21_HZ); stbV2Gyro.ready = true; stbV2Gyro.lastUpdateMs = millis(); return true; }',
    'void stbV2ConfigureGyro(const String& axis, bool inverted) { stbV2InitGyroHardware(); stbV2Gyro.yawAxis = stbV2GyroAxisFromText(axis); stbV2Gyro.yawSign = inverted ? -1 : 1; }',
    'void stbV2ResetGyroAngle() { stbV2Gyro.angleDeg = 0.0f; stbV2Gyro.lastUpdateMs = millis(); }',
    'void stbV2UpdateGyro() { if (!stbV2InitGyroHardware()) { return; } stbV2Mpu.getEvent(&stbV2MpuAccelEvent, &stbV2MpuGyroEvent, &stbV2MpuTempEvent); stbV2Gyro.accel[0] = stbV2MpuAccelEvent.acceleration.x; stbV2Gyro.accel[1] = stbV2MpuAccelEvent.acceleration.y; stbV2Gyro.accel[2] = stbV2MpuAccelEvent.acceleration.z; stbV2Gyro.gyro[0] = stbV2MpuGyroEvent.gyro.x; stbV2Gyro.gyro[1] = stbV2MpuGyroEvent.gyro.y; stbV2Gyro.gyro[2] = stbV2MpuGyroEvent.gyro.z; unsigned long now = millis(); if (stbV2Gyro.lastUpdateMs == 0UL) { stbV2Gyro.lastUpdateMs = now; return; } float dt = static_cast<float>(now - stbV2Gyro.lastUpdateMs) / 1000.0f; stbV2Gyro.lastUpdateMs = now; if (dt <= 0.0f || dt > 0.25f) { return; } float yawRateDeg = stbV2GetYawRateDeg(); stbV2Gyro.angleDeg += yawRateDeg * dt; }',
    'bool stbV2GyroReady() { return stbV2Gyro.ready; }',
    'bool stbV2CompareFloat(float leftValue, const String& comparison, float rightValue) { if (comparison == "GT") { return leftValue > rightValue; } if (comparison == "LT") { return leftValue < rightValue; } if (comparison == "GTE") { return leftValue >= rightValue; } if (comparison == "LTE") { return leftValue <= rightValue; } if (comparison == "EQ") { return fabsf(leftValue - rightValue) <= 0.01f; } if (comparison == "NEQ") { return fabsf(leftValue - rightValue) > 0.01f; } return false; }'
  ].join('\n');
}

function ensureStbV2GyroCalibrationHelpers() {
  ensureStbV2GyroBase();
  Blockly.Arduino.definitions_['stb_v2_gyro_calibration'] = [
    'void stbV2CalibrateGyro() { if (!stbV2InitGyroHardware()) { return; } float sums[3] = {0.0f, 0.0f, 0.0f}; const uint16_t samples = 200; for (uint16_t i = 0; i < samples; ++i) { stbV2Mpu.getEvent(&stbV2MpuAccelEvent, &stbV2MpuGyroEvent, &stbV2MpuTempEvent); sums[0] += stbV2MpuGyroEvent.gyro.x; sums[1] += stbV2MpuGyroEvent.gyro.y; sums[2] += stbV2MpuGyroEvent.gyro.z; delay(2); } for (uint8_t i = 0; i < 3; ++i) { stbV2Gyro.gyroBias[i] = sums[i] / static_cast<float>(samples); } stbV2Gyro.calibrated = true; stbV2ResetGyroAngle(); stbV2UpdateGyro(); for (uint8_t i = 0; i < 3; ++i) { stbV2Gyro.baselineAccel[i] = stbV2Gyro.accel[i]; } stbV2Gyro.postureCalibrated = true; }',
    'void stbV2CalibrateGyroPosture() { stbV2UpdateGyro(); for (uint8_t i = 0; i < 3; ++i) { stbV2Gyro.baselineAccel[i] = stbV2Gyro.accel[i]; } stbV2Gyro.postureCalibrated = true; }'
  ].join('\n');
}

function ensureStbV2GyroReadHelpers() {
  ensureStbV2GyroBase();
  Blockly.Arduino.definitions_['stb_v2_gyro_read'] = [
    'float stbV2GetGyroAcceleration(const String& axis) { stbV2UpdateGyro(); return stbV2GyroArrayValue(stbV2Gyro.accel, stbV2GyroAxisFromText(axis)); }',
    'float stbV2GetGyroAngularVelocity(const String& axis) { stbV2UpdateGyro(); uint8_t axisIndex = stbV2GyroAxisFromText(axis); float axisRateRad = stbV2GyroArrayValue(stbV2Gyro.gyro, axisIndex) - stbV2GyroArrayValue(stbV2Gyro.gyroBias, axisIndex); return axisRateRad * 57.2957795f; }',
    'float stbV2GetGyroAngle() { stbV2UpdateGyro(); return stbV2Gyro.angleDeg; }',
    'float stbV2GetTiltAngleDeg() { stbV2UpdateGyro(); if (!stbV2Gyro.postureCalibrated) { return 0.0f; } float baselineMag = stbV2GyroVectorMagnitude(stbV2Gyro.baselineAccel); float currentMag = stbV2GyroVectorMagnitude(stbV2Gyro.accel); if (baselineMag < 0.001f || currentMag < 0.001f) { return 0.0f; } float cosine = stbV2GyroVectorDot(stbV2Gyro.baselineAccel, stbV2Gyro.accel) / (baselineMag * currentMag); if (cosine > 1.0f) { cosine = 1.0f; } if (cosine < -1.0f) { cosine = -1.0f; } return acosf(cosine) * 57.2957795f; }'
  ].join('\n');
}

function ensureStbV2GyroPredicateHelpers() {
  ensureStbV2GyroReadHelpers();
  Blockly.Arduino.definitions_['stb_v2_gyro_predicates'] = [
    'bool stbV2IsShaken() { stbV2UpdateGyro(); if (!stbV2Gyro.postureCalibrated) { return false; } float delta[3] = { stbV2Gyro.accel[0] - stbV2Gyro.baselineAccel[0], stbV2Gyro.accel[1] - stbV2Gyro.baselineAccel[1], stbV2Gyro.accel[2] - stbV2Gyro.baselineAccel[2] }; float accelDelta = stbV2GyroVectorMagnitude(delta); float maxRate = fabsf(stbV2GetGyroAngularVelocity(String("X"))); maxRate = max(maxRate, fabsf(stbV2GetGyroAngularVelocity(String("Y")))); maxRate = max(maxRate, fabsf(stbV2GetGyroAngularVelocity(String("Z")))); return accelDelta >= STB_V2_GYRO_SHAKE_ACCEL_DELTA || maxRate >= STB_V2_GYRO_SHAKE_RATE_DEG; }',
    'bool stbV2IsTilted(float degrees) { return stbV2GetTiltAngleDeg() >= degrees; }'
  ].join('\n');
}

function ensureStbV2GyroMotionRuntime() {
  ensureStbV2MegaRuntime();
  ensureStbV2GyroRuntime();

  Blockly.Arduino.definitions_['stb_v2_gyro_motion_runtime'] = [
    'bool stbV2AnyMotionMotorBusy() {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (stbV2MotorInMotionGroup(i) && (stbV2Motors[i].busy || stbV2Motors[i].motionActive)) {',
    '      return true;',
    '    }',
    '  }',
    '  return false;',
    '}',
    '',
    'void stbV2CaptureMotionDistances(int32_t baseline[STB_V2_MOTOR_COUNT]) {',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    baseline[i] = stbV2Motors[i].distanceCmX100;',
    '  }',
    '}',
    '',
    'float stbV2AverageMotionDistanceDeltaCm(const int32_t baseline[STB_V2_MOTOR_COUNT]) {',
    '  float total = 0.0f;',
    '  uint8_t count = 0;',
    '  for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) {',
    '    if (!stbV2MotorInMotionGroup(i)) {',
    '      continue;',
    '    }',
    '    total += fabsf(static_cast<float>(stbV2Motors[i].distanceCmX100 - baseline[i]) / 100.0f);',
    '    count++;',
    '  }',
    '  if (count == 0) {',
    '    return 0.0f;',
    '  }',
    '  return total / static_cast<float>(count);',
    '}',
    '',
    'void stbV2TurnByGyro(const String& side, float degrees, int speedPercent) {',
    '  stbV2TurnByAmount(side, degrees, String("DEGREES"), speedPercent);',
    '  stbV2WaitForSelectorIdle("MOTION", 120000UL);',
    '}'
  ].join('\n');
}

function ensureStbV2MatrixRuntime() {
  Blockly.Arduino.includes_.stb_v2_matrix = '#include <LedControl.h>';
  Blockly.Arduino.definitions_['stb_v2_matrix_runtime'] = [
    'struct STBV2MatrixState {',
    '  bool initialized;',
    '  bool enabled;',
    '  uint8_t intensity;',
    '  uint8_t rows[8];',
    '};',
    '',
    'const uint8_t STB_V2_MATRIX_DIN = 51;',
    'const uint8_t STB_V2_MATRIX_CLK = 52;',
    'const uint8_t STB_V2_MATRIX_CS = 53;',
    '',
    'LedControl stbV2MatrixDriver = LedControl(STB_V2_MATRIX_DIN, STB_V2_MATRIX_CLK, STB_V2_MATRIX_CS, 1);',
    'STBV2MatrixState stbV2Matrix = {false, true, 8, {0, 0, 0, 0, 0, 0, 0, 0}};',
    '',
    'void stbV2MatrixSync() { for (uint8_t row = 0; row < 8; ++row) { stbV2MatrixDriver.setRow(0, row, stbV2Matrix.rows[row]); } }',
    'void stbV2MatrixInit() { if (stbV2Matrix.initialized) return; stbV2MatrixDriver.shutdown(0, false); stbV2MatrixDriver.setIntensity(0, stbV2Matrix.intensity); stbV2MatrixDriver.clearDisplay(0); stbV2Matrix.initialized = true; stbV2Matrix.enabled = true; stbV2MatrixSync(); }',
    'void stbV2MatrixSetEnabled(bool enabled) { stbV2MatrixInit(); stbV2Matrix.enabled = enabled; stbV2MatrixDriver.shutdown(0, !enabled); }',
    'void stbV2MatrixSetIntensity(int value) { stbV2MatrixInit(); stbV2Matrix.intensity = constrain(value, 0, 15); stbV2MatrixDriver.setIntensity(0, stbV2Matrix.intensity); }',
    'void stbV2MatrixClear() { stbV2MatrixInit(); for (uint8_t i = 0; i < 8; ++i) { stbV2Matrix.rows[i] = 0; } stbV2MatrixDriver.clearDisplay(0); }',
    'void stbV2MatrixFill(bool on) { stbV2MatrixInit(); uint8_t value = on ? 0xFF : 0x00; for (uint8_t i = 0; i < 8; ++i) { stbV2Matrix.rows[i] = value; } stbV2MatrixSync(); }',
    'void stbV2MatrixSetPixel(int x, int y, bool on) { stbV2MatrixInit(); if (x < 0 || x > 7 || y < 0 || y > 7) return; uint8_t bit = static_cast<uint8_t>(7 - x); if (on) stbV2Matrix.rows[y] |= static_cast<uint8_t>(1u << bit); else stbV2Matrix.rows[y] &= static_cast<uint8_t>(~(1u << bit)); stbV2MatrixDriver.setRow(0, y, stbV2Matrix.rows[y]); }',
    'bool stbV2MatrixGetPixel(int x, int y) { stbV2MatrixInit(); if (x < 0 || x > 7 || y < 0 || y > 7) return false; uint8_t bit = static_cast<uint8_t>(7 - x); return (stbV2Matrix.rows[y] & static_cast<uint8_t>(1u << bit)) != 0; }',
    'void stbV2MatrixTogglePixel(int x, int y) { stbV2MatrixSetPixel(x, y, !stbV2MatrixGetPixel(x, y)); }',
    'void stbV2MatrixSetRowPattern(int row, uint8_t value) { stbV2MatrixInit(); if (row < 0 || row > 7) return; stbV2Matrix.rows[row] = value; stbV2MatrixDriver.setRow(0, row, value); }',
    'void stbV2MatrixSetColumnPattern(int col, uint8_t value) { stbV2MatrixInit(); if (col < 0 || col > 7) return; for (uint8_t row = 0; row < 8; ++row) { bool on = (value & static_cast<uint8_t>(1u << (7 - row))) != 0; stbV2MatrixSetPixel(col, row, on); } }',
    'void stbV2MatrixShowPattern(uint8_t r0, uint8_t r1, uint8_t r2, uint8_t r3, uint8_t r4, uint8_t r5, uint8_t r6, uint8_t r7) { stbV2MatrixSetRowPattern(0,r0); stbV2MatrixSetRowPattern(1,r1); stbV2MatrixSetRowPattern(2,r2); stbV2MatrixSetRowPattern(3,r3); stbV2MatrixSetRowPattern(4,r4); stbV2MatrixSetRowPattern(5,r5); stbV2MatrixSetRowPattern(6,r6); stbV2MatrixSetRowPattern(7,r7); }',
    'void stbV2MatrixShift(const String& dir) { stbV2MatrixInit(); if (dir == "LEFT") { for (uint8_t i = 0; i < 8; ++i) stbV2Matrix.rows[i] <<= 1; } else if (dir == "RIGHT") { for (uint8_t i = 0; i < 8; ++i) stbV2Matrix.rows[i] >>= 1; } else if (dir == "UP") { for (uint8_t i = 0; i < 7; ++i) stbV2Matrix.rows[i] = stbV2Matrix.rows[i + 1]; stbV2Matrix.rows[7] = 0; } else if (dir == "DOWN") { for (int i = 7; i > 0; --i) stbV2Matrix.rows[i] = stbV2Matrix.rows[i - 1]; stbV2Matrix.rows[0] = 0; } stbV2MatrixSync(); }',
    'void stbV2MatrixCharPattern(char ch, uint8_t pattern[8]) { for (uint8_t i = 0; i < 8; ++i) pattern[i] = 0; if (ch >= \'a\' && ch <= \'z\') ch = static_cast<char>(ch - 32); switch (ch) {',
    'case \'0\': { uint8_t p[8] = {0x3C,0x66,0x6E,0x76,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'1\': { uint8_t p[8] = {0x18,0x38,0x18,0x18,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'2\': { uint8_t p[8] = {0x3C,0x66,0x06,0x1C,0x30,0x66,0x7E,0x00}; memcpy(pattern,p,8); break; } case \'3\': { uint8_t p[8] = {0x3C,0x66,0x06,0x1C,0x06,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'4\': { uint8_t p[8] = {0x0C,0x1C,0x3C,0x6C,0x7E,0x0C,0x0C,0x00}; memcpy(pattern,p,8); break; } case \'5\': { uint8_t p[8] = {0x7E,0x60,0x7C,0x06,0x06,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'6\': { uint8_t p[8] = {0x1C,0x30,0x60,0x7C,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'7\': { uint8_t p[8] = {0x7E,0x66,0x06,0x0C,0x18,0x18,0x18,0x00}; memcpy(pattern,p,8); break; } case \'8\': { uint8_t p[8] = {0x3C,0x66,0x66,0x3C,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'9\': { uint8_t p[8] = {0x3C,0x66,0x66,0x3E,0x06,0x0C,0x38,0x00}; memcpy(pattern,p,8); break; }',
    'case \'A\': { uint8_t p[8] = {0x18,0x3C,0x66,0x66,0x7E,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'B\': { uint8_t p[8] = {0x7C,0x66,0x66,0x7C,0x66,0x66,0x7C,0x00}; memcpy(pattern,p,8); break; } case \'C\': { uint8_t p[8] = {0x3C,0x66,0x60,0x60,0x60,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'D\': { uint8_t p[8] = {0x78,0x6C,0x66,0x66,0x66,0x6C,0x78,0x00}; memcpy(pattern,p,8); break; } case \'E\': { uint8_t p[8] = {0x7E,0x60,0x60,0x7C,0x60,0x60,0x7E,0x00}; memcpy(pattern,p,8); break; } case \'F\': { uint8_t p[8] = {0x7E,0x60,0x60,0x7C,0x60,0x60,0x60,0x00}; memcpy(pattern,p,8); break; } case \'G\': { uint8_t p[8] = {0x3C,0x66,0x60,0x6E,0x66,0x66,0x3E,0x00}; memcpy(pattern,p,8); break; } case \'H\': { uint8_t p[8] = {0x66,0x66,0x66,0x7E,0x66,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'I\': { uint8_t p[8] = {0x3C,0x18,0x18,0x18,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'J\': { uint8_t p[8] = {0x1E,0x0C,0x0C,0x0C,0x0C,0x6C,0x38,0x00}; memcpy(pattern,p,8); break; } case \'K\': { uint8_t p[8] = {0x66,0x6C,0x78,0x70,0x78,0x6C,0x66,0x00}; memcpy(pattern,p,8); break; } case \'L\': { uint8_t p[8] = {0x60,0x60,0x60,0x60,0x60,0x60,0x7E,0x00}; memcpy(pattern,p,8); break; } case \'M\': { uint8_t p[8] = {0x63,0x77,0x7F,0x6B,0x63,0x63,0x63,0x00}; memcpy(pattern,p,8); break; } case \'N\': { uint8_t p[8] = {0x66,0x76,0x7E,0x7E,0x6E,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'O\': { uint8_t p[8] = {0x3C,0x66,0x66,0x66,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'P\': { uint8_t p[8] = {0x7C,0x66,0x66,0x7C,0x60,0x60,0x60,0x00}; memcpy(pattern,p,8); break; } case \'Q\': { uint8_t p[8] = {0x3C,0x66,0x66,0x66,0x6E,0x3C,0x0E,0x00}; memcpy(pattern,p,8); break; } case \'R\': { uint8_t p[8] = {0x7C,0x66,0x66,0x7C,0x78,0x6C,0x66,0x00}; memcpy(pattern,p,8); break; } case \'S\': { uint8_t p[8] = {0x3C,0x66,0x60,0x3C,0x06,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'T\': { uint8_t p[8] = {0x7E,0x5A,0x18,0x18,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'U\': { uint8_t p[8] = {0x66,0x66,0x66,0x66,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'V\': { uint8_t p[8] = {0x66,0x66,0x66,0x66,0x66,0x3C,0x18,0x00}; memcpy(pattern,p,8); break; } case \'W\': { uint8_t p[8] = {0x63,0x63,0x63,0x6B,0x7F,0x77,0x63,0x00}; memcpy(pattern,p,8); break; } case \'X\': { uint8_t p[8] = {0x66,0x66,0x3C,0x18,0x3C,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'Y\': { uint8_t p[8] = {0x66,0x66,0x66,0x3C,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'Z\': { uint8_t p[8] = {0x7E,0x06,0x0C,0x18,0x30,0x60,0x7E,0x00}; memcpy(pattern,p,8); break; }',
    'case \'-\': { uint8_t p[8] = {0x00,0x00,0x00,0x7E,0x00,0x00,0x00,0x00}; memcpy(pattern,p,8); break; } case \'!\': { uint8_t p[8] = {0x18,0x18,0x18,0x18,0x18,0x00,0x18,0x00}; memcpy(pattern,p,8); break; } case \'?\': { uint8_t p[8] = {0x3C,0x66,0x06,0x0C,0x18,0x00,0x18,0x00}; memcpy(pattern,p,8); break; } default: break; } }',
    'void stbV2MatrixShowChar(const String& text) { stbV2MatrixInit(); char ch = text.length() > 0 ? text.charAt(0) : \' \'; uint8_t pattern[8]; stbV2MatrixCharPattern(ch, pattern); for (uint8_t row = 0; row < 8; ++row) stbV2Matrix.rows[row] = pattern[row]; stbV2MatrixSync(); }',
    'void stbV2MatrixShowNumber(long value) { String text = String(value); if (text.length() > 0) { char ch = text.charAt(text.length() - 1); stbV2MatrixShowChar(String(ch)); } }',
    'void stbV2MatrixScrollColumnIn(uint8_t columnBits) { stbV2MatrixInit(); for (uint8_t row = 0; row < 8; ++row) { bool on = (columnBits & static_cast<uint8_t>(1u << (7 - row))) != 0; stbV2Matrix.rows[row] <<= 1; if (on) { stbV2Matrix.rows[row] |= 0x01; } } stbV2MatrixSync(); }',
    'void stbV2MatrixShowText(const String& text, unsigned long delayMs) { if (delayMs == 0UL) delayMs = 120UL; if (text.length() == 0) { stbV2MatrixClear(); return; } for (uint16_t chIndex = 0; chIndex < text.length(); ++chIndex) { uint8_t pattern[8]; stbV2MatrixCharPattern(text.charAt(chIndex), pattern); for (uint8_t col = 0; col < 8; ++col) { uint8_t columnBits = 0; for (uint8_t row = 0; row < 8; ++row) { if ((pattern[row] & static_cast<uint8_t>(1u << (7 - col))) != 0) { columnBits |= static_cast<uint8_t>(1u << (7 - row)); } } stbV2MatrixScrollColumnIn(columnBits); openBlockCooperativeDelay(delayMs); } stbV2MatrixScrollColumnIn(0); openBlockCooperativeDelay(delayMs); } for (uint8_t i = 0; i < 8; ++i) { stbV2MatrixScrollColumnIn(0); openBlockCooperativeDelay(delayMs); } }'
  ].join('\n');
  Blockly.Arduino.setups_['stb_v2_matrix_setup'] = 'stbV2MatrixInit();';
}

function ensureStbV2MatrixBase() {
  ensureOpenBlockCooperativeDelay();
  Blockly.Arduino.includes_.stb_v2_matrix = '#include <LedControl.h>';
  Blockly.Arduino.definitions_['stb_v2_matrix_base'] = [
    'struct STBV2MatrixState {',
    '  bool initialized;',
    '  bool enabled;',
    '  uint8_t intensity;',
    '  uint8_t rows[8];',
    '};',
    '',
    'const uint8_t STB_V2_MATRIX_DIN = 51;',
    'const uint8_t STB_V2_MATRIX_CLK = 52;',
    'const uint8_t STB_V2_MATRIX_CS = 53;',
    '',
    'LedControl stbV2MatrixDriver = LedControl(STB_V2_MATRIX_DIN, STB_V2_MATRIX_CLK, STB_V2_MATRIX_CS, 1);',
    'STBV2MatrixState stbV2Matrix = {false, true, 8, {0, 0, 0, 0, 0, 0, 0, 0}};',
    '',
    'void stbV2MatrixSync() { for (uint8_t row = 0; row < 8; ++row) { stbV2MatrixDriver.setRow(0, row, stbV2Matrix.rows[row]); } }',
    'void stbV2MatrixInit() { if (stbV2Matrix.initialized) return; stbV2MatrixDriver.shutdown(0, false); stbV2MatrixDriver.setIntensity(0, stbV2Matrix.intensity); stbV2MatrixDriver.clearDisplay(0); stbV2Matrix.initialized = true; stbV2Matrix.enabled = true; stbV2MatrixSync(); }'
  ].join('\n');
}

function ensureStbV2MatrixEnableHelper() {
  ensureStbV2MatrixBase();
  Blockly.Arduino.definitions_['stb_v2_matrix_enable'] = 'void stbV2MatrixSetEnabled(bool enabled) { stbV2MatrixInit(); stbV2Matrix.enabled = enabled; stbV2MatrixDriver.shutdown(0, !enabled); }';
}

function ensureStbV2MatrixIntensityHelper() {
  ensureStbV2MatrixBase();
  Blockly.Arduino.definitions_['stb_v2_matrix_intensity'] = 'void stbV2MatrixSetIntensity(int value) { stbV2MatrixInit(); stbV2Matrix.intensity = constrain(value, 0, 15); stbV2MatrixDriver.setIntensity(0, stbV2Matrix.intensity); }';
}

function ensureStbV2MatrixClearHelper() {
  ensureStbV2MatrixBase();
  Blockly.Arduino.definitions_['stb_v2_matrix_clear'] = 'void stbV2MatrixClear() { stbV2MatrixInit(); for (uint8_t i = 0; i < 8; ++i) { stbV2Matrix.rows[i] = 0; } stbV2MatrixDriver.clearDisplay(0); }';
}

function ensureStbV2MatrixFillHelper() {
  ensureStbV2MatrixBase();
  Blockly.Arduino.definitions_['stb_v2_matrix_fill'] = 'void stbV2MatrixFill(bool on) { stbV2MatrixInit(); uint8_t value = on ? 0xFF : 0x00; for (uint8_t i = 0; i < 8; ++i) { stbV2Matrix.rows[i] = value; } stbV2MatrixSync(); }';
}

function ensureStbV2MatrixPixelHelpers() {
  ensureStbV2MatrixBase();
  Blockly.Arduino.definitions_['stb_v2_matrix_pixels'] = [
    'void stbV2MatrixSetPixel(int x, int y, bool on) { stbV2MatrixInit(); if (x < 0 || x > 7 || y < 0 || y > 7) return; uint8_t bit = static_cast<uint8_t>(7 - x); if (on) stbV2Matrix.rows[y] |= static_cast<uint8_t>(1u << bit); else stbV2Matrix.rows[y] &= static_cast<uint8_t>(~(1u << bit)); stbV2MatrixDriver.setRow(0, y, stbV2Matrix.rows[y]); }',
    'bool stbV2MatrixGetPixel(int x, int y) { stbV2MatrixInit(); if (x < 0 || x > 7 || y < 0 || y > 7) return false; uint8_t bit = static_cast<uint8_t>(7 - x); return (stbV2Matrix.rows[y] & static_cast<uint8_t>(1u << bit)) != 0; }',
    'void stbV2MatrixTogglePixel(int x, int y) { stbV2MatrixSetPixel(x, y, !stbV2MatrixGetPixel(x, y)); }'
  ].join('\n');
}

function ensureStbV2MatrixPatternHelpers() {
  ensureStbV2MatrixPixelHelpers();
  Blockly.Arduino.definitions_['stb_v2_matrix_patterns'] = [
    'void stbV2MatrixSetRowPattern(int row, uint8_t value) { stbV2MatrixInit(); if (row < 0 || row > 7) return; stbV2Matrix.rows[row] = value; stbV2MatrixDriver.setRow(0, row, value); }',
    'void stbV2MatrixSetColumnPattern(int col, uint8_t value) { stbV2MatrixInit(); if (col < 0 || col > 7) return; for (uint8_t row = 0; row < 8; ++row) { bool on = (value & static_cast<uint8_t>(1u << (7 - row))) != 0; stbV2MatrixSetPixel(col, row, on); } }',
    'void stbV2MatrixShowPattern(uint8_t r0, uint8_t r1, uint8_t r2, uint8_t r3, uint8_t r4, uint8_t r5, uint8_t r6, uint8_t r7) { stbV2MatrixSetRowPattern(0,r0); stbV2MatrixSetRowPattern(1,r1); stbV2MatrixSetRowPattern(2,r2); stbV2MatrixSetRowPattern(3,r3); stbV2MatrixSetRowPattern(4,r4); stbV2MatrixSetRowPattern(5,r5); stbV2MatrixSetRowPattern(6,r6); stbV2MatrixSetRowPattern(7,r7); }'
  ].join('\n');
}

function ensureStbV2MatrixShiftHelper() {
  ensureStbV2MatrixBase();
  Blockly.Arduino.definitions_['stb_v2_matrix_shift'] = 'void stbV2MatrixShift(const String& dir) { stbV2MatrixInit(); if (dir == "LEFT") { for (uint8_t i = 0; i < 8; ++i) stbV2Matrix.rows[i] <<= 1; } else if (dir == "RIGHT") { for (uint8_t i = 0; i < 8; ++i) stbV2Matrix.rows[i] >>= 1; } else if (dir == "UP") { for (uint8_t i = 0; i < 7; ++i) stbV2Matrix.rows[i] = stbV2Matrix.rows[i + 1]; stbV2Matrix.rows[7] = 0; } else if (dir == "DOWN") { for (int i = 7; i > 0; --i) stbV2Matrix.rows[i] = stbV2Matrix.rows[i - 1]; stbV2Matrix.rows[0] = 0; } stbV2MatrixSync(); }';
}

function ensureStbV2MatrixTextHelpers() {
  ensureStbV2MatrixBase();
  ensureStbV2MatrixClearHelper();
  Blockly.Arduino.definitions_['stb_v2_matrix_text'] = [
    'void stbV2MatrixCharPattern(char ch, uint8_t pattern[8]) { for (uint8_t i = 0; i < 8; ++i) pattern[i] = 0; if (ch >= \'a\' && ch <= \'z\') ch = static_cast<char>(ch - 32); switch (ch) {',
    'case \'0\': { uint8_t p[8] = {0x3C,0x66,0x6E,0x76,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'1\': { uint8_t p[8] = {0x18,0x38,0x18,0x18,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'2\': { uint8_t p[8] = {0x3C,0x66,0x06,0x1C,0x30,0x66,0x7E,0x00}; memcpy(pattern,p,8); break; } case \'3\': { uint8_t p[8] = {0x3C,0x66,0x06,0x1C,0x06,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'4\': { uint8_t p[8] = {0x0C,0x1C,0x3C,0x6C,0x7E,0x0C,0x0C,0x00}; memcpy(pattern,p,8); break; } case \'5\': { uint8_t p[8] = {0x7E,0x60,0x7C,0x06,0x06,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'6\': { uint8_t p[8] = {0x1C,0x30,0x60,0x7C,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'7\': { uint8_t p[8] = {0x7E,0x66,0x06,0x0C,0x18,0x18,0x18,0x00}; memcpy(pattern,p,8); break; } case \'8\': { uint8_t p[8] = {0x3C,0x66,0x66,0x3C,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'9\': { uint8_t p[8] = {0x3C,0x66,0x66,0x3E,0x06,0x0C,0x38,0x00}; memcpy(pattern,p,8); break; }',
    'case \'A\': { uint8_t p[8] = {0x18,0x3C,0x66,0x66,0x7E,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'B\': { uint8_t p[8] = {0x7C,0x66,0x66,0x7C,0x66,0x66,0x7C,0x00}; memcpy(pattern,p,8); break; } case \'C\': { uint8_t p[8] = {0x3C,0x66,0x60,0x60,0x60,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'D\': { uint8_t p[8] = {0x78,0x6C,0x66,0x66,0x66,0x6C,0x78,0x00}; memcpy(pattern,p,8); break; } case \'E\': { uint8_t p[8] = {0x7E,0x60,0x60,0x7C,0x60,0x60,0x7E,0x00}; memcpy(pattern,p,8); break; } case \'F\': { uint8_t p[8] = {0x7E,0x60,0x60,0x7C,0x60,0x60,0x60,0x00}; memcpy(pattern,p,8); break; } case \'G\': { uint8_t p[8] = {0x3C,0x66,0x60,0x6E,0x66,0x66,0x3E,0x00}; memcpy(pattern,p,8); break; } case \'H\': { uint8_t p[8] = {0x66,0x66,0x66,0x7E,0x66,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'I\': { uint8_t p[8] = {0x3C,0x18,0x18,0x18,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'J\': { uint8_t p[8] = {0x1E,0x0C,0x0C,0x0C,0x0C,0x6C,0x38,0x00}; memcpy(pattern,p,8); break; } case \'K\': { uint8_t p[8] = {0x66,0x6C,0x78,0x70,0x78,0x6C,0x66,0x00}; memcpy(pattern,p,8); break; } case \'L\': { uint8_t p[8] = {0x60,0x60,0x60,0x60,0x60,0x60,0x7E,0x00}; memcpy(pattern,p,8); break; } case \'M\': { uint8_t p[8] = {0x63,0x77,0x7F,0x6B,0x63,0x63,0x63,0x00}; memcpy(pattern,p,8); break; } case \'N\': { uint8_t p[8] = {0x66,0x76,0x7E,0x7E,0x6E,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'O\': { uint8_t p[8] = {0x3C,0x66,0x66,0x66,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'P\': { uint8_t p[8] = {0x7C,0x66,0x66,0x7C,0x60,0x60,0x60,0x00}; memcpy(pattern,p,8); break; } case \'Q\': { uint8_t p[8] = {0x3C,0x66,0x66,0x66,0x6E,0x3C,0x0E,0x00}; memcpy(pattern,p,8); break; } case \'R\': { uint8_t p[8] = {0x7C,0x66,0x66,0x7C,0x78,0x6C,0x66,0x00}; memcpy(pattern,p,8); break; } case \'S\': { uint8_t p[8] = {0x3C,0x66,0x60,0x3C,0x06,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'T\': { uint8_t p[8] = {0x7E,0x5A,0x18,0x18,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'U\': { uint8_t p[8] = {0x66,0x66,0x66,0x66,0x66,0x66,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'V\': { uint8_t p[8] = {0x66,0x66,0x66,0x66,0x66,0x3C,0x18,0x00}; memcpy(pattern,p,8); break; } case \'W\': { uint8_t p[8] = {0x63,0x63,0x63,0x6B,0x7F,0x77,0x63,0x00}; memcpy(pattern,p,8); break; } case \'X\': { uint8_t p[8] = {0x66,0x66,0x3C,0x18,0x3C,0x66,0x66,0x00}; memcpy(pattern,p,8); break; } case \'Y\': { uint8_t p[8] = {0x66,0x66,0x66,0x3C,0x18,0x18,0x3C,0x00}; memcpy(pattern,p,8); break; } case \'Z\': { uint8_t p[8] = {0x7E,0x06,0x0C,0x18,0x30,0x60,0x7E,0x00}; memcpy(pattern,p,8); break; }',
    'case \'-\': { uint8_t p[8] = {0x00,0x00,0x00,0x7E,0x00,0x00,0x00,0x00}; memcpy(pattern,p,8); break; } case \'!\': { uint8_t p[8] = {0x18,0x18,0x18,0x18,0x18,0x00,0x18,0x00}; memcpy(pattern,p,8); break; } case \'?\': { uint8_t p[8] = {0x3C,0x66,0x06,0x0C,0x18,0x00,0x18,0x00}; memcpy(pattern,p,8); break; } default: break; } }',
    'void stbV2MatrixShowChar(const String& text) { stbV2MatrixInit(); char ch = text.length() > 0 ? text.charAt(0) : \' \'; uint8_t pattern[8]; stbV2MatrixCharPattern(ch, pattern); for (uint8_t row = 0; row < 8; ++row) stbV2Matrix.rows[row] = pattern[row]; stbV2MatrixSync(); }',
    'void stbV2MatrixShowNumber(long value) { String text = String(value); if (text.length() > 0) { char ch = text.charAt(text.length() - 1); stbV2MatrixShowChar(String(ch)); } }',
    'void stbV2MatrixScrollColumnIn(uint8_t columnBits) { stbV2MatrixInit(); for (uint8_t row = 0; row < 8; ++row) { bool on = (columnBits & static_cast<uint8_t>(1u << (7 - row))) != 0; stbV2Matrix.rows[row] <<= 1; if (on) { stbV2Matrix.rows[row] |= 0x01; } } stbV2MatrixSync(); }',
    'void stbV2MatrixShowText(const String& text, unsigned long delayMs) { if (delayMs == 0UL) delayMs = 120UL; if (text.length() == 0) { stbV2MatrixClear(); return; } for (uint16_t chIndex = 0; chIndex < text.length(); ++chIndex) { uint8_t pattern[8]; stbV2MatrixCharPattern(text.charAt(chIndex), pattern); for (uint8_t col = 0; col < 8; ++col) { uint8_t columnBits = 0; for (uint8_t row = 0; row < 8; ++row) { if ((pattern[row] & static_cast<uint8_t>(1u << (7 - col))) != 0) { columnBits |= static_cast<uint8_t>(1u << (7 - row)); } } stbV2MatrixScrollColumnIn(columnBits); openBlockCooperativeDelay(delayMs); } stbV2MatrixScrollColumnIn(0); openBlockCooperativeDelay(delayMs); } for (uint8_t i = 0; i < 8; ++i) { stbV2MatrixScrollColumnIn(0); openBlockCooperativeDelay(delayMs); } }'
  ].join('\n');
}

function ensureStbV2OledBase() {
  Blockly.Arduino.includes_.stb_v2_oled = '#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>';
  Blockly.Arduino.definitions_['stb_v2_oled_base'] = [
    'struct STBV2OledState {',
    '  bool initialized;',
    '  uint8_t address;',
    '  uint8_t textSize;',
    '  uint16_t textColor;',
    '  uint16_t backgroundColor;',
    '};',
    '',
    'const uint8_t STB_V2_OLED_WIDTH = 128;',
    'const uint8_t STB_V2_OLED_HEIGHT = 64;',
    '',
    'Adafruit_SSD1306 stbV2Oled(STB_V2_OLED_WIDTH, STB_V2_OLED_HEIGHT, &Wire, -1);',
    'STBV2OledState stbV2OledState = {false, 0x3C, 1, SSD1306_WHITE, SSD1306_BLACK};',
    '',
    'void stbV2OledEnsureInit() {',
    '  if (stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  Wire.begin();',
    '  if (!stbV2Oled.begin(SSD1306_SWITCHCAPVCC, stbV2OledState.address)) {',
    '    return;',
    '  }',
    '  stbV2Oled.setRotation(2);',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.setTextWrap(true);',
    '  stbV2Oled.setTextSize(stbV2OledState.textSize);',
    '  stbV2Oled.setTextColor(stbV2OledState.textColor, stbV2OledState.backgroundColor);',
    '  stbV2Oled.display();',
    '  stbV2OledState.initialized = true;',
    '}'
  ].join('\n');
}

function ensureStbV2OledInitHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_init'] = [
    'void stbV2OledInit(uint8_t address) {',
    '  stbV2OledState.address = address;',
    '  stbV2OledState.initialized = false;',
    '  stbV2OledEnsureInit();',
    '  if (!stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.setCursor(0, 0);',
    '  stbV2Oled.display();',
    '}'
  ].join('\n');
}

function ensureStbV2OledClearHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_clear'] = [
    'void stbV2OledClear() {',
    '  stbV2OledEnsureInit();',
    '  if (!stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.display();',
    '}'
  ].join('\n');
}

function ensureStbV2OledRefreshHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_refresh'] = [
    'void stbV2OledRefresh() {',
    '  stbV2OledEnsureInit();',
    '  if (!stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  stbV2Oled.display();',
    '}'
  ].join('\n');
}

function ensureStbV2BootUiControlBase() {
  Blockly.Arduino.definitions_['stb_v2_boot_ui_control'] = [
    'bool stbV2BootUiEnabled = false;',
    'bool stbV2BootUiAllowModeButtons = false;',
    'void stbV2BootUiDisable() {',
    '  stbV2BootUiEnabled = false;',
    '}',
    'void stbV2BootUiDisableModeButtons() {',
    '  stbV2BootUiAllowModeButtons = false;',
    '}'
  ].join('\n');
}

function ensureStbV2BootUiDisableModeButtonsSetup() {
  ensureStbV2BootUiControlBase();
  Blockly.Arduino.setups_['stb_v2_boot_ui_disable_mode_buttons'] = 'stbV2BootUiDisableModeButtons();';
}

Blockly.Arduino['stbv2inicio_stbBoardV2_initBootScreen'] = function(block) {
  // Inicialización de Pantalla OLED (Presentación previa)
  ensureStbV2OledInitHelper();
  ensureStbV2ButtonsReadHelper();
  ensureStbV2BootUiControlBase();
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  
  // Agregar Adafruit_INA219
  Blockly.Arduino.includes_['include_ina219'] = '#include <Adafruit_INA219.h>';
  Blockly.Arduino.definitions_['define_ina219'] = 'Adafruit_INA219 ina219;';

  Blockly.Arduino.definitions_['define_stbv2_bootscreen_ui'] = [
    'unsigned long stbV2BatteryLastReadMs = 0UL;',
    'unsigned long stbV2UiLastDrawMs = 0UL;',
    'unsigned long stbV2AnimLastFrameMs = 0UL;',
    'unsigned long stbV2ModeSelectLastMs = 0UL;',
    'float stbV2BatteryPercent = 100.0f;',
    'float stbV2BatteryVoltage = 0.0f;',
    'float stbV2BatteryCurrentmA = 0.0f;',
    'bool stbV2BatteryCharging = false;',
    'bool stbV2BatteryReady = false;',
    'uint8_t stbV2OledMode = 0;',
    'uint8_t stbV2AnimFrame = 0;',
    'bool stbV2ButtonHandled[6] = {false, false, false, false, false, false};',
    'const unsigned long STB_V2_BATTERY_READ_INTERVAL_MS = 60000UL;',
    'const unsigned long STB_V2_BATTERY_READ_CHARGING_INTERVAL_MS = 1800UL;',
    'const unsigned long STB_V2_UI_REDRAW_INTERVAL_MS = 140UL;',
    'const unsigned long STB_V2_ANIM_INTERVAL_MS = 180UL;',
    'const unsigned long STB_V2_MODE_SELECT_DEBOUNCE_MS = 280UL;',
    '',
    'float stbV2ClampBatteryPercent(float value) {',
    '  if (value < 0.0f) return 0.0f;',
    '  if (value > 100.0f) return 100.0f;',
    '  return value;',
    '}',
    '',
    'float stbV2BatteryPercentFromVoltage(float voltage) {',
    '  return stbV2ClampBatteryPercent(((voltage - 6.0f) / (8.4f - 6.0f)) * 100.0f);',
    '}',
    '',
    'float stbV2NormalizeBatteryVoltage(float value) {',
    '  if (!isfinite(value)) return 0.0f;',
    '  if (value < 0.0f) return 0.0f;',
    '  if (value > 10.5f) return 0.0f;',
    '  return value;',
    '}',
    '',
    'void stbV2DrawBatteryGauge(float percent) {',
    '  int x = 6;',
    '  int y = 18;',
    '  int w = 28;',
    '  int h = 42;',
    '  stbV2Oled.drawRoundRect(x, y, w, h, 4, SSD1306_WHITE);',
    '  stbV2Oled.fillRect(x + w, y + 12, 4, 16, SSD1306_WHITE);',
    '  int innerH = h - 6;',
    '  int fillH = static_cast<int>((innerH * percent) / 100.0f);',
    '  if (fillH < 0) fillH = 0;',
    '  if (fillH > innerH) fillH = innerH;',
    '  if (fillH > 0) {',
    '    stbV2Oled.fillRoundRect(x + 3, y + h - 3 - fillH, w - 6, fillH, 2, SSD1306_WHITE);',
    '  }',
    '  if (stbV2BatteryCharging) {',
    '    uint8_t step = stbV2AnimFrame % 4;',
    '    if (step >= 1) stbV2Oled.fillRect(x + 4, y + 28, w - 8, 8, SSD1306_WHITE);',
    '    if (step >= 2) stbV2Oled.fillRect(x + 4, y + 18, w - 8, 8, SSD1306_WHITE);',
    '    if (step >= 3) stbV2Oled.fillRect(x + 4, y + 8, w - 8, 8, SSD1306_WHITE);',
    '  }',
    '}',
    '',
    'void stbV2DrawBatteryDashboard() {',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.setTextColor(SSD1306_WHITE);',
    '  stbV2Oled.setTextWrap(false);',
    '  stbV2Oled.setTextSize(1);',
    '  stbV2Oled.setCursor(4, 2);',
    '  stbV2Oled.print("B1 BATERIA");',
    '  stbV2Oled.setCursor(82, 2);',
    '  stbV2Oled.print(stbV2BatteryCharging ? "CARGA" : "LISTO");',
    '  stbV2DrawBatteryGauge(stbV2BatteryPercent);',
    '  stbV2Oled.setTextSize(3);',
    '  stbV2Oled.setCursor(42, 14);',
    '  if (stbV2BatteryPercent < 10.0f) stbV2Oled.print(" ");',
    '  if (stbV2BatteryPercent < 100.0f) stbV2Oled.print(" ");',
    '  stbV2Oled.print(static_cast<int>(stbV2BatteryPercent + 0.5f));',
    '  stbV2Oled.print("%");',
    '  stbV2Oled.setTextSize(1);',
    '  stbV2Oled.setCursor(44, 40);',
    '  stbV2Oled.print(stbV2BatteryVoltage, 2);',
    '  stbV2Oled.print("V");',
    '  stbV2Oled.setCursor(84, 40);',
    '  if (stbV2BatteryCurrentmA >= 0.0f) stbV2Oled.print("+");',
    '  stbV2Oled.print(stbV2BatteryCurrentmA, 0);',
    '  stbV2Oled.print("mA");',
    '  stbV2Oled.setCursor(44, 54);',
    '  stbV2Oled.print("B2..B6 MODOS");',
    '  stbV2Oled.display();',
    '}',
    '',
    'void stbV2DrawEyesMode() {',
    '  int leftX = 14;',
    '  int rightX = 72;',
    '  int y = 16;',
    '  int w = 42;',
    '  int h = 20;',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.drawRoundRect(0, 0, 128, 64, 8, SSD1306_WHITE);',
    '  if ((stbV2AnimFrame % 8) == 4) {',
    '    stbV2Oled.drawFastHLine(leftX, y + 10, w, SSD1306_WHITE);',
    '    stbV2Oled.drawFastHLine(rightX, y + 10, w, SSD1306_WHITE);',
    '  } else {',
    '    stbV2Oled.drawRoundRect(leftX, y, w, h, 8, SSD1306_WHITE);',
    '    stbV2Oled.drawRoundRect(rightX, y, w, h, 8, SSD1306_WHITE);',
    '    int dx = (stbV2AnimFrame % 4) == 1 ? 4 : ((stbV2AnimFrame % 4) == 3 ? -4 : 0);',
    '    stbV2Oled.fillCircle(leftX + 21 + dx, y + 10, 5, SSD1306_WHITE);',
    '    stbV2Oled.fillCircle(rightX + 21 + dx, y + 10, 5, SSD1306_WHITE);',
    '  }',
    '  stbV2Oled.display();',
    '}',
    '',
    'void stbV2DrawAngryMode() {',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.drawRoundRect(0, 0, 128, 64, 8, SSD1306_WHITE);',
    '  stbV2Oled.drawLine(18, 18, 48, 10, SSD1306_WHITE);',
    '  stbV2Oled.drawLine(80, 10, 110, 18, SSD1306_WHITE);',
    '  stbV2Oled.fillRoundRect(20, 20, 28, 10, 4, SSD1306_WHITE);',
    '  stbV2Oled.fillRoundRect(80, 20, 28, 10, 4, SSD1306_WHITE);',
    '  stbV2Oled.fillCircle(34 + ((stbV2AnimFrame % 2) ? 2 : -2), 25, 3, SSD1306_BLACK);',
    '  stbV2Oled.fillCircle(94 + ((stbV2AnimFrame % 2) ? -2 : 2), 25, 3, SSD1306_BLACK);',
    '  stbV2Oled.drawCircle(64, 46, 16, SSD1306_WHITE);',
    '  stbV2Oled.fillRect(48, 46, 32, 8, SSD1306_BLACK);',
    '  stbV2Oled.drawFastHLine(46, 52, 36, SSD1306_WHITE);',
    '  stbV2Oled.display();',
    '}',
    '',
    'void stbV2DrawOrbitMode() {',
    '  static const int8_t px[8] = {0, 18, 26, 18, 0, -18, -26, -18};',
    '  static const int8_t py[8] = {-22, -16, 0, 16, 22, 16, 0, -16};',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.drawCircle(64, 32, 24, SSD1306_WHITE);',
    '  stbV2Oled.fillCircle(64, 32, 5, SSD1306_WHITE);',
    '  uint8_t frame = stbV2AnimFrame % 8;',
    '  stbV2Oled.fillCircle(64 + px[frame], 32 + py[frame], 4, SSD1306_WHITE);',
    '  stbV2Oled.fillCircle(64 - px[frame], 32 - py[frame], 3, SSD1306_WHITE);',
    '  stbV2Oled.drawFastHLine(20, 56, 88, SSD1306_WHITE);',
    '  stbV2Oled.display();',
    '}',
    '',
    'void stbV2DrawEqualizerMode() {',
    '  static const uint8_t patterns[6][5] = {',
    '    {12, 22, 34, 18, 28},',
    '    {26, 14, 30, 38, 20},',
    '    {36, 24, 12, 28, 40},',
    '    {18, 34, 26, 12, 30},',
    '    {30, 18, 38, 24, 14},',
    '    {14, 28, 20, 36, 26}',
    '  };',
    '  uint8_t frame = stbV2AnimFrame % 6;',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.drawRoundRect(0, 0, 128, 64, 8, SSD1306_WHITE);',
    '  for (uint8_t i = 0; i < 5; ++i) {',
    '    int x = 16 + (i * 22);',
    '    int h = patterns[frame][i];',
    '    stbV2Oled.drawRoundRect(x, 52 - h, 14, h, 2, SSD1306_WHITE);',
    '    stbV2Oled.fillRoundRect(x + 2, 54 - h, 10, h - 4, 2, SSD1306_WHITE);',
    '  }',
    '  stbV2Oled.display();',
    '}',
    '',
    'void stbV2DrawStarsMode() {',
    '  static const uint8_t sx[8] = {14, 36, 58, 82, 104, 24, 72, 112};',
    '  static const uint8_t sy[8] = {12, 28, 10, 24, 14, 46, 42, 50};',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.drawRoundRect(0, 0, 128, 64, 8, SSD1306_WHITE);',
    '  for (uint8_t i = 0; i < 8; ++i) {',
    '    uint8_t phase = (stbV2AnimFrame + i) % 4;',
    '    int x = sx[i];',
    '    int y = sy[i];',
    '    stbV2Oled.drawPixel(x, y, SSD1306_WHITE);',
    '    if (phase > 0) {',
    '      stbV2Oled.drawFastHLine(x - 1, y, 3, SSD1306_WHITE);',
    '      stbV2Oled.drawFastVLine(x, y - 1, 3, SSD1306_WHITE);',
    '    }',
    '    if (phase > 2) {',
    '      stbV2Oled.drawPixel(x - 1, y - 1, SSD1306_WHITE);',
    '      stbV2Oled.drawPixel(x + 1, y + 1, SSD1306_WHITE);',
    '      stbV2Oled.drawPixel(x + 1, y - 1, SSD1306_WHITE);',
    '      stbV2Oled.drawPixel(x - 1, y + 1, SSD1306_WHITE);',
    '    }',
    '  }',
    '  stbV2Oled.fillCircle(62, 34, 8, SSD1306_WHITE);',
    '  stbV2Oled.fillCircle(72, 34, 8, SSD1306_WHITE);',
    '  stbV2Oled.fillTriangle(54, 34, 80, 34, 67, 54, SSD1306_WHITE);',
    '  stbV2Oled.display();',
    '}',
    '',
    'void stbV2DrawWavesMode() {',
    '  stbV2Oled.clearDisplay();',
    '  stbV2Oled.drawRoundRect(0, 0, 128, 64, 8, SSD1306_WHITE);',
    '  for (uint8_t x = 0; x < 128; x += 4) {',
    '    int y1 = 18 + static_cast<int>(6.0f * sin((x + stbV2AnimFrame * 8) * 0.15f));',
    '    int y2 = 34 + static_cast<int>(7.0f * sin((x + stbV2AnimFrame * 10) * 0.12f));',
    '    int y3 = 50 + static_cast<int>(5.0f * sin((x + stbV2AnimFrame * 12) * 0.18f));',
    '    stbV2Oled.fillCircle(x, y1, 1, SSD1306_WHITE);',
    '    stbV2Oled.fillCircle(x, y2, 1, SSD1306_WHITE);',
    '    stbV2Oled.fillCircle(x, y3, 1, SSD1306_WHITE);',
    '  }',
    '  stbV2Oled.display();',
    '}',
    '',
    'void stbV2RenderCurrentMode() {',
    '  switch (stbV2OledMode) {',
    '    case 0: stbV2DrawBatteryDashboard(); break;',
    '    case 1: stbV2DrawEyesMode(); break;',
    '    case 2: stbV2DrawAngryMode(); break;',
    '    case 3: stbV2DrawOrbitMode(); break;',
    '    case 4: stbV2DrawEqualizerMode(); break;',
    '    case 5: stbV2DrawStarsMode(); break;',
    '    default: stbV2DrawWavesMode(); break;',
    '  }',
    '}',
    '',
    'void stbV2HandleModeButtons() {',
    '  unsigned long now = millis();',
    '  for (uint8_t i = 0; i < 6; ++i) {',
    '    bool pressed = stbV2ReadButton(String("B") + String(i + 1));',
    '    if (pressed && !stbV2ButtonHandled[i] && (now - stbV2ModeSelectLastMs) >= STB_V2_MODE_SELECT_DEBOUNCE_MS) {',
    '      stbV2OledMode = i;',
    '      stbV2ButtonHandled[i] = true;',
    '      stbV2ModeSelectLastMs = now;',
    '      stbV2UiLastDrawMs = 0UL;',
    '    }',
    '    if (!pressed) {',
    '      stbV2ButtonHandled[i] = false;',
    '    }',
    '  }',
    '}',
    '',
    'void stbV2ReadBatteryStatus() {',
    '  float validSum = 0.0f;',
    '  uint8_t validCount = 0;',
    '  float currentSum = 0.0f;',
    '  for (uint8_t i = 0; i < 4; ++i) {',
    '    float busVoltage = ina219.getBusVoltage_V();',
    '    float shuntVoltage = ina219.getShuntVoltage_mV() / 1000.0f;',
    '    float loadVoltage = stbV2NormalizeBatteryVoltage(busVoltage + shuntVoltage);',
    '    if (loadVoltage <= 0.0f) {',
    '      loadVoltage = stbV2NormalizeBatteryVoltage(busVoltage);',
    '    }',
    '    if (loadVoltage > 0.0f) {',
    '      validSum += loadVoltage;',
    '      validCount++;',
    '    }',
    '    currentSum += ina219.getCurrent_mA();',
    '    delay(2);',
    '  }',
    '  if (validCount > 0) {',
    '    float sampledVoltage = validSum / validCount;',
    '    if (!stbV2BatteryReady) {',
    '      stbV2BatteryVoltage = sampledVoltage;',
    '    } else {',
    '      stbV2BatteryVoltage = (stbV2BatteryVoltage * 0.75f) + (sampledVoltage * 0.25f);',
    '    }',
    '  }',
    '  stbV2BatteryCurrentmA = currentSum / 4.0f;',
    '  stbV2BatteryCharging = stbV2BatteryCurrentmA > 20.0f;',
    '  float sampledPercent = stbV2BatteryPercentFromVoltage(stbV2BatteryVoltage);',
    '  if (!stbV2BatteryReady) {',
    '    stbV2BatteryPercent = sampledPercent;',
    '    stbV2BatteryReady = true;',
    '  } else {',
    '    stbV2BatteryPercent = (stbV2BatteryPercent * 0.78f) + (sampledPercent * 0.22f);',
    '  }',
    '  stbV2BatteryPercent = stbV2ClampBatteryPercent(stbV2BatteryPercent);',
    '  stbV2BatteryLastReadMs = millis();',
    '}',
    '',
    'void stbV2BatteryUiTick() {',
    '  unsigned long now = millis();',
    '  if (!stbV2BootUiEnabled) {',
    '    return;',
    '  }',
    '  if (stbV2BootUiAllowModeButtons) {',
    '    stbV2HandleModeButtons();',
    '  }',
    '  unsigned long readInterval = stbV2BatteryCharging ? STB_V2_BATTERY_READ_CHARGING_INTERVAL_MS : STB_V2_BATTERY_READ_INTERVAL_MS;',
    '  if (!stbV2BatteryReady || now - stbV2BatteryLastReadMs >= readInterval) {',
    '    stbV2ReadBatteryStatus();',
    '  }',
    '  if (now - stbV2AnimLastFrameMs >= STB_V2_ANIM_INTERVAL_MS) {',
    '    stbV2AnimFrame++;',
    '    stbV2AnimLastFrameMs = now;',
    '  }',
    '  if (now - stbV2UiLastDrawMs >= STB_V2_UI_REDRAW_INTERVAL_MS) {',
    '    stbV2RenderCurrentMode();',
    '    stbV2UiLastDrawMs = now;',
    '  }',
    '}',
    '',
    'void stbV2ShowWelcomeSequence() {',
    '  static const char *msgs[2] = {"BIENVENIDO", "STBOARD V2"};',
    '  for (uint8_t i = 0; i < 2; ++i) {',
    '    stbV2Oled.clearDisplay();',
    '    stbV2Oled.drawRoundRect(0, 0, 128, 64, 8, SSD1306_WHITE);',
    '    stbV2Oled.drawRoundRect(4, 4, 120, 56, 6, SSD1306_WHITE);',
    '    stbV2Oled.setTextColor(SSD1306_WHITE);',
    '    stbV2Oled.setTextWrap(false);',
    '    stbV2Oled.setTextSize(2);',
    '    int16_t x1, y1;',
    '    uint16_t w, h;',
    '    stbV2Oled.getTextBounds(msgs[i], 0, 0, &x1, &y1, &w, &h);',
    '    int textX = (128 - static_cast<int>(w)) / 2;',
    '    if (textX < 0) textX = 0;',
    '    stbV2Oled.setCursor(textX, 18);',
    '    stbV2Oled.print(msgs[i]);',
    '    stbV2Oled.setTextSize(1);',
    '    stbV2Oled.setCursor(24, 44);',
    '    stbV2Oled.print(i == 0 ? "Sistema iniciado" : "Midiendo bateria");',
    '    stbV2Oled.display();',
    '    delay(650);',
    '  }',
    '}'
  ].join('\n');

  // Setup code: OLED Screen
  Blockly.Arduino.setups_['setup_stbv2_bootscreen'] = [
    'stbV2OledInit(0x3C);',
    'ina219.begin();',
    'Wire.setClock(400000);',
    'stbV2BootUiEnabled = true;',
    'stbV2BootUiAllowModeButtons = true;',
    'stbV2ReadBatteryStatus();',
    'stbV2ShowWelcomeSequence();',
    'stbV2DrawBatteryDashboard();'
  ].join('\n  ');

  Blockly.Arduino.loops_['loop_stbv2_battery'] = 'stbV2BatteryUiTick();';

  return branch;
};

Blockly.Arduino['stbv2inicio_stbBoardV2_whenArduinoBegin'] = function(block) {
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  return branch;
};

Blockly.Arduino['arduino_stbv2inicio_stbBoardV2_whenArduinoBegin'] = function(block) {
  return Blockly.Arduino['stbv2inicio_stbBoardV2_whenArduinoBegin'].call(this, block);
};

Blockly.Arduino['arduino_stbv2inicio_stbBoardV2_initBootScreen'] = function(block) {
  return Blockly.Arduino['stbv2inicio_stbBoardV2_initBootScreen'].call(this, block);
};

function ensureStbV2OledCursorHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_cursor'] = [
    'void stbV2OledSetCursor(int16_t x, int16_t y) {',
    '  stbV2OledEnsureInit();',
    '  if (!stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  stbV2Oled.setCursor(x, y);',
    '}'
  ].join('\n');
}

function ensureStbV2OledTextStyleHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_text_style'] = [
    'void stbV2OledSetTextStyle(uint8_t size, uint16_t color, uint16_t bgColor) {',
    '  stbV2OledEnsureInit();',
    '  stbV2OledState.textSize = constrain(size, 1, 8);',
    '  stbV2OledState.textColor = color;',
    '  stbV2OledState.backgroundColor = bgColor;',
    '  if (!stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  stbV2Oled.setTextSize(stbV2OledState.textSize);',
    '  stbV2Oled.setTextColor(stbV2OledState.textColor, stbV2OledState.backgroundColor);',
    '}'
  ].join('\n');
}

function ensureStbV2OledPrintHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_print'] = [
    'void stbV2OledPrint(const String& data, bool newline) {',
    '  stbV2OledEnsureInit();',
    '  if (!stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  if (newline) {',
    '    stbV2Oled.println(data);',
    '  } else {',
    '    stbV2Oled.print(data);',
    '  }',
    '  stbV2Oled.display();',
    '}'
  ].join('\n');
}

function ensureStbV2OledDrawTextHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_draw_text'] = [
    'void stbV2OledDrawTextAt(int16_t x, int16_t y, const String& data) {',
    '  stbV2OledEnsureInit();',
    '  if (!stbV2OledState.initialized) {',
    '    return;',
    '  }',
    '  stbV2Oled.setCursor(x, y);',
    '  stbV2Oled.print(data);',
    '  stbV2Oled.display();',
    '}'
  ].join('\n');
}

function ensureStbV2OledDrawPixelHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_draw_pixel'] = 'void stbV2OledDrawPixel(int16_t x, int16_t y, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.drawPixel(x, y, color); stbV2Oled.display(); }';
}

function ensureStbV2OledDrawLineHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_draw_line'] = 'void stbV2OledDrawLine(int16_t x0, int16_t y0, int16_t x1, int16_t y1, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.drawLine(x0, y0, x1, y1, color); stbV2Oled.display(); }';
}

function ensureStbV2OledDrawRectHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_draw_rect'] = 'void stbV2OledDrawRect(int16_t x, int16_t y, int16_t w, int16_t h, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.drawRect(x, y, w, h, color); stbV2Oled.display(); }';
}

function ensureStbV2OledFillRectHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_fill_rect'] = 'void stbV2OledFillRect(int16_t x, int16_t y, int16_t w, int16_t h, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.fillRect(x, y, w, h, color); stbV2Oled.display(); }';
}

function ensureStbV2OledDrawCircleHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_draw_circle'] = 'void stbV2OledDrawCircle(int16_t x, int16_t y, int16_t r, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.drawCircle(x, y, r, color); stbV2Oled.display(); }';
}

function ensureStbV2OledFillCircleHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_fill_circle'] = 'void stbV2OledFillCircle(int16_t x, int16_t y, int16_t r, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.fillCircle(x, y, r, color); stbV2Oled.display(); }';
}

function ensureStbV2OledDrawTriangleHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_draw_triangle'] = 'void stbV2OledDrawTriangle(int16_t x0, int16_t y0, int16_t x1, int16_t y1, int16_t x2, int16_t y2, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.drawTriangle(x0, y0, x1, y1, x2, y2, color); stbV2Oled.display(); }';
}

function ensureStbV2OledFillTriangleHelper() {
  ensureStbV2OledBase();
  Blockly.Arduino.definitions_['stb_v2_oled_fill_triangle'] = 'void stbV2OledFillTriangle(int16_t x0, int16_t y0, int16_t x1, int16_t y1, int16_t x2, int16_t y2, uint16_t color) { stbV2OledEnsureInit(); if (!stbV2OledState.initialized) return; stbV2Oled.fillTriangle(x0, y0, x1, y1, x2, y2, color); stbV2Oled.display(); }';
}

Blockly.Arduino['stbv2motores_configurarMotores'] = function(block) {
  ensureStbV2MegaConfigHelpers();
  var wheelDiameter = Blockly.Arduino.valueToCode(block, 'WHEEL_DIAMETER', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '6.5';
  var maxRpm = Blockly.Arduino.valueToCode(block, 'MAX_RPM', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '120';
  var trackWidth = Blockly.Arduino.valueToCode(block, 'TRACK_WIDTH', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '14';
  return 'stbV2SetBoardDefaults(' + wheelDiameter + ', ' + maxRpm + ', ' + trackWidth + ');\n';
};

Blockly.Arduino['stbv2motores_configurarMotorLado'] = function(block) {
  ensureStbV2MegaConfigHelpers();
  var motor = block.getFieldValue('MOTOR') || 'A1';
  var side = block.getFieldValue('SIDE') || 'NONE';
  var motorIndexMap = {A1: 0, A2: 1, B3: 2, B4: 3};
  var sideConstMap = {
    LEFT: 'STB_V2_SIDE_LEFT',
    RIGHT: 'STB_V2_SIDE_RIGHT',
    NONE: 'STB_V2_SIDE_NONE'
  };
  return 'stbV2ConfigureMotor(' + motorIndexMap[motor] + ', ' + sideConstMap[side] + ');\n';
};

Blockly.Arduino['stbv2motores_definirDireccionMotor'] = function(block) {
  ensureStbV2MegaConfigHelpers();
  var motor = block.getFieldValue('MOTOR') || 'A1';
  var direction = block.getFieldValue('DIRECTION') || 'NORMAL';
  var motorIndexMap = {A1: 0, A2: 1, B3: 2, B4: 3};
  return 'stbV2SetDirection(' + motorIndexMap[motor] + ', ' + (direction === 'INVERTED' ? 'true' : 'false') + ');\n';
};

Blockly.Arduino['stbv2motores_definirVelocidadMotor'] = function(block) {
  ensureStbV2MegaConfigHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var speed = Blockly.Arduino.valueToCode(block, 'SPEED', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '100';
  return 'stbV2RuntimeTick();\n' +
    'stbV2SetSpeedBySelector("' + motor + '", ' + speed + ');\n';
};

Blockly.Arduino['stbv2motores_definirModoAvance'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  return 'stbV2RuntimeTick();\n' +
    'stbV2SetMotionControlMode("PID_GYRO");\n';
};

Blockly.Arduino['stbv2motores_avanzarMotor'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return 'stbV2RuntimeTick();\n' +
    'stbV2MoveBySelector("' + motor + '");\n';
};

Blockly.Arduino['stbv2motores_retrocederMotor'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return 'stbV2RuntimeTick();\n' +
    'stbV2ReverseBySelector("' + motor + '");\n';
};

Blockly.Arduino['stbv2motores_detenerMotor'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return 'stbV2RuntimeTick();\n' +
    'stbV2StopBySelector("' + motor + '");\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorTiempo'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedBlocking("' + motor + '", false, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorTiempoSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedAsync("' + motor + '", false, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistancia'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBlocking("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_retrocederMotorPorTiempoSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedAsync("' + motor + '", true, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistancia'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBlocking("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_retrocederMotorPorTiempo'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedBlocking("' + motor + '", true, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorTiempoSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedAsync("' + motor + '", false, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistancia'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBlocking("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_retrocederMotorPorTiempoSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedAsync("' + motor + '", true, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistancia'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBlocking("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_retrocederMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, true) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_retrocederMotorPorDistancia'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBlocking("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, true) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_retrocederMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, true) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

Blockly.Arduino['stbv2motores_avanzarHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2MoveBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_retrocederHastaQue'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2ReverseBySelector("' + motor + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("' + motor + '");\n';
  return code;
};

Blockly.Arduino['stbv2motores_girarHastaQue'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (!(' + condition + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2TurnContinuous("' + side + '");\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  code += 'stbV2StopBySelector("MOTION");\n';
  return code;
};

Blockly.Arduino['stbv2motores_detenerSi'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_UNARY_POSTFIX) || 'false';
  var code = '';
  code += 'if (' + condition + ') {\n';
  code += Blockly.Arduino.INDENT + 'stbV2StopBySelector("' + motor + '");\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2motores_velocidadActualMotor'] = function(block) {
  ensureStbV2MegaStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return ['stbV2GetCurrentMotorRpm("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2motores_motoresConfigurados'] = function() {
  ensureStbV2MegaConfigHelpers();
  return ['stbV2MotorsConfigured()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2motores_motorEnMovimiento'] = function(block) {
  ensureStbV2MegaStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return ['stbV2IsMotorMoving("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2motores_encoderMotor'] = function(block) {
  ensureStbV2MegaStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return ['stbV2GetEncoderValue("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2motores_distanciaRecorridaMotor'] = function(block) {
  ensureStbV2MegaStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return ['stbV2GetDistanceCm("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2motores_reiniciarDistanciaMotor'] = function(block) {
  ensureStbV2MegaStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return 'stbV2RuntimeTick();\n' +
    'stbV2ResetDistanceBySelector("' + motor + '");\n';
};

Blockly.Arduino['stbv2motores_motivoParadaMotor'] = function(block) {
  ensureStbV2MegaStatusHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return ['stbV2GetLastStopReason("' + motor + '")', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2motores_codigoErrorNodo'] = function(block) {
  ensureStbV2MegaStatusHelpers();
  var node = block.getFieldValue('NODE') || '0';
  return ['stbV2GetLastErrorCode(' + node + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2motores_esperarSeguro'] = function(block) {
  ensureStbV2MegaBase();
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ATOMIC) || '1';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var code = 'stbV2RuntimeTick();\n';
  if (timeUnit === 'SECONDS') {
    code += 'stbV2SafeDelay((unsigned long)(' + value + ') * 1000UL);\n';
  } else {
    code += 'stbV2SafeDelay((unsigned long)(' + value + '));\n';
  }
  return code;
};

Blockly.Arduino['stbv2gyro_configurarGiroscopio'] = function(block) {
  ensureStbV2GyroBase();
  var axis = block.getFieldValue('AXIS') || 'Z';
  var direction = block.getFieldValue('DIRECTION') || 'NORMAL';
  return 'stbV2ConfigureGyro(String("' + axis + '"), ' + (direction === 'INVERTED' ? 'true' : 'false') + ');\n';
};

Blockly.Arduino['stbv2gyro_calibrarGiroscopio'] = function(block) {
  ensureStbV2GyroCalibrationHelpers();
  return 'stbV2CalibrateGyro();\n';
};

Blockly.Arduino['stbv2gyro_calibrarPosturaGiroscopio'] = function(block) {
  ensureStbV2GyroCalibrationHelpers();
  return 'stbV2CalibrateGyroPosture();\n';
};

Blockly.Arduino['stbv2gyro_reiniciarAnguloGiroscopio'] = function(block) {
  ensureStbV2GyroBase();
  return 'stbV2ResetGyroAngle();\n';
};

Blockly.Arduino['stbv2gyro_leerGiroscopio'] = function(block) {
  ensureStbV2GyroBase();
  return 'stbV2UpdateGyro();\n';
};

Blockly.Arduino['stbv2gyro_girarConGiroscopio'] = function(block) {
  ensureStbV2GyroMotionRuntime();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return 'stbV2TurnByGyro(String("' + side + '"), ' + value + ', 0);\n';
};

Blockly.Arduino['stbv2gyro_giroscopioListo'] = function(block) {
  ensureStbV2GyroBase();
  return ['stbV2GyroReady()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_anguloGiroscopio'] = function(block) {
  ensureStbV2GyroReadHelpers();
  return ['stbV2GetGyroAngle()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_anguloInclinacionTarjeta'] = function(block) {
  ensureStbV2GyroReadHelpers();
  return ['stbV2GetTiltAngleDeg()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_aceleracionGiroscopio'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var axis = block.getFieldValue('AXIS') || 'Z';
  return ['stbV2GetGyroAcceleration(String("' + axis + '"))', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_velocidadAngularGiroscopio'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var axis = block.getFieldValue('AXIS') || 'Z';
  return ['stbV2GetGyroAngularVelocity(String("' + axis + '"))', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_mientrasVelocidadAngularGiroscopio'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var axis = block.getFieldValue('AXIS') || 'Z';
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (stbV2CompareFloat(stbV2GetGyroAngularVelocity(String("' + axis + '")), String("' + condition + '"), ' + value + ')) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2gyro_mientrasAceleracionGiroscopio'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var axis = block.getFieldValue('AXIS') || 'Z';
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (stbV2CompareFloat(stbV2GetGyroAcceleration(String("' + axis + '")), String("' + condition + '"), ' + value + ')) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2gyro_mientrasAnguloGiroscopio'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = '';
  code += 'while (stbV2CompareFloat(stbV2GetGyroAngle(), String("' + condition + '"), ' + value + ')) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2gyro_velocidadAngularGiroscopioCumple'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var axis = block.getFieldValue('AXIS') || 'Z';
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return ['stbV2CompareFloat(stbV2GetGyroAngularVelocity(String("' + axis + '")), String("' + condition + '"), ' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_aceleracionGiroscopioCumple'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var axis = block.getFieldValue('AXIS') || 'Z';
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return ['stbV2CompareFloat(stbV2GetGyroAcceleration(String("' + axis + '")), String("' + condition + '"), ' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_anguloGiroscopioCumple'] = function(block) {
  ensureStbV2GyroReadHelpers();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return ['stbV2CompareFloat(stbV2GetGyroAngle(), String("' + condition + '"), ' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_tarjetaAgitada'] = function(block) {
  ensureStbV2GyroPredicateHelpers();
  return ['stbV2IsShaken()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_tarjetaInclinada'] = function(block) {
  ensureStbV2GyroPredicateHelpers();
  return ['stbV2IsTilted(STB_V2_GYRO_TILT_THRESHOLD_DEG)', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_tarjetaInclinadaMasDe'] = function(block) {
  ensureStbV2GyroPredicateHelpers();
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '20';
  return ['stbV2IsTilted(' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2gyro_esperarHastaTarjetaAgitada'] = function(block) {
  ensureStbV2GyroPredicateHelpers();
  var code = 'while (!stbV2IsShaken()) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2UpdateGyro();\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2gyro_esperarHastaTarjetaInclinada'] = function(block) {
  ensureStbV2GyroPredicateHelpers();
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '20';
  var code = 'while (!stbV2IsTilted(' + value + ')) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2UpdateGyro();\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2infrared_leerReceptorInfrarrojo'] = function(block) {
  ensureStbV2InfraredDetectHelper();
  return ['(stbV2InfraredDetected() ? 1 : 0)', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2infrared_senalInfrarrojaDetectada'] = function(block) {
  ensureStbV2InfraredDetectHelper();
  return ['stbV2InfraredDetected()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2infrared_esperarHastaSenalInfrarroja'] = function(block) {
  ensureStbV2InfraredDetectHelper();
  var code = 'while (!stbV2InfraredDetected()) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2InfraredTick();\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2infrared_mientrasSenalInfrarroja'] = function(block) {
  ensureStbV2InfraredDetectHelper();
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = 'while (stbV2InfraredDetected()) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'stbV2InfraredTick();\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2infrared_contadorSenalInfrarroja'] = function(block) {
  ensureStbV2InfraredCountHelpers();
  return ['stbV2GetInfraredDetectionCount()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2infrared_pulsosInfrarrojosEnTiempo'] = function(block) {
  ensureStbV2InfraredPulseHelpers();
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  var unit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  return ['stbV2MeasureInfraredPulses(stbV2LocalDurationMs(' + time + ', String("' + unit + '")))', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2infrared_reiniciarContadorSenalInfrarroja'] = function(block) {
  ensureStbV2InfraredCountHelpers();
  return 'stbV2ResetInfraredDetectionCount();\n';
};

Blockly.Arduino['stbv2infrared_encenderEmisorInfrarrojo'] = function(block) {
  ensureStbV2InfraredEmitterHelpers();
  return 'stbV2SetInfraredEmitter(true);\n';
};

Blockly.Arduino['stbv2infrared_apagarEmisorInfrarrojo'] = function(block) {
  ensureStbV2InfraredEmitterHelpers();
  return 'stbV2SetInfraredEmitter(false);\n';
};

Blockly.Arduino['stbv2infrared_ponerEmisorInfrarrojo'] = function(block) {
  ensureStbV2InfraredEmitterHelpers();
  var state = block.getFieldValue('STATE') || 'OFF';
  return 'stbV2SetInfraredEmitter(' + (state === 'ON' ? 'true' : 'false') + ');\n';
};

Blockly.Arduino['stbv2infrared_emitirInfrarrojoPorTiempo'] = function(block) {
  ensureStbV2InfraredEmitterHelpers();
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '500';
  var unit = block.getFieldValue('TIME_UNIT') || 'MILLISECONDS';
  var code = 'stbV2SetInfraredEmitter(true);\n';
  code += 'openBlockCooperativeDelay(stbV2LocalDurationMs(' + time + ', String("' + unit + '")));\n';
  code += 'stbV2SetInfraredEmitter(false);\n';
  return code;
};

Blockly.Arduino['stbv2infrared_emitirPulsosInfrarrojos'] = function(block) {
  ensureStbV2InfraredPulseHelpers();
  var count = Blockly.Arduino.valueToCode(block, 'COUNT', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  var unit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  return 'stbV2EmitInfraredPulses(static_cast<uint32_t>(' + count + '), stbV2LocalDurationMs(' + time + ', String("' + unit + '")));\n';
};

Blockly.Arduino['stbv2infrared_emisorInfrarrojoActivo'] = function(block) {
  ensureStbV2InfraredEmitterHelpers();
  return ['stbV2InfraredEmitterActive()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2buzzer_encenderBuzzer'] = function(block) {
  ensureStbV2BuzzerOnOffHelpers();
  return 'stbV2BuzzerOn(440);\n';
};

Blockly.Arduino['stbv2buzzer_apagarBuzzer'] = function(block) {
  ensureStbV2BuzzerOnOffHelpers();
  return 'stbV2BuzzerOff();\n';
};

Blockly.Arduino['stbv2buzzer_tocarTonoBuzzer'] = function(block) {
  ensureStbV2BuzzerPlayToneHelper();
  var freq = Blockly.Arduino.valueToCode(block, 'FREQ', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '440';
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '500';
  var unit = block.getFieldValue('TIME_UNIT') || 'MILLISECONDS';
  return 'stbV2PlayTone(static_cast<uint16_t>(' + freq + '), stbV2LocalDurationMs(' + time + ', String("' + unit + '")));\n';
};

Blockly.Arduino['stbv2buzzer_tocarNotaBuzzer'] = function(block) {
  ensureStbV2BuzzerPlayNoteHelper();
  var note = block.getFieldValue('NOTE') || 'A4';
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '500';
  var unit = block.getFieldValue('TIME_UNIT') || 'MILLISECONDS';
  return 'stbV2PlayNote(String("' + note + '"), stbV2LocalDurationMs(' + time + ', String("' + unit + '")));\n';
};

Blockly.Arduino['stbv2buzzer_tocarTonoContinuoBuzzer'] = function(block) {
  ensureStbV2BuzzerOnOffHelpers();
  var freq = Blockly.Arduino.valueToCode(block, 'FREQ', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '440';
  return 'stbV2BuzzerOn(static_cast<uint16_t>(' + freq + '));\n';
};

Blockly.Arduino['stbv2buzzer_tocarNotaContinuaBuzzer'] = function(block) {
  ensureStbV2BuzzerOnOffHelpers();
  var note = block.getFieldValue('NOTE') || 'A4';
  return 'stbV2BuzzerOn(stbV2NoteFrequency(String("' + note + '")));\n';
};

Blockly.Arduino['stbv2buzzer_silencioBuzzer'] = function(block) {
  ensureStbV2BuzzerOnOffHelpers();
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '250';
  var unit = block.getFieldValue('TIME_UNIT') || 'MILLISECONDS';
  return 'stbV2BuzzerOff();\n' +
    'openBlockCooperativeDelay(stbV2LocalDurationMs(' + time + ', String("' + unit + '")));\n';
};

Blockly.Arduino['stbv2buzzer_buzzerActivo'] = function(block) {
  ensureStbV2BuzzerStateHelpers();
  return ['stbV2BuzzerActive()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2buzzer_frecuenciaBuzzer'] = function(block) {
  ensureStbV2BuzzerStateHelpers();
  return ['stbV2BuzzerFrequency()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2light_leerLuzRaw'] = function(block) {
  ensureStbV2LightBase();
  return ['stbV2ReadLightRaw()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2light_porcentajeLuz'] = function(block) {
  ensureStbV2LightPercentHelper();
  return ['stbV2ReadLightPercent()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2light_hayMuchaLuz'] = function(block) {
  ensureStbV2LightStateHelpers();
  return ['stbV2HasBrightLight()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2light_hayPocaLuz'] = function(block) {
  ensureStbV2LightStateHelpers();
  return ['stbV2HasLowLight()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2light_luzCumple'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2LightPercentHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '50';
  return ['stbV2LocalCompareFloat(stbV2ReadLightPercent(), String("' + condition + '"), ' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2light_esperarHastaLuz'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2LightPercentHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '50';
  var code = 'while (!stbV2LocalCompareFloat(stbV2ReadLightPercent(), String("' + condition + '"), ' + value + ')) {\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2light_mientrasLuz'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2LightPercentHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '50';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = 'while (stbV2LocalCompareFloat(stbV2ReadLightPercent(), String("' + condition + '"), ' + value + ')) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2temperature_leerTemperaturaRaw'] = function(block) {
  ensureStbV2TemperatureBase();
  return ['stbV2ReadTemperatureRaw()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2temperature_temperaturaCelsius'] = function(block) {
  ensureStbV2TemperatureCelsiusHelper();
  return ['stbV2ReadTemperatureCelsius()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2temperature_temperaturaKelvin'] = function(block) {
  ensureStbV2TemperatureKelvinHelper();
  return ['stbV2ReadTemperatureKelvin()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2temperature_haceCalor'] = function(block) {
  ensureStbV2TemperatureStateHelpers();
  return ['stbV2IsHot()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2temperature_haceFrio'] = function(block) {
  ensureStbV2TemperatureStateHelpers();
  return ['stbV2IsCold()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2temperature_temperaturaCumple'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2TemperatureCelsiusHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '25';
  return ['stbV2LocalCompareFloat(stbV2ReadTemperatureCelsius(), String("' + condition + '"), ' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2temperature_esperarHastaTemperatura'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2TemperatureCelsiusHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '25';
  var code = 'while (!stbV2LocalCompareFloat(stbV2ReadTemperatureCelsius(), String("' + condition + '"), ' + value + ')) {\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2temperature_mientrasTemperatura'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2TemperatureCelsiusHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '25';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = 'while (stbV2LocalCompareFloat(stbV2ReadTemperatureCelsius(), String("' + condition + '"), ' + value + ')) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2microphone_calibrarMicrofono'] = function(block) {
  ensureStbV2MicrophoneCalibrateHelper();
  return 'stbV2CalibrateMicrophone();\n';
};

Blockly.Arduino['stbv2microphone_leerMicrofonoRaw'] = function(block) {
  ensureStbV2MicrophoneBase();
  return ['stbV2ReadMicrophoneRaw()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2microphone_nivelSonido'] = function(block) {
  ensureStbV2MicrophoneSoundLevelHelper();
  return ['stbV2ReadSoundLevelPercent()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2microphone_microfonoCalibrado'] = function(block) {
  ensureStbV2MicrophoneCalibrateHelper();
  return ['stbV2MicrophoneCalibrated()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2microphone_haySonidoFuerte'] = function(block) {
  ensureStbV2MicrophoneStateHelpers();
  return ['stbV2HasLoudSound()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2microphone_hayPocoSonido'] = function(block) {
  ensureStbV2MicrophoneStateHelpers();
  return ['stbV2HasLowSound()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2microphone_sonidoCumple'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2MicrophoneSoundLevelHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '50';
  return ['stbV2LocalCompareFloat(stbV2ReadSoundLevelPercent(), String("' + condition + '"), ' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2microphone_esperarHastaSonido'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2MicrophoneSoundLevelHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '50';
  var code = 'while (!stbV2LocalCompareFloat(stbV2ReadSoundLevelPercent(), String("' + condition + '"), ' + value + ')) {\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2microphone_mientrasSonido'] = function(block) {
  ensureStbV2LocalUtilsRuntime();
  ensureStbV2MicrophoneSoundLevelHelper();
  var condition = block.getFieldValue('CONDITION') || 'GT';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '50';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = 'while (stbV2LocalCompareFloat(stbV2ReadSoundLevelPercent(), String("' + condition + '"), ' + value + ')) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2bluetooth_iniciarBluetooth'] = function(block) {
  ensureStbV2BluetoothBase();
  var baud = Blockly.Arduino.valueToCode(block, 'BAUD', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '9600';
  return 'stbV2BluetoothBegin(static_cast<unsigned long>(' + baud + '));\n';
};

Blockly.Arduino['stbv2bluetooth_cerrarBluetooth'] = function(block) {
  ensureStbV2BluetoothBase();
  return 'stbV2BluetoothEnd();\n';
};

Blockly.Arduino['stbv2bluetooth_bluetoothIniciado'] = function(block) {
  ensureStbV2BluetoothBase();
  return ['stbV2BluetoothStarted()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2bluetooth_hayDatosBluetooth'] = function(block) {
  ensureStbV2BluetoothBase();
  return ['stbV2BluetoothHasData()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2bluetooth_bytesBluetoothDisponibles'] = function(block) {
  ensureStbV2BluetoothBase();
  return ['stbV2BluetoothAvailable()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2bluetooth_enviarTextoBluetooth'] = function(block) {
  ensureStbV2BluetoothPrintHelpers();
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_NONE) || 'String("")';
  return 'stbV2BluetoothPrint(String(' + text + '));\n';
};

Blockly.Arduino['stbv2bluetooth_enviarLineaBluetooth'] = function(block) {
  ensureStbV2BluetoothPrintHelpers();
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_NONE) || 'String("")';
  return 'stbV2BluetoothPrintLine(String(' + text + '));\n';
};

Blockly.Arduino['stbv2bluetooth_enviarNumeroBluetooth'] = function(block) {
  ensureStbV2BluetoothPrintHelpers();
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_NONE) || '0';
  return 'stbV2BluetoothPrint(String(' + value + '));\n';
};

Blockly.Arduino['stbv2bluetooth_enviarByteBluetooth'] = function(block) {
  ensureStbV2BluetoothPrintHelpers();
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_NONE) || '0';
  return 'stbV2BluetoothWriteByte(static_cast<uint8_t>(' + value + '));\n';
};

Blockly.Arduino['stbv2bluetooth_leerByteBluetooth'] = function(block) {
  ensureStbV2BluetoothReadHelpers();
  return ['stbV2BluetoothReadByte()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2bluetooth_leerTextoBluetooth'] = function(block) {
  ensureStbV2BluetoothReadHelpers();
  return ['stbV2BluetoothReadString()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2bluetooth_leerLineaBluetooth'] = function(block) {
  ensureStbV2BluetoothReadHelpers();
  return ['stbV2BluetoothReadLine()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2bluetooth_limpiarBufferBluetooth'] = function(block) {
  ensureStbV2BluetoothReadHelpers();
  return 'stbV2BluetoothClearBuffer();\n';
};

Blockly.Arduino['stbv2bluetooth_esperarHastaDatoBluetooth'] = function(block) {
  ensureStbV2BluetoothBase();
  var code = 'while (!stbV2BluetoothHasData()) {\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2bluetooth_mientrasHayaDatosBluetooth'] = function(block) {
  ensureStbV2BluetoothBase();
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = 'while (stbV2BluetoothHasData()) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2matrix_iniciarMatrizLed'] = function(block) {
  ensureStbV2MatrixBase();
  return 'stbV2MatrixInit();\n';
};

Blockly.Arduino['stbv2matrix_encenderMatrizLed'] = function(block) {
  ensureStbV2MatrixEnableHelper();
  return 'stbV2MatrixSetEnabled(true);\n';
};

Blockly.Arduino['stbv2matrix_apagarMatrizLed'] = function(block) {
  ensureStbV2MatrixEnableHelper();
  return 'stbV2MatrixSetEnabled(false);\n';
};

Blockly.Arduino['stbv2matrix_brilloMatrizLed'] = function(block) {
  ensureStbV2MatrixIntensityHelper();
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '8';
  return 'stbV2MatrixSetIntensity(' + value + ');\n';
};

Blockly.Arduino['stbv2matrix_limpiarMatrizLed'] = function(block) {
  ensureStbV2MatrixClearHelper();
  return 'stbV2MatrixClear();\n';
};

Blockly.Arduino['stbv2matrix_llenarMatrizLed'] = function(block) {
  ensureStbV2MatrixFillHelper();
  var state = block.getFieldValue('STATE') || 'ON';
  return 'stbV2MatrixFill(' + (state === 'ON' ? 'true' : 'false') + ');\n';
};

Blockly.Arduino['stbv2matrix_ponerPixelMatrizLed'] = function(block) {
  ensureStbV2MatrixPixelHelpers();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var state = block.getFieldValue('STATE') || 'ON';
  return 'stbV2MatrixSetPixel(' + x + ', ' + y + ', ' + (state === 'ON' ? 'true' : 'false') + ');\n';
};

Blockly.Arduino['stbv2matrix_alternarPixelMatrizLed'] = function(block) {
  ensureStbV2MatrixPixelHelpers();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return 'stbV2MatrixTogglePixel(' + x + ', ' + y + ');\n';
};

Blockly.Arduino['stbv2matrix_pixelMatrizLedEncendido'] = function(block) {
  ensureStbV2MatrixPixelHelpers();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return ['stbV2MatrixGetPixel(' + x + ', ' + y + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2matrix_dibujarFilaMatrizLed'] = function(block) {
  ensureStbV2MatrixPatternHelpers();
  var row = Blockly.Arduino.valueToCode(block, 'ROW', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '255';
  return 'stbV2MatrixSetRowPattern(' + row + ', static_cast<uint8_t>(' + value + '));\n';
};

Blockly.Arduino['stbv2matrix_dibujarColumnaMatrizLed'] = function(block) {
  ensureStbV2MatrixPatternHelpers();
  var col = Blockly.Arduino.valueToCode(block, 'COL', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '255';
  return 'stbV2MatrixSetColumnPattern(' + col + ', static_cast<uint8_t>(' + value + '));\n';
};

Blockly.Arduino['stbv2matrix_mostrarPatronMatrizLed'] = function(block) {
  ensureStbV2MatrixPatternHelpers();
  var args = [];
  for (var i = 0; i < 8; i++) {
    args.push(Blockly.Arduino.valueToCode(block, 'R' + i, Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0');
  }
  return 'stbV2MatrixShowPattern(' + args.map(function(v) { return 'static_cast<uint8_t>(' + v + ')'; }).join(', ') + ');\n';
};

Blockly.Arduino['stbv2matrix_desplazarMatrizLed'] = function(block) {
  ensureStbV2MatrixShiftHelper();
  var dir = block.getFieldValue('DIR') || 'LEFT';
  return 'stbV2MatrixShift(String("' + dir + '"));\n';
};

Blockly.Arduino['stbv2matrix_mostrarCaracterMatrizLed'] = function(block) {
  ensureStbV2MatrixTextHelpers();
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_NONE) || 'String("A")';
  return 'stbV2MatrixShowChar(String(' + text + '));\n';
};

Blockly.Arduino['stbv2matrix_mostrarLetraMatrizLed'] = function(block) {
  ensureStbV2MatrixTextHelpers();
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_NONE) || 'String("A")';
  return 'stbV2MatrixShowChar(String(' + text + '));\n';
};

Blockly.Arduino['stbv2matrix_mostrarNumeroMatrizLed'] = function(block) {
  ensureStbV2MatrixTextHelpers();
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_NONE) || '0';
  return 'stbV2MatrixShowNumber(' + value + ');\n';
};

Blockly.Arduino['stbv2matrix_mostrarTextoMatrizLed'] = function(block) {
  ensureStbV2MatrixTextHelpers();
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_NONE) || 'String("HOLA")';
  var time = Blockly.Arduino.valueToCode(block, 'TIME', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '300';
  return 'stbV2MatrixShowText(String(' + text + '), static_cast<unsigned long>(' + time + '));\n';
};

Blockly.Arduino['stbv2oled_iniciarPantallaOled'] = function(block) {
  ensureStbV2OledInitHelper();
  ensureStbV2BootUiControlBase();
  var addr = block.getFieldValue('ADDR') || '0x3C';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledInit(' + addr + ');\n';
};

Blockly.Arduino['stbv2oled_limpiarPantallaOled'] = function(block) {
  ensureStbV2OledClearHelper();
  ensureStbV2BootUiControlBase();
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledClear();\n';
};

Blockly.Arduino['stbv2oled_actualizarPantallaOled'] = function(block) {
  ensureStbV2OledRefreshHelper();
  ensureStbV2BootUiControlBase();
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledRefresh();\n';
};

Blockly.Arduino['stbv2oled_establecerCursorOled'] = function(block) {
  ensureStbV2OledCursorHelper();
  ensureStbV2BootUiControlBase();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledSetCursor(' + x + ', ' + y + ');\n';
};

Blockly.Arduino['stbv2oled_configurarTextoOled'] = function(block) {
  ensureStbV2OledTextStyleHelper();
  ensureStbV2BootUiControlBase();
  var size = Blockly.Arduino.valueToCode(block, 'SIZE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  var bgColor = block.getFieldValue('BGCOLOR') || 'SSD1306_BLACK';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledSetTextStyle(' + size + ', ' + color + ', ' + bgColor + ');\n';
};

Blockly.Arduino['stbv2oled_imprimirOled'] = function(block) {
  ensureStbV2OledPrintHelper();
  ensureStbV2BootUiControlBase();
  var data = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_NONE) || '"Hola"';
  var eol = block.getFieldValue('EOL') || 'PRINT';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledPrint(String(' + data + '), ' + (eol === 'PRINTLN' ? 'true' : 'false') + ');\n';
};

Blockly.Arduino['stbv2oled_mostrarTextoOled'] = function(block) {
  ensureStbV2OledDrawTextHelper();
  ensureStbV2BootUiControlBase();
  var data = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_NONE) || '"Hola"';
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledDrawTextAt(' + x + ', ' + y + ', String(' + data + '));\n';
};

Blockly.Arduino['stbv2oled_dibujarPixelOled'] = function(block) {
  ensureStbV2OledDrawPixelHelper();
  ensureStbV2BootUiControlBase();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledDrawPixel(' + x + ', ' + y + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2oled_dibujarLineaOled'] = function(block) {
  ensureStbV2OledDrawLineHelper();
  ensureStbV2BootUiControlBase();
  var x0 = Blockly.Arduino.valueToCode(block, 'X0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y0 = Blockly.Arduino.valueToCode(block, 'Y0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var x1 = Blockly.Arduino.valueToCode(block, 'X1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '127';
  var y1 = Blockly.Arduino.valueToCode(block, 'Y1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '63';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledDrawLine(' + x0 + ', ' + y0 + ', ' + x1 + ', ' + y1 + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2oled_dibujarRectanguloOled'] = function(block) {
  ensureStbV2OledDrawRectHelper();
  ensureStbV2BootUiControlBase();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var w = Blockly.Arduino.valueToCode(block, 'W', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '20';
  var h = Blockly.Arduino.valueToCode(block, 'H', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledDrawRect(' + x + ', ' + y + ', ' + w + ', ' + h + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2oled_rellenarRectanguloOled'] = function(block) {
  ensureStbV2OledFillRectHelper();
  ensureStbV2BootUiControlBase();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var w = Blockly.Arduino.valueToCode(block, 'W', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '20';
  var h = Blockly.Arduino.valueToCode(block, 'H', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledFillRect(' + x + ', ' + y + ', ' + w + ', ' + h + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2oled_dibujarCirculoOled'] = function(block) {
  ensureStbV2OledDrawCircleHelper();
  ensureStbV2BootUiControlBase();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '64';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '32';
  var r = Blockly.Arduino.valueToCode(block, 'R', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledDrawCircle(' + x + ', ' + y + ', ' + r + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2oled_rellenarCirculoOled'] = function(block) {
  ensureStbV2OledFillCircleHelper();
  ensureStbV2BootUiControlBase();
  var x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '64';
  var y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '32';
  var r = Blockly.Arduino.valueToCode(block, 'R', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledFillCircle(' + x + ', ' + y + ', ' + r + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2oled_dibujarTrianguloOled'] = function(block) {
  ensureStbV2OledDrawTriangleHelper();
  ensureStbV2BootUiControlBase();
  var x0 = Blockly.Arduino.valueToCode(block, 'X0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var y0 = Blockly.Arduino.valueToCode(block, 'Y0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var x1 = Blockly.Arduino.valueToCode(block, 'X1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '30';
  var y1 = Blockly.Arduino.valueToCode(block, 'Y1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var x2 = Blockly.Arduino.valueToCode(block, 'X2', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '20';
  var y2 = Blockly.Arduino.valueToCode(block, 'Y2', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '30';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledDrawTriangle(' + x0 + ', ' + y0 + ', ' + x1 + ', ' + y1 + ', ' + x2 + ', ' + y2 + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2oled_rellenarTrianguloOled'] = function(block) {
  ensureStbV2OledFillTriangleHelper();
  ensureStbV2BootUiControlBase();
  var x0 = Blockly.Arduino.valueToCode(block, 'X0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var y0 = Blockly.Arduino.valueToCode(block, 'Y0', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var x1 = Blockly.Arduino.valueToCode(block, 'X1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '30';
  var y1 = Blockly.Arduino.valueToCode(block, 'Y1', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  var x2 = Blockly.Arduino.valueToCode(block, 'X2', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '20';
  var y2 = Blockly.Arduino.valueToCode(block, 'Y2', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '30';
  var color = block.getFieldValue('COLOR') || 'SSD1306_WHITE';
  return 'stbV2BootUiDisable();\n' +
    'stbV2OledFillTriangle(' + x0 + ', ' + y0 + ', ' + x1 + ', ' + y1 + ', ' + x2 + ', ' + y2 + ', ' + color + ');\n';
};

Blockly.Arduino['stbv2buttons_leerBoton'] = function(block) {
  ensureStbV2ButtonsReadHelper();
  ensureStbV2BootUiDisableModeButtonsSetup();
  var button = block.getFieldValue('BUTTON') || 'B1';
  return ['(stbV2ReadButton(String("' + button + '")) ? 1 : 0)', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2buttons_botonPresionado'] = function(block) {
  ensureStbV2ButtonsReadHelper();
  ensureStbV2BootUiDisableModeButtonsSetup();
  var button = block.getFieldValue('BUTTON') || 'B1';
  return ['stbV2ReadButton(String("' + button + '"))', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2buttons_esperarHastaBotonPresionado'] = function(block) {
  ensureStbV2ButtonsReadHelper();
  ensureStbV2BootUiDisableModeButtonsSetup();
  var button = block.getFieldValue('BUTTON') || 'B1';
  var code = 'while (!stbV2ReadButton(String("' + button + '"))) {\n';
  code += Blockly.Arduino.INDENT + 'stbV2ButtonsTick();\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2buttons_mientrasBotonPresionado'] = function(block) {
  ensureStbV2ButtonsReadHelper();
  ensureStbV2BootUiDisableModeButtonsSetup();
  var button = block.getFieldValue('BUTTON') || 'B1';
  var branch = Blockly.Arduino.statementToCode(block, 'SUBSTACK');
  branch = Blockly.Arduino.addLoopTrap(branch, block.id);
  var code = 'while (stbV2ReadButton(String("' + button + '"))) {\n';
  code += branch;
  code += Blockly.Arduino.INDENT + 'stbV2ButtonsTick();\n';
  code += Blockly.Arduino.INDENT + 'repeat();\n';
  code += '}\n';
  return code;
};

Blockly.Arduino['stbv2buttons_contadorBoton'] = function(block) {
  ensureStbV2ButtonsCountHelper();
  ensureStbV2BootUiDisableModeButtonsSetup();
  var button = block.getFieldValue('BUTTON') || 'B1';
  return ['stbV2GetButtonCount(String("' + button + '"))', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['stbv2buttons_reiniciarContadorBoton'] = function(block) {
  ensureStbV2ButtonsResetHelper();
  ensureStbV2BootUiDisableModeButtonsSetup();
  var button = block.getFieldValue('BUTTON') || 'B1';
  return 'stbV2ResetButtonCount(String("' + button + '"));\n';
};

// ========== Arrays Generators ==========

function ensureArraysRuntime() {
  if (Blockly.Arduino.definitions_['arrays_runtime']) return;
  Blockly.Arduino.definitions_['arrays_runtime'] = [
    '// Simple dynamic array template for Arduino',
    'template<typename T>',
    'class SimpleArray {',
    'private:',
    '  T* data;',
    '  int capacity;',
    '  int count;',
    '  void resize(int newCap) {',
    '    T* newData = new T[newCap];',
    '    for (int i = 0; i < count; i++) newData[i] = data[i];',
    '    delete[] data;',
    '    data = newData;',
    '    capacity = newCap;',
    '  }',
    'public:',
    '  SimpleArray(int cap = 10) : capacity(cap), count(0) { data = new T[capacity]; }',
    '  ~SimpleArray() { delete[] data; }',
    '  int length() { return count; }',
    '  int size() { return count; }',
    '  T get(int index) { if (index >= 0 && index < count) return data[index]; return T(); }',
    '  void set(int index, T value) { if (index >= 0 && index < count) data[index] = value; }',
    '  void push(T value) { if (count >= capacity) resize(capacity * 2); data[count++] = value; }',
    '  T pop() { if (count > 0) return data[--count]; return T(); }',
    '  void insert(int index, T value) {',
    '    if (index < 0 || index > count) return;',
    '    if (count >= capacity) resize(capacity * 2);',
    '    for (int i = count; i > index; i--) data[i] = data[i-1];',
    '    data[index] = value;',
    '    count++;',
    '  }',
    '  void remove(int index) {',
    '    if (index < 0 || index >= count) return;',
    '    for (int i = index; i < count - 1; i++) data[i] = data[i+1];',
    '    count--;',
    '  }',
    '  int indexOf(T value) {',
    '    for (int i = 0; i < count; i++) if (data[i] == value) return i;',
    '    return -1;',
    '  }',
    '  bool contains(T value) { return indexOf(value) != -1; }',
    '  void clear() { count = 0; }',
    '  void reverse() {',
    '    for (int i = 0; i < count / 2; i++) {',
    '      T temp = data[i];',
    '      data[i] = data[count - 1 - i];',
    '      data[count - 1 - i] = temp;',
    '    }',
    '  }',
    '};'
  ].join('\n');
}

Blockly.Arduino['arduino_arrays_arrayDeclare'] = function(block) {
  ensureArraysRuntime();
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var type = block.getFieldValue('TYPE') || 'int';
  var size = Blockly.Arduino.valueToCode(block, 'SIZE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  Blockly.Arduino.definitions_['array_' + name] = 'SimpleArray<' + type + '> ' + name + '(' + size + ');';
  return '';
};

Blockly.Arduino['arduino_arrays_arrayDeclareWithValues'] = function(block) {
  ensureArraysRuntime();
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var type = block.getFieldValue('TYPE') || 'int';
  var values = Blockly.Arduino.valueToCode(block, 'VALUES', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '';
  Blockly.Arduino.definitions_['array_' + name] = 'SimpleArray<' + type + '> ' + name + '(10);';
  // Parse values string and push each one
  var code = '';
  if (values) {
    var cleanValues = values.replace(/^["']|["']$/g, '');
    var valueList = cleanValues.split(',');
    for (var i = 0; i < valueList.length; i++) {
      var val = valueList[i].trim();
      if (val) {
        code += name + '.push(' + val + ');\n';
      }
    }
  }
  return code;
};

Blockly.Arduino['arduino_arrays_arrayGet'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return [name + '.get(' + index + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_arrays_arraySet'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return name + '.set(' + index + ', ' + value + ');\n';
};

Blockly.Arduino['arduino_arrays_arrayLength'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  return [name + '.length()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_arrays_arrayPush'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return name + '.push(' + value + ');\n';
};

Blockly.Arduino['arduino_arrays_arrayPop'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  return [name + '.pop()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_arrays_arrayInsert'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return name + '.insert(' + index + ', ' + value + ');\n';
};

Blockly.Arduino['arduino_arrays_arrayRemove'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return name + '.remove(' + index + ');\n';
};

Blockly.Arduino['arduino_arrays_arrayIndexOf'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return [name + '.indexOf(' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_arrays_arrayContains'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  return [name + '.contains(' + value + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_arrays_arrayClear'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  return name + '.clear();\n';
};

Blockly.Arduino['arduino_arrays_arrayReverse'] = function(block) {
  var name = block.getFieldValue('NAME') || 'miArreglo';
  return name + '.reverse();\n';
};
Blockly.Arduino['arduino_advanced_eepromWrite'] = function(block) {
  var addr = Blockly.Arduino.valueToCode(block, 'ADDR', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var val = Blockly.Arduino.valueToCode(block, 'VAL', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  Blockly.Arduino.includes_['include_eeprom'] = '#include <EEPROM.h>';
  return 'EEPROM.write(' + addr + ', ' + val + ');\n';
};

Blockly.Arduino['arduino_advanced_eepromRead'] = function(block) {
  var addr = Blockly.Arduino.valueToCode(block, 'ADDR', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';

  Blockly.Arduino.includes_['include_eeprom'] = '#include <EEPROM.h>';
  var code = 'EEPROM.read(' + addr + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_advanced_watchdogEnable'] = function(block) {
  var time = block.getFieldValue('TIME') || 'WDTO_8S';

  Blockly.Arduino.includes_['include_wdt'] = '#include <avr/wdt.h>';
  return 'wdt_enable(' + time + ');\n';
};

Blockly.Arduino['arduino_advanced_watchdogReset'] = function() {
  Blockly.Arduino.includes_['include_wdt'] = '#include <avr/wdt.h>';
  return 'wdt_reset();\n';
};

Blockly.Arduino['arduino_advanced_getMicros'] = function() {
  return ['micros()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_advanced_delayMicros'] = function(block) {
  var val = Blockly.Arduino.valueToCode(block, 'VAL', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '100';
  return 'delayMicroseconds(' + val + ');\n';
};

Blockly.Arduino['arduino_advanced_setAnalogReference'] = function(block) {
  var ref = block.getFieldValue('REF') || 'DEFAULT';
  return 'analogReference(' + ref + ');\n';
};

Blockly.Arduino['arduino_advanced_softwareReset'] = function() {
  return 'asm volatile ("  jmp 0");\n';
};

Blockly.Arduino['arduino_data_bitwiseOp'] = function(block) {
  var op = block.getFieldValue('OP') || '&';
  var a = Blockly.Arduino.valueToCode(block, 'A', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var b = Blockly.Arduino.valueToCode(block, 'B', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var code = '(' + a + ' ' + op + ' ' + b + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_data_bitwiseNot'] = function(block) {
  var a = Blockly.Arduino.valueToCode(block, 'A', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '0';
  var code = '(~' + a + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};


Blockly.Arduino["arduino_advanced_attachInterrupt"] = function(block) {
  var pin = block.getFieldValue("PIN") || "2";
  var mode = block.getFieldValue("MODE") || "RISING";
  var func = block.getFieldValue("FUNC") || "miFuncion";
  return "attachInterrupt(digitalPinToInterrupt(" + pin + "), " + func + ", " + mode + ");\n";
};

Blockly.Arduino["arduino_advanced_detachInterrupt"] = function(block) {
  var pin = block.getFieldValue("PIN") || "2";
  return "detachInterrupt(digitalPinToInterrupt(" + pin + "));\n";
};

Blockly.Arduino["arduino_advanced_pulseIn"] = function(block) {
  var pin = block.getFieldValue("PIN") || "7";
  var type = block.getFieldValue("TYPE") || "HIGH";
  return ["pulseIn(" + pin + ", " + type + ")", Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino["arduino_advanced_shiftOut"] = function(block) {
  var data = block.getFieldValue("DATA") || "11";
  var clock = block.getFieldValue("CLOCK") || "12";
  var order = block.getFieldValue("ORDER") || "MSBFIRST";
  var val = Blockly.Arduino.valueToCode(block, "VAL", Blockly.Arduino.ORDER_UNARY_POSTFIX) || "0";
  return "shiftOut(" + data + ", " + clock + ", " + order + ", " + val + ");\n";
};

Blockly.Arduino["arduino_advanced_controlBreak"] = function() {
  return "break;\n";
};


Blockly.Arduino["arduino_advanced_controlSwitch"] = function(block) {
  var val = Blockly.Arduino.valueToCode(block, "VAL", Blockly.Arduino.ORDER_ATOMIC) || "0";
  var branch = Blockly.Arduino.statementToCode(block, "SUBSTACK");
  return "switch (" + val + ") {\n" + branch + "}\n";
};

Blockly.Arduino["arduino_advanced_controlCase"] = function(block) {
  var val = Blockly.Arduino.valueToCode(block, "VAL", Blockly.Arduino.ORDER_ATOMIC) || "0";
  var branch = Blockly.Arduino.statementToCode(block, "SUBSTACK");
  return "case " + val + ":\n" + branch + "  break;\n";
};

Blockly.Arduino["arduino_advanced_controlDefault"] = function(block) {
  var branch = Blockly.Arduino.statementToCode(block, "SUBSTACK");
  return "default:\n" + branch + "  break;\n";
};


function resolveAdvancedRawCode(block, fallback) {
  var fieldCode = typeof block.getFieldValue === "function" ? block.getFieldValue("CODE") : "";
  if (typeof fieldCode === "string" && fieldCode !== "") {
    return {code: fieldCode, source: "field"};
  }

  var inputBlock = typeof block.getInputTargetBlock === "function" ? block.getInputTargetBlock("CODE") : null;
  if (inputBlock) {
    if (inputBlock.type === "text" || inputBlock.type === "text_multiline") {
      var textCode = inputBlock.getFieldValue("TEXT") || fallback;
      return {code: textCode, source: "text-input"};
    }
    if (inputBlock.type === "math_number") {
      var numberCode = inputBlock.getFieldValue("NUM") || fallback;
      return {code: numberCode, source: "number-input"};
    }
    var generatedCode = Blockly.Arduino.valueToCode(block, "CODE", Blockly.Arduino.ORDER_NONE) || fallback;
    return {code: generatedCode, source: "generated-input"};
  }

  return {code: fallback, source: "fallback"};
}

Blockly.Arduino["arduino_advanced_rawCode"] = function(block) {
  var resolved = resolveAdvancedRawCode(block, "");
  return resolved.code + "\n";
};

Blockly.Arduino["arduino_advanced_rawReporter"] = function(block) {
  var resolved = resolveAdvancedRawCode(block, "0");
  return [resolved.code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino["arduino_advanced_rawDefinition"] = function(block) {
  var resolved = resolveAdvancedRawCode(block, "");
  var id = resolved.code.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 20);
  Blockly.Arduino.definitions_["raw_" + id] = resolved.code;
  return "";
};

Blockly.Arduino["arduino_advanced_serialAvailable"] = function() {
  return ["Serial.available() > 0", Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino["arduino_advanced_serialReadStringUntil"] = function(block) {
  var char = block.getFieldValue("CHAR") || "\\n";
  return ["Serial.readStringUntil(\"" + char + "\")", Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino["arduino_advanced_serialFlush"] = function() {
  return "Serial.flush();\n";
};

Blockly.Arduino["arduino_advanced_powerSleep"] = function(block) {
  var mode = block.getFieldValue("MODE") || "SLEEP_MODE_PWR_DOWN";
  Blockly.Arduino.includes_["include_sleep"] = "#include <avr/sleep.h>";
  return "set_sleep_mode(" + mode + ");\nsleep_mode();\n";
};


Blockly.Arduino["arduino_advanced_pro_rawCode"] = Blockly.Arduino["arduino_advanced_rawCode"];
Blockly.Arduino["arduino_advanced_pro_rawReporter"] = Blockly.Arduino["arduino_advanced_rawReporter"];
Blockly.Arduino["arduino_advanced_pro_rawDefinition"] = Blockly.Arduino["arduino_advanced_rawDefinition"];
Blockly.Arduino["arduino_advanced_pro_serialReadStringUntil"] = Blockly.Arduino["arduino_advanced_serialReadStringUntil"];
Blockly.Arduino["arduino_advanced_pro_serialFlush"] = Blockly.Arduino["arduino_advanced_serialFlush"];
Blockly.Arduino["arduino_advanced_pro_powerSleep"] = Blockly.Arduino["arduino_advanced_powerSleep"];

Blockly.Arduino["advanced_rawCode"] = Blockly.Arduino["arduino_advanced_rawCode"];
Blockly.Arduino["advanced_rawReporter"] = Blockly.Arduino["arduino_advanced_rawReporter"];
Blockly.Arduino["advanced_rawDefinition"] = Blockly.Arduino["arduino_advanced_rawDefinition"];
Blockly.Arduino["advanced_serialReadStringUntil"] = Blockly.Arduino["arduino_advanced_serialReadStringUntil"];
Blockly.Arduino["advanced_serialFlush"] = Blockly.Arduino["arduino_advanced_serialFlush"];
Blockly.Arduino["advanced_powerSleep"] = Blockly.Arduino["arduino_advanced_powerSleep"];
Blockly.Arduino["advanced_controlSwitch"] = Blockly.Arduino["arduino_advanced_controlSwitch"];
Blockly.Arduino["advanced_controlCase"] = Blockly.Arduino["arduino_advanced_controlCase"];
Blockly.Arduino["advanced_controlDefault"] = Blockly.Arduino["arduino_advanced_controlDefault"];

["arduinoUno", "arduinoMega2560", "stBoardExtension", "stbBoardV2"].forEach(deviceId => {
  Blockly.Arduino[deviceId + "_rawCode"] = Blockly.Arduino["arduino_advanced_rawCode"];
  Blockly.Arduino[deviceId + "_rawReporter"] = Blockly.Arduino["arduino_advanced_rawReporter"];
  Blockly.Arduino[deviceId + "_rawDefinition"] = Blockly.Arduino["arduino_advanced_rawDefinition"];
});

// Mapeo universal con prefijo pro_
["rawCode", "rawReporter", "rawDefinition", "serialReadStringUntil", "serialFlush", "powerSleep"].forEach(op => {
  const func = Blockly.Arduino["arduino_advanced_" + op];
  if (func) {
    Blockly.Arduino["arduinoUno_pro_" + op] = func;
    Blockly.Arduino["arduinoMega2560_pro_" + op] = func;
    Blockly.Arduino["stBoardExtension_pro_" + op] = func;
    Blockly.Arduino["stbBoardV2_pro_" + op] = func;
  }
});

// ============================================================================
// I2C COMMUNICATION BLOCKS
// ============================================================================

Blockly.Arduino['arduino_comm_i2cBegin'] = function(block) {
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  Blockly.Arduino.setups_['setup_wire_begin'] = 'Wire.begin();';
  return '';
};

Blockly.Arduino['arduino_comm_i2cSetClock'] = function(block) {
  var speed = block.getFieldValue('SPEED') || '100000';
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.setClock(' + speed + ');\n';
  return code;
};

Blockly.Arduino['arduino_comm_i2cBeginTransmission'] = function(block) {
  var addr = Blockly.Arduino.valueToCode(block, 'ADDR', Blockly.Arduino.ORDER_ATOMIC) || '0x3C';
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.beginTransmission(' + addr + ');\n';
  return code;
};

Blockly.Arduino['arduino_comm_i2cWriteByte'] = function(block) {
  var data = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_ATOMIC) || '0';
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.write((uint8_t)(' + data + '));\n';
  return code;
};

Blockly.Arduino['arduino_comm_i2cWriteString'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.print(' + text + ');\n';
  return code;
};

Blockly.Arduino['arduino_comm_i2cEndTransmission'] = function(block) {
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.endTransmission()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_comm_i2cRequestFrom'] = function(block) {
  var count = Blockly.Arduino.valueToCode(block, 'COUNT', Blockly.Arduino.ORDER_ATOMIC) || '1';
  var addr = Blockly.Arduino.valueToCode(block, 'ADDR', Blockly.Arduino.ORDER_ATOMIC) || '0x68';
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.requestFrom((uint8_t)(' + addr + '), (uint8_t)(' + count + '));\n';
  return code;
};

Blockly.Arduino['arduino_comm_i2cAvailable'] = function(block) {
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.available()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_comm_i2cRead'] = function(block) {
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  var code = 'Wire.read()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_comm_i2cScan'] = function(block) {
  Blockly.Arduino.includes_['include_wire'] = '#include <Wire.h>';
  Blockly.Arduino.definitions_['def_i2c_scan'] = [
    'void scanI2CDevices() {',
    '  Serial.println("Escaneando I2C...");',
    '  byte count = 0;',
    '  for (byte addr = 1; addr < 127; addr++) {',
    '    Wire.beginTransmission(addr);',
    '    if (Wire.endTransmission() == 0) {',
    '      Serial.print("Dispositivo encontrado: 0x");',
    '      if (addr < 16) Serial.print("0");',
    '      Serial.println(addr, HEX);',
    '      count++;',
    '    }',
    '  }',
    '  Serial.print("Total dispositivos: ");',
    '  Serial.println(count);',
    '}'
  ].join('\n');
  return 'scanI2CDevices();\n';
};

// ============================================================================
// SPI COMMUNICATION BLOCKS
// ============================================================================

Blockly.Arduino['arduino_comm_spiBegin'] = function(block) {
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  Blockly.Arduino.setups_['setup_spi_begin'] = 'SPI.begin();';
  return '';
};

Blockly.Arduino['arduino_comm_spiSettings'] = function(block) {
  var speed = Blockly.Arduino.valueToCode(block, 'SPEED', Blockly.Arduino.ORDER_ATOMIC) || '4000000';
  var order = block.getFieldValue('ORDER') || 'MSBFIRST';
  var mode = block.getFieldValue('MODE') || 'SPI_MODE0';
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  Blockly.Arduino.definitions_['def_spi_settings'] =
    'SPISettings spiSettings(' + speed + ', ' + order + ', ' + mode + ');';
  return '';
};

Blockly.Arduino['arduino_comm_spiBeginTransaction'] = function(block) {
  var pin = block.getFieldValue('PIN') || '10';
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  Blockly.Arduino.setups_['setup_spi_cs_' + pin] = 'pinMode(' + pin + ', OUTPUT);\n' +
    'digitalWrite(' + pin + ', HIGH);';
  // Ensure spiSettings exists
  if (!Blockly.Arduino.definitions_['def_spi_settings']) {
    Blockly.Arduino.definitions_['def_spi_settings'] =
      'SPISettings spiSettings(4000000, MSBFIRST, SPI_MODE0);';
  }
  var code = 'SPI.beginTransaction(spiSettings);\n';
  code += 'digitalWrite(' + pin + ', LOW);\n';
  return code;
};

Blockly.Arduino['arduino_comm_spiTransfer'] = function(block) {
  var data = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_ATOMIC) || '0';
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  var code = 'SPI.transfer(' + data + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_comm_spiTransferArray'] = function(block) {
  var name = Blockly.Arduino.valueToCode(block, 'NAME', Blockly.Arduino.ORDER_ATOMIC) || 'datos';
  // Remove quotes if present
  name = name.replace(/^["']|["']$/g, '');
  var size = Blockly.Arduino.valueToCode(block, 'SIZE', Blockly.Arduino.ORDER_ATOMIC) || '8';
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  Blockly.Arduino.definitions_['def_spi_transfer_simple_array'] = [
    'template<typename T>',
    'void spiTransferSimpleArray(SimpleArray<T>& arr, size_t count) {',
    '  size_t limit = count;',
    '  if (limit > (size_t)arr.size()) limit = (size_t)arr.size();',
    '  for (size_t i = 0; i < limit; i++) {',
    '    SPI.transfer((uint8_t)arr.get((int)i));',
    '  }',
    '}'
  ].join('\n');
  var code = 'spiTransferSimpleArray(' + name + ', ' + size + ');\n';
  return code;
};

Blockly.Arduino['arduino_comm_spiEndTransaction'] = function(block) {
  var pin = block.getFieldValue('PIN') || '10';
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  var code = 'SPI.endTransaction();\n';
  code += 'digitalWrite(' + pin + ', HIGH);\n';
  return code;
};

Blockly.Arduino['arduino_comm_spiEnd'] = function(block) {
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  return 'SPI.end();\n';
};

// ============================================================================
// ALIAS MAPPINGS FOR COMMUNICATION BLOCKS
// ============================================================================

const ARDUINO_EXTRA_CATEGORY_DEVICE_IDS = [
  "arduinoUno",
  "arduinoMega2560",
  "arduinoLeonardo",
  "arduinoEsp8266",
  "arduinoEsp32",
  "arduinoEsp32S3",
  "arduinoK210",
  "arduinoRaspberryPiPico",
  "arduinoRaspberryPiPicoW",
  "arduinoRaspberryPiPico2",
  "arduinoRaspberryPiPico2W",
  "arduinoUnoR4Minima",
  "arduinoUnoR4Wifi",
  "stBoardExtension",
  "stbBoardV2"
];

// Map to different device prefixes
ARDUINO_EXTRA_CATEGORY_DEVICE_IDS.forEach(deviceId => {
  // I2C
  Blockly.Arduino[deviceId + "_comm_i2cBegin"] = Blockly.Arduino["arduino_comm_i2cBegin"];
  Blockly.Arduino[deviceId + "_comm_i2cSetClock"] = Blockly.Arduino["arduino_comm_i2cSetClock"];
  Blockly.Arduino[deviceId + "_comm_i2cBeginTransmission"] = Blockly.Arduino["arduino_comm_i2cBeginTransmission"];
  Blockly.Arduino[deviceId + "_comm_i2cWriteByte"] = Blockly.Arduino["arduino_comm_i2cWriteByte"];
  Blockly.Arduino[deviceId + "_comm_i2cWriteString"] = Blockly.Arduino["arduino_comm_i2cWriteString"];
  Blockly.Arduino[deviceId + "_comm_i2cEndTransmission"] = Blockly.Arduino["arduino_comm_i2cEndTransmission"];
  Blockly.Arduino[deviceId + "_comm_i2cRequestFrom"] = Blockly.Arduino["arduino_comm_i2cRequestFrom"];
  Blockly.Arduino[deviceId + "_comm_i2cAvailable"] = Blockly.Arduino["arduino_comm_i2cAvailable"];
  Blockly.Arduino[deviceId + "_comm_i2cRead"] = Blockly.Arduino["arduino_comm_i2cRead"];
  Blockly.Arduino[deviceId + "_comm_i2cScan"] = Blockly.Arduino["arduino_comm_i2cScan"];
  // SPI
  Blockly.Arduino[deviceId + "_comm_spiBegin"] = Blockly.Arduino["arduino_comm_spiBegin"];
  Blockly.Arduino[deviceId + "_comm_spiSettings"] = Blockly.Arduino["arduino_comm_spiSettings"];
  Blockly.Arduino[deviceId + "_comm_spiBeginTransaction"] = Blockly.Arduino["arduino_comm_spiBeginTransaction"];
  Blockly.Arduino[deviceId + "_comm_spiTransfer"] = Blockly.Arduino["arduino_comm_spiTransfer"];
  Blockly.Arduino[deviceId + "_comm_spiTransferArray"] = Blockly.Arduino["arduino_comm_spiTransferArray"];
  Blockly.Arduino[deviceId + "_comm_spiEndTransaction"] = Blockly.Arduino["arduino_comm_spiEndTransaction"];
  Blockly.Arduino[deviceId + "_comm_spiEnd"] = Blockly.Arduino["arduino_comm_spiEnd"];
});

// ============================================================================
// MATH BLOCKS
// ============================================================================

Blockly.Arduino['arduino_math_mathPow'] = function(block) {
  var base = Blockly.Arduino.valueToCode(block, 'BASE', Blockly.Arduino.ORDER_ATOMIC) || '2';
  var exp = Blockly.Arduino.valueToCode(block, 'EXP', Blockly.Arduino.ORDER_ATOMIC) || '10';
  var code = 'pow(' + base + ', ' + exp + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathSqrt'] = function(block) {
  var num = Blockly.Arduino.valueToCode(block, 'NUM', Blockly.Arduino.ORDER_ATOMIC) || '16';
  var code = 'sqrt(' + num + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathAbs'] = function(block) {
  var num = Blockly.Arduino.valueToCode(block, 'NUM', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var code = 'abs(' + num + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathRound'] = function(block) {
  var mode = block.getFieldValue('MODE') || 'round';
  var num = Blockly.Arduino.valueToCode(block, 'NUM', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var code = mode + '(' + num + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathRoundDecimals'] = function(block) {
  var num = Blockly.Arduino.valueToCode(block, 'NUM', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var decimals = Blockly.Arduino.valueToCode(block, 'DECIMALS', Blockly.Arduino.ORDER_ATOMIC) || '2';
  Blockly.Arduino.definitions_['def_round_decimals'] = [
    'float roundToDecimals(float value, int decimals) {',
    '  float multiplier = pow(10.0, decimals);',
    '  return round(value * multiplier) / multiplier;',
    '}'
  ].join('\n');
  var code = 'roundToDecimals(' + num + ', ' + decimals + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathRandom'] = function(block) {
  var min = Blockly.Arduino.valueToCode(block, 'MIN', Blockly.Arduino.ORDER_ATOMIC) || '1';
  var max = Blockly.Arduino.valueToCode(block, 'MAX', Blockly.Arduino.ORDER_ATOMIC) || '100';
  var code = 'random(' + min + ', ' + max + ' + 1)';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathRandomSeed'] = function(block) {
  var seed = Blockly.Arduino.valueToCode(block, 'SEED', Blockly.Arduino.ORDER_ATOMIC) || '12345';
  return 'randomSeed(' + seed + ');\n';
};

Blockly.Arduino['arduino_math_mathRandomSeedAnalog'] = function(block) {
  var pin = block.getFieldValue('PIN') || 'A0';
  return 'randomSeed(analogRead(' + pin + '));\n';
};

Blockly.Arduino['arduino_math_mathArraySum'] = function(block) {
  var name = Blockly.Arduino.valueToCode(block, 'NAME', Blockly.Arduino.ORDER_ATOMIC) || 'miArray';
  name = name.replace(/^["']|["']$/g, '');
  Blockly.Arduino.definitions_['def_array_sum'] = [
    'template<typename T>',
    'T arraySum(SimpleArray<T>& arr) {',
    '  T sum = 0;',
    '  for (int i = 0; i < arr.size(); i++) {',
    '    sum += arr.get(i);',
    '  }',
    '  return sum;',
    '}'
  ].join('\n');
  var code = 'arraySum(' + name + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathArrayAverage'] = function(block) {
  var name = Blockly.Arduino.valueToCode(block, 'NAME', Blockly.Arduino.ORDER_ATOMIC) || 'miArray';
  name = name.replace(/^["']|["']$/g, '');
  Blockly.Arduino.definitions_['def_array_average'] = [
    'template<typename T>',
    'float arrayAverage(SimpleArray<T>& arr) {',
    '  if (arr.size() == 0) return 0;',
    '  T sum = 0;',
    '  for (int i = 0; i < arr.size(); i++) {',
    '    sum += arr.get(i);',
    '  }',
    '  return (float)sum / arr.size();',
    '}'
  ].join('\n');
  var code = 'arrayAverage(' + name + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathArrayMax'] = function(block) {
  var name = Blockly.Arduino.valueToCode(block, 'NAME', Blockly.Arduino.ORDER_ATOMIC) || 'miArray';
  name = name.replace(/^["']|["']$/g, '');
  Blockly.Arduino.definitions_['def_array_max'] = [
    'template<typename T>',
    'T arrayMax(SimpleArray<T>& arr) {',
    '  if (arr.size() == 0) return 0;',
    '  T maxVal = arr.get(0);',
    '  for (int i = 1; i < arr.size(); i++) {',
    '    if (arr.get(i) > maxVal) maxVal = arr.get(i);',
    '  }',
    '  return maxVal;',
    '}'
  ].join('\n');
  var code = 'arrayMax(' + name + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathArrayMin'] = function(block) {
  var name = Blockly.Arduino.valueToCode(block, 'NAME', Blockly.Arduino.ORDER_ATOMIC) || 'miArray';
  name = name.replace(/^["']|["']$/g, '');
  Blockly.Arduino.definitions_['def_array_min'] = [
    'template<typename T>',
    'T arrayMin(SimpleArray<T>& arr) {',
    '  if (arr.size() == 0) return 0;',
    '  T minVal = arr.get(0);',
    '  for (int i = 1; i < arr.size(); i++) {',
    '    if (arr.get(i) < minVal) minVal = arr.get(i);',
    '  }',
    '  return minVal;',
    '}'
  ].join('\n');
  var code = 'arrayMin(' + name + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_math_mathArraySort'] = function(block) {
  var name = Blockly.Arduino.valueToCode(block, 'NAME', Blockly.Arduino.ORDER_ATOMIC) || 'miArray';
  name = name.replace(/^["']|["']$/g, '');
  var order = block.getFieldValue('ORDER') || 'ASC';
  Blockly.Arduino.definitions_['def_array_sort'] = [
    'template<typename T>',
    'void arraySort(SimpleArray<T>& arr, bool ascending) {',
    '  for (int i = 0; i < arr.size() - 1; i++) {',
    '    for (int j = i + 1; j < arr.size(); j++) {',
    '      bool swap = ascending ? (arr.get(i) > arr.get(j)) : (arr.get(i) < arr.get(j));',
    '      if (swap) {',
    '        T temp = arr.get(i);',
    '        arr.set(i, arr.get(j));',
    '        arr.set(j, temp);',
    '      }',
    '    }',
    '  }',
    '}'
  ].join('\n');
  var ascending = order === 'ASC' ? 'true' : 'false';
  return 'arraySort(' + name + ', ' + ascending + ');\n';
};

// ============================================================================
// ALIAS MAPPINGS FOR MATH BLOCKS
// ============================================================================

ARDUINO_EXTRA_CATEGORY_DEVICE_IDS.forEach(deviceId => {
  Blockly.Arduino[deviceId + "_math_mathPow"] = Blockly.Arduino["arduino_math_mathPow"];
  Blockly.Arduino[deviceId + "_math_mathSqrt"] = Blockly.Arduino["arduino_math_mathSqrt"];
  Blockly.Arduino[deviceId + "_math_mathAbs"] = Blockly.Arduino["arduino_math_mathAbs"];
  Blockly.Arduino[deviceId + "_math_mathRound"] = Blockly.Arduino["arduino_math_mathRound"];
  Blockly.Arduino[deviceId + "_math_mathRoundDecimals"] = Blockly.Arduino["arduino_math_mathRoundDecimals"];
  Blockly.Arduino[deviceId + "_math_mathRandom"] = Blockly.Arduino["arduino_math_mathRandom"];
  Blockly.Arduino[deviceId + "_math_mathRandomSeed"] = Blockly.Arduino["arduino_math_mathRandomSeed"];
  Blockly.Arduino[deviceId + "_math_mathRandomSeedAnalog"] = Blockly.Arduino["arduino_math_mathRandomSeedAnalog"];
  Blockly.Arduino[deviceId + "_math_mathArraySum"] = Blockly.Arduino["arduino_math_mathArraySum"];
  Blockly.Arduino[deviceId + "_math_mathArrayAverage"] = Blockly.Arduino["arduino_math_mathArrayAverage"];
  Blockly.Arduino[deviceId + "_math_mathArrayMax"] = Blockly.Arduino["arduino_math_mathArrayMax"];
  Blockly.Arduino[deviceId + "_math_mathArrayMin"] = Blockly.Arduino["arduino_math_mathArrayMin"];
  Blockly.Arduino[deviceId + "_math_mathArraySort"] = Blockly.Arduino["arduino_math_mathArraySort"];
});

// ============================================================================
// TEXT BLOCKS
// ============================================================================

Blockly.Arduino['arduino_text_textLength'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var code = 'String(' + text + ').length()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textCharAt'] = function(block) {
  var pos = Blockly.Arduino.valueToCode(block, 'POS', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var code = 'String(String(' + text + ').charAt(' + pos + '))';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textSubstring'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var start = Blockly.Arduino.valueToCode(block, 'START', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var end = Blockly.Arduino.valueToCode(block, 'END', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var code = 'String(' + text + ').substring(' + start + ', ' + end + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textCase'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var caseMode = block.getFieldValue('CASE') || 'upper';
  Blockly.Arduino.definitions_['def_text_case'] = [
    'String textToCase(String str, bool toUpper) {',
    '  String result = str;',
    '  for (unsigned int i = 0; i < result.length(); i++) {',
    '    result[i] = toUpper ? toupper(result[i]) : tolower(result[i]);',
    '  }',
    '  return result;',
    '}'
  ].join('\n');
  var isUpper = caseMode === 'upper' ? 'true' : 'false';
  var code = 'textToCase(String(' + text + '), ' + isUpper + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textTrim'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  Blockly.Arduino.definitions_['def_text_trim'] = [
    'String textTrim(String str) {',
    '  str.trim();',
    '  return str;',
    '}'
  ].join('\n');
  var code = 'textTrim(String(' + text + '))';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textStartsWith'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var prefix = Blockly.Arduino.valueToCode(block, 'PREFIX', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var code = 'String(' + text + ').startsWith(' + prefix + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textEndsWith'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var suffix = Blockly.Arduino.valueToCode(block, 'SUFFIX', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var code = 'String(' + text + ').endsWith(' + suffix + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textIndexOf'] = function(block) {
  var search = Blockly.Arduino.valueToCode(block, 'SEARCH', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var code = 'String(' + text + ').indexOf(' + search + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textReplace'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var oldStr = Blockly.Arduino.valueToCode(block, 'OLD', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var newStr = Blockly.Arduino.valueToCode(block, 'NEW', Blockly.Arduino.ORDER_ATOMIC) || '""';
  Blockly.Arduino.definitions_['def_text_replace'] = [
    'String textReplace(String str, String oldVal, String newVal) {',
    '  str.replace(oldVal, newVal);',
    '  return str;',
    '}'
  ].join('\n');
  var code = 'textReplace(String(' + text + '), ' + oldStr + ', ' + newStr + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textRepeat'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
  var count = Blockly.Arduino.valueToCode(block, 'COUNT', Blockly.Arduino.ORDER_ATOMIC) || '1';
  Blockly.Arduino.definitions_['def_text_repeat'] = [
    'String textRepeat(String str, int count) {',
    '  String result = "";',
    '  for (int i = 0; i < count; i++) {',
    '    result += str;',
    '  }',
    '  return result;',
    '}'
  ].join('\n');
  var code = 'textRepeat(String(' + text + '), ' + count + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textToAscii'] = function(block) {
  var char = Blockly.Arduino.valueToCode(block, 'CHAR', Blockly.Arduino.ORDER_ATOMIC) || '"A"';
  var code = '(int)String(' + char + ').charAt(0)';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_text_textFromAscii'] = function(block) {
  var code_num = Blockly.Arduino.valueToCode(block, 'CODE', Blockly.Arduino.ORDER_ATOMIC) || '65';
  var code = 'String((char)(' + code_num + '))';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

// ============================================================================
// ALIAS MAPPINGS FOR TEXT BLOCKS
// ============================================================================

ARDUINO_EXTRA_CATEGORY_DEVICE_IDS.forEach(deviceId => {
  Blockly.Arduino[deviceId + "_text_textLength"] = Blockly.Arduino["arduino_text_textLength"];
  Blockly.Arduino[deviceId + "_text_textCharAt"] = Blockly.Arduino["arduino_text_textCharAt"];
  Blockly.Arduino[deviceId + "_text_textSubstring"] = Blockly.Arduino["arduino_text_textSubstring"];
  Blockly.Arduino[deviceId + "_text_textCase"] = Blockly.Arduino["arduino_text_textCase"];
  Blockly.Arduino[deviceId + "_text_textTrim"] = Blockly.Arduino["arduino_text_textTrim"];
  Blockly.Arduino[deviceId + "_text_textStartsWith"] = Blockly.Arduino["arduino_text_textStartsWith"];
  Blockly.Arduino[deviceId + "_text_textEndsWith"] = Blockly.Arduino["arduino_text_textEndsWith"];
  Blockly.Arduino[deviceId + "_text_textIndexOf"] = Blockly.Arduino["arduino_text_textIndexOf"];
  Blockly.Arduino[deviceId + "_text_textReplace"] = Blockly.Arduino["arduino_text_textReplace"];
  Blockly.Arduino[deviceId + "_text_textRepeat"] = Blockly.Arduino["arduino_text_textRepeat"];
  Blockly.Arduino[deviceId + "_text_textToAscii"] = Blockly.Arduino["arduino_text_textToAscii"];
  Blockly.Arduino[deviceId + "_text_textFromAscii"] = Blockly.Arduino["arduino_text_textFromAscii"];
});

// ============================================================================
// SD CARD BLOCKS
// ============================================================================

Blockly.Arduino['arduino_sdcard_sdBegin'] = function(block) {
  var pin = block.getFieldValue('PIN') || '10';
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  Blockly.Arduino.includes_['include_spi'] = '#include <SPI.h>';
  var code = 'SD.begin(' + pin + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdExists'] = function(block) {
  var filename = Blockly.Arduino.valueToCode(block, 'FILENAME', Blockly.Arduino.ORDER_ATOMIC) || '"data.txt"';
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  var code = 'SD.exists(' + filename + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdOpen'] = function(block) {
  var filename = Blockly.Arduino.valueToCode(block, 'FILENAME', Blockly.Arduino.ORDER_ATOMIC) || '"data.txt"';
  var mode = block.getFieldValue('MODE') || 'FILE_WRITE';
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  Blockly.Arduino.definitions_['def_sd_file'] = 'File sdFile;';
  var code = '(sdFile = SD.open(' + filename + ', ' + mode + '))';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdClose'] = function(block) {
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  return 'sdFile.close();\n';
};

Blockly.Arduino['arduino_sdcard_sdWrite'] = function(block) {
  var data = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_ATOMIC) || '""';
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  return 'sdFile.print(' + data + ');\n';
};

Blockly.Arduino['arduino_sdcard_sdWriteLine'] = function(block) {
  var data = Blockly.Arduino.valueToCode(block, 'DATA', Blockly.Arduino.ORDER_ATOMIC) || '""';
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  return 'sdFile.println(' + data + ');\n';
};

Blockly.Arduino['arduino_sdcard_sdReadLine'] = function(block) {
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  Blockly.Arduino.definitions_['def_sd_readline'] = [
    'String sdReadLine() {',
    '  String line = "";',
    '  while (sdFile.available()) {',
    '    char c = sdFile.read();',
    '    if (c == \'\\n\') break;',
    '    if (c != \'\\r\') line += c;',
    '  }',
    '  return line;',
    '}'
  ].join('\n');
  var code = 'sdReadLine()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdReadAll'] = function(block) {
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  Blockly.Arduino.definitions_['def_sd_readall'] = [
    'String sdReadAll() {',
    '  String content = "";',
    '  while (sdFile.available()) {',
    '    content += (char)sdFile.read();',
    '  }',
    '  return content;',
    '}'
  ].join('\n');
  var code = 'sdReadAll()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdAvailable'] = function(block) {
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  var code = 'sdFile.available()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdRemove'] = function(block) {
  var filename = Blockly.Arduino.valueToCode(block, 'FILENAME', Blockly.Arduino.ORDER_ATOMIC) || '"old.txt"';
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  var code = 'SD.remove(' + filename + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdMkdir'] = function(block) {
  var dirname = Blockly.Arduino.valueToCode(block, 'DIRNAME', Blockly.Arduino.ORDER_ATOMIC) || '"logs"';
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  var code = 'SD.mkdir(' + dirname + ')';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_sdcard_sdFileSize'] = function(block) {
  Blockly.Arduino.includes_['include_sd'] = '#include <SD.h>';
  var code = 'sdFile.size()';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

// ============================================================================
// ALIAS MAPPINGS FOR SD CARD BLOCKS
// ============================================================================

ARDUINO_EXTRA_CATEGORY_DEVICE_IDS.forEach(deviceId => {
  Blockly.Arduino[deviceId + "_sdcard_sdBegin"] = Blockly.Arduino["arduino_sdcard_sdBegin"];
  Blockly.Arduino[deviceId + "_sdcard_sdExists"] = Blockly.Arduino["arduino_sdcard_sdExists"];
  Blockly.Arduino[deviceId + "_sdcard_sdOpen"] = Blockly.Arduino["arduino_sdcard_sdOpen"];
  Blockly.Arduino[deviceId + "_sdcard_sdClose"] = Blockly.Arduino["arduino_sdcard_sdClose"];
  Blockly.Arduino[deviceId + "_sdcard_sdWrite"] = Blockly.Arduino["arduino_sdcard_sdWrite"];
  Blockly.Arduino[deviceId + "_sdcard_sdWriteLine"] = Blockly.Arduino["arduino_sdcard_sdWriteLine"];
  Blockly.Arduino[deviceId + "_sdcard_sdReadLine"] = Blockly.Arduino["arduino_sdcard_sdReadLine"];
  Blockly.Arduino[deviceId + "_sdcard_sdReadAll"] = Blockly.Arduino["arduino_sdcard_sdReadAll"];
  Blockly.Arduino[deviceId + "_sdcard_sdAvailable"] = Blockly.Arduino["arduino_sdcard_sdAvailable"];
  Blockly.Arduino[deviceId + "_sdcard_sdRemove"] = Blockly.Arduino["arduino_sdcard_sdRemove"];
  Blockly.Arduino[deviceId + "_sdcard_sdMkdir"] = Blockly.Arduino["arduino_sdcard_sdMkdir"];
  Blockly.Arduino[deviceId + "_sdcard_sdFileSize"] = Blockly.Arduino["arduino_sdcard_sdFileSize"];
});

// ============================================================================
// STRUCT BLOCKS
// ============================================================================

Blockly.Arduino['arduino_structs_structDefine'] = function(block) {
  var name = Blockly.Arduino.valueToCode(block, 'NAME', Blockly.Arduino.ORDER_ATOMIC) || '"Sensor"';
  name = name.replace(/^["']|["']$/g, '');
  var fields = Blockly.Arduino.valueToCode(block, 'FIELDS', Blockly.Arduino.ORDER_ATOMIC) || '"temp:float"';
  fields = fields.replace(/^["']|["']$/g, '');

  // Parse fields: "temp:float, hum:int, activo:bool"
  var fieldLines = fields.split(',').map(function(f) {
    var parts = f.trim().split(':');
    if (parts.length === 2) {
      return '  ' + parts[1].trim() + ' ' + parts[0].trim() + ';';
    }
    return '';
  }).filter(function(l) { return l !== ''; }).join('\n');

  Blockly.Arduino.definitions_['struct_' + name] =
    'struct ' + name + ' {\n' + fieldLines + '\n};';
  return '';
};

Blockly.Arduino['arduino_structs_structCreate'] = function(block) {
  var varname = Blockly.Arduino.valueToCode(block, 'VARNAME', Blockly.Arduino.ORDER_ATOMIC) || '"miVar"';
  varname = varname.replace(/^["']|["']$/g, '');
  var structname = Blockly.Arduino.valueToCode(block, 'STRUCTNAME', Blockly.Arduino.ORDER_ATOMIC) || '"Sensor"';
  structname = structname.replace(/^["']|["']$/g, '');

  Blockly.Arduino.definitions_['struct_var_' + varname] = structname + ' ' + varname + ';';
  return '';
};

Blockly.Arduino['arduino_structs_structSet'] = function(block) {
  var varname = Blockly.Arduino.valueToCode(block, 'VARNAME', Blockly.Arduino.ORDER_ATOMIC) || '"miVar"';
  varname = varname.replace(/^["']|["']$/g, '');
  var field = Blockly.Arduino.valueToCode(block, 'FIELD', Blockly.Arduino.ORDER_ATOMIC) || '"campo"';
  field = field.replace(/^["']|["']$/g, '');
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ATOMIC) || '0';

  return varname + '.' + field + ' = ' + value + ';\n';
};

Blockly.Arduino['arduino_structs_structGet'] = function(block) {
  var varname = Blockly.Arduino.valueToCode(block, 'VARNAME', Blockly.Arduino.ORDER_ATOMIC) || '"miVar"';
  varname = varname.replace(/^["']|["']$/g, '');
  var field = Blockly.Arduino.valueToCode(block, 'FIELD', Blockly.Arduino.ORDER_ATOMIC) || '"campo"';
  field = field.replace(/^["']|["']$/g, '');

  var code = varname + '.' + field;
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['arduino_structs_structArrayCreate'] = function(block) {
  var arrname = Blockly.Arduino.valueToCode(block, 'ARRNAME', Blockly.Arduino.ORDER_ATOMIC) || '"arr"';
  arrname = arrname.replace(/^["']|["']$/g, '');
  var structname = Blockly.Arduino.valueToCode(block, 'STRUCTNAME', Blockly.Arduino.ORDER_ATOMIC) || '"Sensor"';
  structname = structname.replace(/^["']|["']$/g, '');
  var size = Blockly.Arduino.valueToCode(block, 'SIZE', Blockly.Arduino.ORDER_ATOMIC) || '5';

  Blockly.Arduino.definitions_['struct_arr_' + arrname] = structname + ' ' + arrname + '[' + size + '];';
  return '';
};

Blockly.Arduino['arduino_structs_structArraySet'] = function(block) {
  var arrname = Blockly.Arduino.valueToCode(block, 'ARRNAME', Blockly.Arduino.ORDER_ATOMIC) || '"arr"';
  arrname = arrname.replace(/^["']|["']$/g, '');
  var index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var field = Blockly.Arduino.valueToCode(block, 'FIELD', Blockly.Arduino.ORDER_ATOMIC) || '"campo"';
  field = field.replace(/^["']|["']$/g, '');
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ATOMIC) || '0';

  return arrname + '[' + index + '].' + field + ' = ' + value + ';\n';
};

Blockly.Arduino['arduino_structs_structArrayGet'] = function(block) {
  var arrname = Blockly.Arduino.valueToCode(block, 'ARRNAME', Blockly.Arduino.ORDER_ATOMIC) || '"arr"';
  arrname = arrname.replace(/^["']|["']$/g, '');
  var index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_ATOMIC) || '0';
  var field = Blockly.Arduino.valueToCode(block, 'FIELD', Blockly.Arduino.ORDER_ATOMIC) || '"campo"';
  field = field.replace(/^["']|["']$/g, '');

  var code = arrname + '[' + index + '].' + field;
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Object.keys(Blockly.Arduino).forEach(key => {
  if (!/^stbv2[a-zA-Z0-9]+_/.test(key)) {
    return;
  }
  Blockly.Arduino['arduino_' + key] = Blockly.Arduino[key];
});

// EXPLICIT ALIASES FOR LATE-DECLARED STBOARD V2 MOTOR BLOCKS

// Canonical STBoard V2 motor block definitions.
// This section intentionally redefines the motor opcodes once at the end of the file
// so duplicated earlier definitions cannot flip direction semantics.
function ensureStbV2MegaRuntime() {
  ensureStbV2MegaBase();
}

function ensureStbV2MegaBase() {
  ensureStbV2GyroBase();
  ensureStbV2GyroCalibrationHelpers();
  Blockly.Arduino.definitions_['stb_v2_runtime_base'] = [
    'struct STBV2BoardConfig { float wheelDiameterCm; float maxRpm; float trackWidthCm; bool initialized; };',
    'struct STBV2MotorState { bool enabled; bool configured; bool invertDirection; bool motionActive; bool busy; bool targetReached; bool fault; uint8_t sideRole; uint8_t currentState; int lastSpeedPercent; int appliedSpeedPercent; int16_t appliedPwm; int32_t encoderTicks; int32_t resetOffsetTicks; int32_t measuredRpmX100; uint16_t lastStopReason; uint8_t nodeIndex; uint8_t localIndex; unsigned long timedMoveStopAtMs; };',
    'struct STBV2NodeState { bool rxSynced; uint8_t rxIndex; uint8_t rxBuffer[16]; uint8_t lastAckTarget; uint8_t lastAckFlags; uint8_t lastErrorTarget; uint8_t lastErrorCode; uint8_t lastRxSequence; unsigned long lastStatusRequestMs; };',
    'const uint8_t STB_V2_NODE_COUNT = 2;',
    'const uint8_t STB_V2_MOTOR_COUNT = 4;',
    'const uint8_t STB_V2_CMD_HEARTBEAT = 0x01;',
    'const uint8_t STB_V2_CMD_CONFIG_NODE = 0x10;',
    'const uint8_t STB_V2_CMD_CONFIG_MOTOR = 0x11;',
    'const uint8_t STB_V2_CMD_PREPARE_MOVE = 0x20;',
    'const uint8_t STB_V2_CMD_GO = 0x21;',
    'const uint8_t STB_V2_CMD_SET_BIAS = 0x22;',
    'const uint8_t STB_V2_CMD_STOP = 0x23;',
    'const uint8_t STB_V2_CMD_STOP_ALL = 0x25;',
    'const uint8_t STB_V2_CMD_GET_STATUS = 0x24;',
    'const uint8_t STB_V2_CMD_STATUS = 0x80;',
    'const uint8_t STB_V2_CMD_ACK = 0x82;',
    'const uint8_t STB_V2_CMD_ERROR = 0xE0;',
    'const uint8_t STB_V2_STATE_IDLE = 0;',
    'const uint8_t STB_V2_STATE_ARMED = 1;',
    'const uint8_t STB_V2_STATE_RUNNING = 2;',
    'const uint8_t STB_V2_STATE_DONE = 3;',
    'const uint8_t STB_V2_STATE_FAULT = 4;',
    'const uint8_t STB_V2_SIDE_NONE = 0;',
    'const uint8_t STB_V2_SIDE_LEFT = 1;',
    'const uint8_t STB_V2_SIDE_RIGHT = 2;',
    'const float STB_V2_DEFAULT_WHEEL_DIAMETER_CM = 6.5f;',
    'const float STB_V2_DEFAULT_MAX_RPM = 120.0f;',
    'const float STB_V2_DEFAULT_TRACK_WIDTH_CM = 14.0f;',
    'const unsigned long STB_V2_HEARTBEAT_INTERVAL_MS = 250UL;',
    'const unsigned long STB_V2_STATUS_POLL_INTERVAL_MS = 30UL;',
    'const unsigned long STB_V2_MOTION_GYRO_ENGAGE_DELAY_MS = 70UL;',
    'const unsigned long STB_V2_GYRO_SUPERVISOR_INTERVAL_MS = 45UL;',
    'const unsigned long STB_V2_TURN_SETTLE_MS = 60UL;',
    'const float STB_V2_MOTION_GYRO_KP = 4.0f;',
    'const float STB_V2_MOTION_GYRO_KD = 1.80f;',
    'const float STB_V2_MOTION_GYRO_KI = 0.00f;',
    'const float STB_V2_MOTION_GYRO_DEADBAND_DEG = 0.55f;',
    'const float STB_V2_MOTION_GYRO_STRONG_CORRECTION_START_DEG = 6.0f;',
    'const float STB_V2_MOTION_GYRO_STRONG_CORRECTION_MAX_DEG = 18.0f;',
    'const float STB_V2_MOTION_GYRO_STRONG_GAIN_MAX = 1.85f;',
    'const float STB_V2_MOTION_GYRO_STRONG_BIAS_MAX = 1.70f;',
    'const unsigned long STB_V2_MOTION_START_SOFTEN_MS = 160UL;',
    'const int STB_V2_MOTION_START_SOFTEN_MAX_BIAS_X10 = 120;',
    'const float STB_V2_GYRO_SIDE_LOCK_MIN_ANGLE_DEG = 0.5f;',
    'const uint8_t STB_V2_GYRO_SIDE_LOCK_CONFIRM_SAMPLES = 2;',
    'const float STB_V2_GYRO_ANGLE_FILTER_ALPHA = 0.58f;',
    'const float STB_V2_GYRO_RATE_FILTER_ALPHA = 0.46f;',
    'const unsigned long STB_V2_GYRO_SIDE_LOCK_WINDOW_MS = 1000UL;',
    'const int STB_V2_MOTION_GYRO_BIAS_SLEW_X10 = 60;',
    'const int STB_V2_MOTION_GYRO_TRIM_MAX_BIAS_X10 = 620;',
    'const int STB_V2_MOTION_GYRO_MIN_BOOST_X10 = 60;',
    'const int STB_V2_MOTION_GYRO_SATURATION_PWM = 245;',
    'const int STB_V2_MOTION_GYRO_NEGATIVE_TRIM_MAX_X10 = 560;',
    'const int STB_V2_MOTION_GYRO_UNLEARNED_MAX_BOOST_X10 = 100;',
    'const float STB_V2_MOTION_GYRO_TRIM_MIN_RPM = 45.0f;',
    'const float STB_V2_MOTION_GYRO_TRIM_MIN_REDUCTION_RPM = 4.0f;',
    'const float STB_V2_MOTION_GYRO_TRIM_MAX_REDUCTION_RPM = 12.0f;',
    'const float STB_V2_MOTION_GYRO_RELEASE_LOOKAHEAD_S = 0.16f;',
    'const float STB_V2_MOTION_GYRO_RELEASE_MIN_ANGLE_DEG = 0.8f;',
    'const float STB_V2_MOTION_GYRO_RELEASE_MAX_ANGLE_DEG = 3.2f;',
    'const float STB_V2_MOTION_GYRO_RELEASE_MIN_RATE_DEG_S = 3.0f;',
    'const float STB_V2_MOTION_GYRO_REENGAGE_ANGLE_DEG = 4.0f;',
    'const unsigned long STB_V2_MOTION_GYRO_RELEASE_COAST_MS = 160UL;',
    'const unsigned long STB_V2_MOTION_GYRO_ACTION_HOLD_MS = 320UL;',
    'const uint8_t STB_V2_MOTION_GYRO_ACTION_CONFIRM_SAMPLES = 2;',
    'const unsigned long STB_V2_MOTION_GYRO_SATURATION_CONFIRM_MS = 180UL;',
    'const unsigned long STB_V2_MOTION_GYRO_POLARITY_LEARN_MS = 180UL;',
    'const float STB_V2_MOTION_GYRO_POLARITY_MIN_ERROR_DEG = 0.7f;',
    'const float STB_V2_MOTION_GYRO_POLARITY_GROWTH_DEG = 0.25f;',
    'const float STB_V2_TURN_GYRO_TOLERANCE_DEG = 2.0f;',
    'const unsigned long STB_V2_TURN_GYRO_STALL_CANCEL_MS = 1000UL;',
    'const float STB_V2_TURN_GYRO_STALL_MIN_PROGRESS_DEG = 0.45f;',
    'const bool STB_V2_DEBUG_MOTION = true;',
    'const bool STB_V2_PROFILE_MOTION = false;',
    'const bool STB_V2_ENABLE_FINAL_HEADING_CORRECTION = false;',
    'const int8_t STB_V2_GYRO_BIAS_POLARITY = 1;',
    'const int8_t STB_V2_GYRO_ACTION_NONE = 0;',
    'const int8_t STB_V2_GYRO_ACTION_BOOST_LEFT = 1;',
    'const int8_t STB_V2_GYRO_ACTION_BOOST_RIGHT = 2;',
    'const int8_t STB_V2_GYRO_ACTION_TRIM_LEFT = -1;',
    'const int8_t STB_V2_GYRO_ACTION_TRIM_RIGHT = -2;',
    '#ifndef STB_V2_ENCODER_TICKS_PER_REV',
    '#define STB_V2_ENCODER_TICKS_PER_REV 4320.0f',
    '#endif',
    'STBV2BoardConfig stbV2BoardConfig = { STB_V2_DEFAULT_WHEEL_DIAMETER_CM, STB_V2_DEFAULT_MAX_RPM, STB_V2_DEFAULT_TRACK_WIDTH_CM, false };',
    'STBV2MotorState stbV2Motors[STB_V2_MOTOR_COUNT];',
    'STBV2NodeState stbV2Nodes[STB_V2_NODE_COUNT];',
    'unsigned long stbV2LastHeartbeatMs = 0UL;',
    'unsigned long stbV2LastStatusPollMs = 0UL;',
    'uint8_t stbV2StatusPollNode = 0;',
    'bool stbV2MotionGyroAssist = false;',
    'bool stbV2MotionContinuousActive = false;',
    'bool stbV2MotionDistanceActive = false;',
    'bool stbV2MotionReverse = false;',
    'unsigned long stbV2MotionStartMs = 0UL;',
    'bool stbV2MotionIsTurn = false;',
    'float stbV2MotionTargetDistanceCm = 0.0f;',
    'int stbV2MotionLeftBaseSpeedPercent = 0;',
    'int stbV2MotionRightBaseSpeedPercent = 0;',
    'int stbV2MotionLeftCalibrationPercent = 100;',
    'int stbV2MotionRightCalibrationPercent = 100;',
    'uint8_t stbV2GyroAdjustSide = STB_V2_SIDE_NONE;',
    'uint8_t stbV2GyroAdjustSideCandidate = STB_V2_SIDE_NONE;',
    'uint8_t stbV2GyroAdjustSideCandidateCount = 0;',
    'unsigned long stbV2GyroAdjustSidePendingSinceMs = 0UL;',
    'unsigned long stbV2LastGyroSupervisorMs = 0UL;',
    'float stbV2GyroTargetYaw = 0.0f;',
    'float stbV2LastGyroAngle = 0.0f;',
    'float stbV2GyroFilteredAngle = 0.0f;',
    'float stbV2GyroFilteredRate = 0.0f;',
    'float stbV2GyroIntegral = 0.0f;',
    'int stbV2GyroAppliedLeftBiasX10 = 0;',
    'int stbV2GyroAppliedRightBiasX10 = 0;',
    'unsigned long stbV2LastMotionDebugMs = 0UL;',
    'int stbV2LastLeftBiasX10 = 0;',
    'int stbV2LastRightBiasX10 = 0;',
    'int8_t stbV2GyroCorrectionPolarity = 1;',
    'bool stbV2GyroPolarityLocked = false;',
    'bool stbV2GyroPolarityLearned = false;',
    'float stbV2GyroPolarityProbeStartAbsError = 0.0f;',
    'unsigned long stbV2GyroPolarityProbeStartMs = 0UL;',
    'int8_t stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE;',
    'int8_t stbV2GyroCandidateAction = STB_V2_GYRO_ACTION_NONE;',
    'uint8_t stbV2GyroCandidateActionCount = 0;',
    'unsigned long stbV2GyroActionSinceMs = 0UL;',
    'int8_t stbV2GyroCorrectionDirection = 0;',
    'unsigned long stbV2GyroSaturationSinceMs = 0UL;',
    'unsigned long stbV2GyroReleaseUntilMs = 0UL;',
    'uint8_t stbV2Checksum(const uint8_t *data) { uint8_t sum = 0; for (uint8_t i = 0; i < 15; ++i) { sum = static_cast<uint8_t>(sum + data[i]); } return sum; }',
    'void stbV2WriteI32(uint8_t *data, uint8_t offset, int32_t value) { data[offset] = static_cast<uint8_t>(value & 0xFF); data[offset + 1] = static_cast<uint8_t>((value >> 8) & 0xFF); data[offset + 2] = static_cast<uint8_t>((value >> 16) & 0xFF); data[offset + 3] = static_cast<uint8_t>((value >> 24) & 0xFF); }',
    'void stbV2WriteU16(uint8_t *data, uint8_t offset, uint16_t value) { data[offset] = static_cast<uint8_t>(value & 0xFF); data[offset + 1] = static_cast<uint8_t>((value >> 8) & 0xFF); }',
    'int32_t stbV2ReadI32(const uint8_t *data, uint8_t offset) { return static_cast<int32_t>((static_cast<uint32_t>(data[offset]) << 0) | (static_cast<uint32_t>(data[offset + 1]) << 8) | (static_cast<uint32_t>(data[offset + 2]) << 16) | (static_cast<uint32_t>(data[offset + 3]) << 24)); }',
    'uint16_t stbV2ReadU16(const uint8_t *data, uint8_t offset) { return static_cast<uint16_t>((static_cast<uint16_t>(data[offset]) << 0) | (static_cast<uint16_t>(data[offset + 1]) << 8)); }',
    'const char* stbV2MotorName(uint8_t motorIndex) { switch (motorIndex) { case 0: return "A1"; case 1: return "A2"; case 2: return "B3"; case 3: return "B4"; default: return "?"; } }',
    'void stbV2DebugMotionLine(const String& tag, const String& msg) { if (!STB_V2_DEBUG_MOTION) return; Serial.print("DBG "); Serial.print(tag); Serial.print(" "); Serial.println(msg); }',
    'void stbV2ProfileMotionLine(const String& phase, unsigned long durationMs) { if (!STB_V2_PROFILE_MOTION) return; Serial.print("STB_V2_PROFILE "); Serial.print(phase); Serial.print("="); Serial.print(durationMs); Serial.println("ms"); }',
    'void stbV2DebugMotorSnapshot(const String& tag, uint8_t motorIndex) { if (!STB_V2_DEBUG_MOTION || motorIndex >= STB_V2_MOTOR_COUNT) return; STBV2MotorState &motor = stbV2Motors[motorIndex]; Serial.print("DBG "); Serial.print(tag); Serial.print(" motor="); Serial.print(stbV2MotorName(motorIndex)); Serial.print(" state="); Serial.print(motor.currentState); Serial.print(" busy="); Serial.print(motor.busy ? 1 : 0); Serial.print(" active="); Serial.print(motor.motionActive ? 1 : 0); Serial.print(" spd="); Serial.print(motor.appliedSpeedPercent); Serial.print(" pwm="); Serial.print(motor.appliedPwm); Serial.print(" rpm="); Serial.print(static_cast<float>(motor.measuredRpmX100) / 100.0f); Serial.print(" ticks="); Serial.println(motor.encoderTicks); }',
    'void stbV2DebugMotionProgress() { if (!STB_V2_DEBUG_MOTION) return; unsigned long now = millis(); if (now - stbV2LastMotionDebugMs < 120UL) return; stbV2LastMotionDebugMs = now; int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) return; Serial.print("DBG RUN t="); Serial.print(now); Serial.print(" distMode="); Serial.print(stbV2MotionDistanceActive ? 1 : 0); Serial.print(" cont="); Serial.print(stbV2MotionContinuousActive ? 1 : 0); Serial.print(" targetCm="); Serial.print(stbV2MotionTargetDistanceCm, 2); Serial.print(" avgCm="); Serial.print(stbV2GetDistanceCm(String("MOTION")), 2); Serial.print(" A1{st="); Serial.print(stbV2Motors[leftIdx].currentState); Serial.print(",busy="); Serial.print(stbV2Motors[leftIdx].busy ? 1 : 0); Serial.print(",pwm="); Serial.print(stbV2Motors[leftIdx].appliedPwm); Serial.print(",rpm="); Serial.print(static_cast<float>(stbV2Motors[leftIdx].measuredRpmX100) / 100.0f); Serial.print(",ticks="); Serial.print(stbV2Motors[leftIdx].encoderTicks); Serial.print("} B4{st="); Serial.print(stbV2Motors[rightIdx].currentState); Serial.print(",busy="); Serial.print(stbV2Motors[rightIdx].busy ? 1 : 0); Serial.print(",pwm="); Serial.print(stbV2Motors[rightIdx].appliedPwm); Serial.print(",rpm="); Serial.print(static_cast<float>(stbV2Motors[rightIdx].measuredRpmX100) / 100.0f); Serial.print(",ticks="); Serial.print(stbV2Motors[rightIdx].encoderTicks); Serial.println("}"); }',
    'void stbV2DebugGyroMove(const String& phase, unsigned long now, float angle, float rate, float error, float correction, int leftBiasX10, int rightBiasX10, int8_t leftIdx, int8_t rightIdx) { if (!STB_V2_DEBUG_MOTION) return; if (now - stbV2LastMotionDebugMs < 120UL) return; stbV2LastMotionDebugMs = now; Serial.print("GYRO_MOVE t="); Serial.print(now); Serial.print(" phase="); Serial.print(phase); Serial.print(" dist="); Serial.print(stbV2MotionDistanceActive ? 1 : 0); Serial.print(" cont="); Serial.print(stbV2MotionContinuousActive ? 1 : 0); Serial.print(" rev="); Serial.print(stbV2MotionReverse ? 1 : 0); Serial.print(" ang="); Serial.print(angle, 2); Serial.print(" rate="); Serial.print(rate, 2); Serial.print(" err="); Serial.print(error, 2); Serial.print(" corr="); Serial.print(correction, 2); Serial.print(" L_bias="); Serial.print(leftBiasX10); Serial.print(" R_bias="); Serial.print(rightBiasX10); Serial.print(" L_base="); Serial.print(stbV2MotionLeftBaseSpeedPercent); Serial.print(" R_base="); Serial.print(stbV2MotionRightBaseSpeedPercent); if (leftIdx >= 0) { Serial.print(" L{rpm="); Serial.print(static_cast<float>(stbV2Motors[leftIdx].measuredRpmX100) / 100.0f); Serial.print(",pwm="); Serial.print(stbV2Motors[leftIdx].appliedPwm); Serial.print(",ticks="); Serial.print(stbV2Motors[leftIdx].encoderTicks); Serial.print(",busy="); Serial.print(stbV2Motors[leftIdx].busy ? 1 : 0); Serial.print("}"); } if (rightIdx >= 0) { Serial.print(" R{rpm="); Serial.print(static_cast<float>(stbV2Motors[rightIdx].measuredRpmX100) / 100.0f); Serial.print(",pwm="); Serial.print(stbV2Motors[rightIdx].appliedPwm); Serial.print(",ticks="); Serial.print(stbV2Motors[rightIdx].encoderTicks); Serial.print(",busy="); Serial.print(stbV2Motors[rightIdx].busy ? 1 : 0); Serial.print("}"); } Serial.println(); }',
    'HardwareSerial& stbV2PortForNode(uint8_t nodeIndex) { return nodeIndex == 0 ? Serial1 : Serial3; }',
    'void stbV2SendFrame(uint8_t nodeIndex, uint8_t cmd, uint8_t target, uint8_t flags, int32_t value1, int32_t value2, uint16_t value3, uint8_t extraByte) { uint8_t frame[16] = {0}; frame[0] = 0xAA; frame[1] = cmd; frame[2] = target; frame[3] = flags; stbV2WriteI32(frame, 4, value1); stbV2WriteI32(frame, 8, value2); stbV2WriteU16(frame, 12, value3); frame[14] = extraByte; frame[15] = stbV2Checksum(frame); stbV2PortForNode(nodeIndex).write(frame, 16); }',
    'int8_t stbV2MotorIndexFromNodeLocal(uint8_t nodeIndex, uint8_t localIndex) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].nodeIndex == nodeIndex && stbV2Motors[i].localIndex == localIndex) { return static_cast<int8_t>(i); } } return -1; }',
    'void stbV2HandleStatus(uint8_t nodeIndex, const uint8_t *frame) { if (frame[2] == 0xFF) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].nodeIndex != nodeIndex) continue; stbV2Motors[i].fault = true; stbV2Motors[i].busy = false; stbV2Motors[i].motionActive = false; stbV2Motors[i].currentState = STB_V2_STATE_FAULT; stbV2Motors[i].lastStopReason = STB_V2_STATE_FAULT; stbV2Motors[i].appliedSpeedPercent = 0; stbV2Motors[i].appliedPwm = 0; if (STB_V2_DEBUG_MOTION) stbV2DebugMotorSnapshot(String("FAULT"), i); } return; } int8_t motorIndex = stbV2MotorIndexFromNodeLocal(nodeIndex, frame[2]); if (motorIndex < 0) return; STBV2MotorState &motor = stbV2Motors[motorIndex]; uint8_t previousState = motor.currentState; motor.currentState = frame[3]; motor.encoderTicks = stbV2ReadI32(frame, 4); motor.measuredRpmX100 = stbV2ReadI32(frame, 8); motor.appliedPwm = static_cast<int16_t>(stbV2ReadU16(frame, 12)); motor.fault = motor.currentState == STB_V2_STATE_FAULT; motor.targetReached = motor.currentState == STB_V2_STATE_DONE; motor.busy = motor.currentState == STB_V2_STATE_ARMED || motor.currentState == STB_V2_STATE_RUNNING; motor.motionActive = motor.busy; if (!motor.busy) { motor.appliedSpeedPercent = 0; motor.timedMoveStopAtMs = 0UL; motor.lastStopReason = motor.currentState; } if (STB_V2_DEBUG_MOTION && previousState != motor.currentState) stbV2DebugMotorSnapshot(String("STATE"), static_cast<uint8_t>(motorIndex)); }',
    'void stbV2HandleAck(uint8_t nodeIndex, const uint8_t *frame) { stbV2Nodes[nodeIndex].lastAckTarget = frame[2]; stbV2Nodes[nodeIndex].lastAckFlags = frame[3]; }',
    'void stbV2HandleError(uint8_t nodeIndex, const uint8_t *frame) { stbV2Nodes[nodeIndex].lastErrorTarget = frame[2]; stbV2Nodes[nodeIndex].lastErrorCode = frame[3]; }',
    'void stbV2HandleFrame(uint8_t nodeIndex, const uint8_t *frame) { stbV2Nodes[nodeIndex].lastRxSequence = frame[14]; switch (frame[1]) { case STB_V2_CMD_STATUS: stbV2HandleStatus(nodeIndex, frame); break; case STB_V2_CMD_ACK: stbV2HandleAck(nodeIndex, frame); break; case STB_V2_CMD_ERROR: stbV2HandleError(nodeIndex, frame); break; } }',
    'void stbV2PumpSerial(uint8_t nodeIndex) { HardwareSerial &port = stbV2PortForNode(nodeIndex); STBV2NodeState &node = stbV2Nodes[nodeIndex]; while (port.available() > 0) { uint8_t incoming = static_cast<uint8_t>(port.read()); if (node.rxIndex == 0) { if (incoming != 0xAA) continue; node.rxBuffer[node.rxIndex++] = incoming; node.rxSynced = true; continue; } if (incoming == 0xAA && node.rxIndex != 0) { node.rxBuffer[0] = incoming; node.rxIndex = 1; node.rxSynced = true; continue; } node.rxBuffer[node.rxIndex++] = incoming; if (node.rxIndex < 16) continue; node.rxIndex = 0; if (stbV2Checksum(node.rxBuffer) != node.rxBuffer[15]) continue; stbV2HandleFrame(nodeIndex, node.rxBuffer); } }',
    'void stbV2InitMotorMap() { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { stbV2Motors[i].enabled = false; stbV2Motors[i].configured = false; stbV2Motors[i].invertDirection = false; stbV2Motors[i].motionActive = false; stbV2Motors[i].busy = false; stbV2Motors[i].targetReached = false; stbV2Motors[i].fault = false; stbV2Motors[i].sideRole = STB_V2_SIDE_NONE; stbV2Motors[i].currentState = STB_V2_STATE_IDLE; stbV2Motors[i].lastSpeedPercent = 100; stbV2Motors[i].appliedSpeedPercent = 0; stbV2Motors[i].appliedPwm = 0; stbV2Motors[i].encoderTicks = 0; stbV2Motors[i].resetOffsetTicks = 0; stbV2Motors[i].measuredRpmX100 = 0; stbV2Motors[i].lastStopReason = 0; stbV2Motors[i].timedMoveStopAtMs = 0UL; } stbV2Motors[0].nodeIndex = 0; stbV2Motors[0].localIndex = 0; stbV2Motors[1].nodeIndex = 0; stbV2Motors[1].localIndex = 1; stbV2Motors[2].nodeIndex = 1; stbV2Motors[2].localIndex = 0; stbV2Motors[3].nodeIndex = 1; stbV2Motors[3].localIndex = 1; for (uint8_t i = 0; i < STB_V2_NODE_COUNT; ++i) { stbV2Nodes[i].rxSynced = false; stbV2Nodes[i].rxIndex = 0; for (uint8_t j = 0; j < 16; ++j) { stbV2Nodes[i].rxBuffer[j] = 0; } stbV2Nodes[i].lastAckTarget = 0; stbV2Nodes[i].lastAckFlags = 0; stbV2Nodes[i].lastErrorTarget = 0; stbV2Nodes[i].lastErrorCode = 0; stbV2Nodes[i].lastRxSequence = 0; stbV2Nodes[i].lastStatusRequestMs = 0UL; } }',
    'void stbV2RequestStatus(uint8_t nodeIndex, uint8_t target) { stbV2SendFrame(nodeIndex, STB_V2_CMD_GET_STATUS, target, 0, 0, 0, 0, 0); stbV2Nodes[nodeIndex].lastStatusRequestMs = millis(); }',
    'void stbV2InitRuntime() { if (stbV2BoardConfig.initialized) return; Serial.begin(115200); Serial1.begin(115200); Serial3.begin(115200); delay(300); stbV2InitMotorMap(); stbV2SendFrame(0, STB_V2_CMD_CONFIG_NODE, 0xFF, 0, 0, 0, 0, 0); stbV2SendFrame(1, STB_V2_CMD_CONFIG_NODE, 0xFF, 0, 0, 0, 0, 0); stbV2BoardConfig.initialized = true; stbV2LastHeartbeatMs = millis(); stbV2LastStatusPollMs = millis(); }',
    'float stbV2WheelCircumferenceCm() { return stbV2BoardConfig.wheelDiameterCm * 3.1415926f; }',
    'float stbV2TicksToCm(int32_t ticks) { return (fabsf(static_cast<float>(ticks)) * stbV2WheelCircumferenceCm()) / STB_V2_ENCODER_TICKS_PER_REV; }',
    'int32_t stbV2CmToTicks(float cm) { return lroundf((fabsf(cm) / stbV2WheelCircumferenceCm()) * STB_V2_ENCODER_TICKS_PER_REV); }',
    'float stbV2MotionProgressCm() { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) return 0.0f; float leftCm = stbV2TicksToCm(stbV2Motors[leftIdx].encoderTicks - stbV2Motors[leftIdx].resetOffsetTicks); float rightCm = stbV2TicksToCm(stbV2Motors[rightIdx].encoderTicks - stbV2Motors[rightIdx].resetOffsetTicks); return (leftCm + rightCm) * 0.5f; }',

    'float stbV2WrapAngleDeg(float angleDeg) { while (angleDeg > 180.0f) angleDeg -= 360.0f; while (angleDeg < -180.0f) angleDeg += 360.0f; return angleDeg; }',
    'float stbV2SignedTurnProgressDeg() { float delta = stbV2WrapAngleDeg(stbV2Gyro.angleDeg - stbV2GyroTargetYaw); return delta; }',
    'int stbV2MotionTargetRpmFromPercent(int speedPercent) { float configuredMaxRpm = stbV2BoardConfig.maxRpm; return static_cast<int>(constrain(roundf((constrain(abs(speedPercent), 0, 100) / 100.0f) * configuredMaxRpm), 0.0f, configuredMaxRpm)); }',
    'int8_t stbV2SelectorToSingleMotorIndex(const String& selector) { if (selector == "A1") return 0; if (selector == "A2") return 1; if (selector == "B3") return 2; if (selector == "B4") return 3; return -1; }',
    'bool stbV2MotorInMotionGroup(uint8_t motorIndex) { return stbV2Motors[motorIndex].sideRole == STB_V2_SIDE_LEFT || stbV2Motors[motorIndex].sideRole == STB_V2_SIDE_RIGHT; }',
    'bool stbV2SelectorMatchesMotor(const String& selector, uint8_t motorIndex) { if (selector == "ALL") return true; if (selector == "MOTION") return stbV2MotorInMotionGroup(motorIndex); int8_t single = stbV2SelectorToSingleMotorIndex(selector); return single >= 0 && static_cast<uint8_t>(single) == motorIndex; }',
    'int8_t stbV2FindMotorBySide(uint8_t sideRole) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].configured && stbV2Motors[i].enabled && stbV2Motors[i].sideRole == sideRole) return static_cast<int8_t>(i); } return -1; }',
    'bool stbV2HasMotionPair() { return stbV2FindMotorBySide(STB_V2_SIDE_LEFT) >= 0 && stbV2FindMotorBySide(STB_V2_SIDE_RIGHT) >= 0; }',
    'void stbV2SendConfigMotor(uint8_t motorIndex) { STBV2MotorState &motor = stbV2Motors[motorIndex]; uint8_t flags = 0; if (motor.enabled) flags |= 0x01; if (motor.invertDirection) flags |= 0x02; stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_CONFIG_MOTOR, motor.localIndex, flags, 0, 0, 0, 0); }',
    'void stbV2SetBoardDefaults(float wheelDiameterCm, float maxRpm, float trackWidthCm) { stbV2BoardConfig.wheelDiameterCm = max(0.1f, wheelDiameterCm); stbV2BoardConfig.maxRpm = max(1.0f, maxRpm); stbV2BoardConfig.trackWidthCm = max(0.1f, trackWidthCm); }',
    'void stbV2ConfigureMotor(uint8_t motorIndex, uint8_t sideRole) { stbV2InitRuntime(); if (motorIndex >= STB_V2_MOTOR_COUNT) return; STBV2MotorState &motor = stbV2Motors[motorIndex]; motor.enabled = sideRole != STB_V2_SIDE_NONE; motor.configured = true; motor.sideRole = sideRole; stbV2SendConfigMotor(motorIndex); delay(5); stbV2RuntimeTick(); }',
    'void stbV2SetDirection(uint8_t motorIndex, bool inverted) { stbV2InitRuntime(); if (motorIndex >= STB_V2_MOTOR_COUNT) return; stbV2Motors[motorIndex].invertDirection = inverted; if (stbV2Motors[motorIndex].configured) stbV2SendConfigMotor(motorIndex); }',
    'void stbV2SetSpeed(uint8_t motorIndex, int speedPercent) { if (motorIndex >= STB_V2_MOTOR_COUNT) return; stbV2Motors[motorIndex].lastSpeedPercent = constrain(speedPercent, -100, 100); }',
    'void stbV2SetSpeedBySelector(const String& selector, int speedPercent) { int8_t single = stbV2SelectorToSingleMotorIndex(selector); if (single >= 0) { stbV2SetSpeed(static_cast<uint8_t>(single), speedPercent); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL" || (selector == "MOTION" && stbV2MotorInMotionGroup(i))) stbV2SetSpeed(i, speedPercent); } }',
    'void stbV2SetMotionBaseCalibration(int leftPercent, int rightPercent) { stbV2MotionLeftCalibrationPercent = constrain(leftPercent, 40, 140); stbV2MotionRightCalibrationPercent = constrain(rightPercent, 40, 140); }',
    'void stbV2ScaleMotionPairSpeeds(int requestedPeakPercent, int &leftSpeed, int &rightSpeed) { int requestedPeak = constrain(abs(requestedPeakPercent), 1, 100); int peak = max(abs(leftSpeed), abs(rightSpeed)); if (peak <= 0) { leftSpeed = requestedPeak; rightSpeed = requestedPeak; return; } float scale = static_cast<float>(requestedPeak) / static_cast<float>(peak); leftSpeed = max(1, static_cast<int>(roundf(abs(leftSpeed) * scale))); rightSpeed = max(1, static_cast<int>(roundf(abs(rightSpeed) * scale))); }',
    'void stbV2ApplyMotionBaseCalibration(int &leftSpeed, int &rightSpeed) { leftSpeed = constrain(static_cast<int>(lroundf(static_cast<float>(leftSpeed) * static_cast<float>(stbV2MotionLeftCalibrationPercent) / 100.0f)), 1, 100); rightSpeed = constrain(static_cast<int>(lroundf(static_cast<float>(rightSpeed) * static_cast<float>(stbV2MotionRightCalibrationPercent) / 100.0f)), 1, 100); }',
    'void stbV2ApplyGyroAssistSpeedCap(int &leftSpeed, int &rightSpeed) { (void)leftSpeed; (void)rightSpeed; }',
    'void stbV2PrepareGyroForMotion() { if (!stbV2MotionGyroAssist) return; if (stbV2MotionIsTurn) return; stbV2ConfigureGyro(String("Z"), true); if (!stbV2Gyro.ready) stbV2InitGyroHardware(); if (!stbV2Gyro.ready) return; if (!stbV2Gyro.calibrated) stbV2CalibrateGyro(); if (stbV2Gyro.ready && stbV2Gyro.calibrated && !stbV2Gyro.postureCalibrated) stbV2CalibrateGyroPosture(); if (stbV2Gyro.ready && stbV2Gyro.calibrated && stbV2Gyro.postureCalibrated) { stbV2ResetGyroAngle(); stbV2GyroTargetYaw = 0.0f; stbV2LastGyroAngle = 0.0f; stbV2GyroFilteredAngle = 0.0f; stbV2GyroFilteredRate = 0.0f; stbV2GyroIntegral = 0.0f; stbV2GyroAppliedLeftBiasX10 = 0; stbV2GyroAppliedRightBiasX10 = 0; stbV2GyroAdjustSide = STB_V2_SIDE_NONE; stbV2GyroAdjustSideCandidate = STB_V2_SIDE_NONE; stbV2GyroAdjustSideCandidateCount = 0; stbV2GyroAdjustSidePendingSinceMs = 0UL; stbV2LastGyroSupervisorMs = 0UL; if (!stbV2GyroPolarityLearned) stbV2GyroCorrectionPolarity = 1; stbV2GyroPolarityLocked = stbV2GyroPolarityLearned; stbV2GyroPolarityProbeStartAbsError = 0.0f; stbV2GyroPolarityProbeStartMs = 0UL; stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateActionCount = 0; stbV2GyroActionSinceMs = 0UL; stbV2GyroCorrectionDirection = 0; stbV2GyroSaturationSinceMs = 0UL; stbV2GyroReleaseUntilMs = 0UL; } }',
    'bool stbV2PrepareTurnGyro() { stbV2ConfigureGyro(String("Z"), true); if (!stbV2InitGyroHardware()) return false; if (!stbV2Gyro.calibrated) stbV2CalibrateGyro(); if (stbV2Gyro.ready && stbV2Gyro.calibrated && !stbV2Gyro.postureCalibrated) stbV2CalibrateGyroPosture(); stbV2UpdateGyro(); return stbV2Gyro.ready && stbV2Gyro.calibrated && stbV2Gyro.postureCalibrated; }',
    'bool stbV2GyroAssistReady() { return stbV2MotionGyroAssist && stbV2Gyro.ready && stbV2Gyro.calibrated && stbV2Gyro.postureCalibrated; }',
    'void stbV2SetMotionControlMode(const String& mode) { stbV2MotionGyroAssist = (mode == "PID_GYRO" || mode == "GYRO"); if (stbV2MotionGyroAssist) stbV2ConfigureGyro(String("Z"), true); }',
    'void stbV2PrepareMotorMove(uint8_t motorIndex, int32_t signedTicks, int speedPercent) { STBV2MotorState &motor = stbV2Motors[motorIndex]; int rpm = stbV2MotionTargetRpmFromPercent(speedPercent); if (rpm <= 0) rpm = 1; if (STB_V2_DEBUG_MOTION) { Serial.print("DBG PREPARE motor="); Serial.print(stbV2MotorName(motorIndex)); Serial.print(" ticks="); Serial.print(signedTicks); Serial.print(" speed="); Serial.print(speedPercent); Serial.print(" rpm="); Serial.println(rpm); } stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_PREPARE_MOVE, motor.localIndex, 0, signedTicks, rpm * 100, 0, 0); motor.motionActive = true; motor.busy = true; motor.targetReached = false; motor.fault = false; motor.currentState = STB_V2_STATE_ARMED; motor.appliedSpeedPercent = signedTicks >= 0 ? abs(speedPercent) : -abs(speedPercent); }',
    'bool stbV2WaitMotorState(uint8_t motorIndex, uint8_t expectedState, unsigned long timeoutMs) { unsigned long startMs = millis(); while (millis() - startMs < timeoutMs) { stbV2RuntimeTick(); if (stbV2Motors[motorIndex].currentState == expectedState) return true; if (stbV2Motors[motorIndex].fault) return false; delay(2); } return false; }',
    'void stbV2GoMotor(uint8_t motorIndex) { STBV2MotorState &motor = stbV2Motors[motorIndex]; if (STB_V2_DEBUG_MOTION) stbV2DebugMotionLine(String("GO"), String("motor=") + stbV2MotorName(motorIndex)); stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_GO, motor.localIndex, 0, 0, 0, 0, 0); motor.currentState = STB_V2_STATE_RUNNING; }',
    'void stbV2SendBiasPair(int leftBiasX10, int rightBiasX10) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx >= 0 && leftBiasX10 != stbV2LastLeftBiasX10) { STBV2MotorState &left = stbV2Motors[leftIdx]; stbV2SendFrame(left.nodeIndex, STB_V2_CMD_SET_BIAS, left.localIndex, 0, leftBiasX10, 0, 0, 0); stbV2LastLeftBiasX10 = leftBiasX10; } if (rightIdx >= 0 && rightBiasX10 != stbV2LastRightBiasX10) { STBV2MotorState &right = stbV2Motors[rightIdx]; stbV2SendFrame(right.nodeIndex, STB_V2_CMD_SET_BIAS, right.localIndex, 0, rightBiasX10, 0, 0, 0); stbV2LastRightBiasX10 = rightBiasX10; } }',
    'int stbV2MoveBiasToward(int currentBiasX10, int targetBiasX10, int stepX10) { if (currentBiasX10 < targetBiasX10) return min(currentBiasX10 + stepX10, targetBiasX10); if (currentBiasX10 > targetBiasX10) return max(currentBiasX10 - stepX10, targetBiasX10); return currentBiasX10; }',
    'void stbV2ApplyGyroBiasTargets(int leftTargetBiasX10, int rightTargetBiasX10) { if (leftTargetBiasX10 != 0) { stbV2GyroAppliedRightBiasX10 = 0; stbV2GyroAppliedLeftBiasX10 = stbV2MoveBiasToward(stbV2GyroAppliedLeftBiasX10, leftTargetBiasX10, STB_V2_MOTION_GYRO_BIAS_SLEW_X10); } else if (rightTargetBiasX10 != 0) { stbV2GyroAppliedLeftBiasX10 = 0; stbV2GyroAppliedRightBiasX10 = stbV2MoveBiasToward(stbV2GyroAppliedRightBiasX10, rightTargetBiasX10, STB_V2_MOTION_GYRO_BIAS_SLEW_X10); } else { stbV2GyroAppliedLeftBiasX10 = stbV2MoveBiasToward(stbV2GyroAppliedLeftBiasX10, 0, STB_V2_MOTION_GYRO_BIAS_SLEW_X10); stbV2GyroAppliedRightBiasX10 = stbV2MoveBiasToward(stbV2GyroAppliedRightBiasX10, 0, STB_V2_MOTION_GYRO_BIAS_SLEW_X10); } stbV2SendBiasPair(stbV2GyroAppliedLeftBiasX10, stbV2GyroAppliedRightBiasX10); }',
    'void stbV2ClearBias() { stbV2GyroAppliedLeftBiasX10 = 0; stbV2GyroAppliedRightBiasX10 = 0; stbV2SendBiasPair(0, 0); }',
    'int8_t stbV2GyroActionDirection(int8_t action) { if (action == STB_V2_GYRO_ACTION_BOOST_RIGHT || action == STB_V2_GYRO_ACTION_TRIM_LEFT) return 1; if (action == STB_V2_GYRO_ACTION_BOOST_LEFT || action == STB_V2_GYRO_ACTION_TRIM_RIGHT) return -1; return 0; }',
    'int8_t stbV2GyroBoostActionForDirection(int8_t direction) { return direction > 0 ? STB_V2_GYRO_ACTION_BOOST_RIGHT : STB_V2_GYRO_ACTION_BOOST_LEFT; }',
    'int8_t stbV2GyroTrimActionForDirection(int8_t direction) { return direction > 0 ? STB_V2_GYRO_ACTION_TRIM_LEFT : STB_V2_GYRO_ACTION_TRIM_RIGHT; }',
    'int stbV2GyroTrimBiasForMotor(int8_t motorIdx, int baseSpeedPercent, float controlMagnitude) { if (motorIdx < 0) return -STB_V2_MOTION_GYRO_NEGATIVE_TRIM_MAX_X10; float nominalRpm = stbV2BoardConfig.maxRpm * static_cast<float>(constrain(abs(baseSpeedPercent), 1, 100)) / 100.0f; float measuredRpm = fabsf(static_cast<float>(stbV2Motors[motorIdx].measuredRpmX100) / 100.0f); float reductionRpm = constrain(STB_V2_MOTION_GYRO_TRIM_MIN_REDUCTION_RPM + (controlMagnitude * 0.38f), STB_V2_MOTION_GYRO_TRIM_MIN_REDUCTION_RPM, STB_V2_MOTION_GYRO_TRIM_MAX_REDUCTION_RPM); float desiredRpm = max(STB_V2_MOTION_GYRO_TRIM_MIN_RPM, measuredRpm - reductionRpm); if (nominalRpm <= 1.0f) return -STB_V2_MOTION_GYRO_NEGATIVE_TRIM_MAX_X10; int biasX10 = static_cast<int>(lroundf(((desiredRpm / nominalRpm) - 1.0f) * 1000.0f)); int trimEnvelopeX10 = constrain(static_cast<int>(lroundf(220.0f + (controlMagnitude * 20.0f))), 220, STB_V2_MOTION_GYRO_NEGATIVE_TRIM_MAX_X10); return constrain(biasX10, -trimEnvelopeX10, -STB_V2_MOTION_GYRO_MIN_BOOST_X10); }',
    'void stbV2BeginMotionPair(int32_t leftTicks, int32_t rightTicks, int leftSpeed, int rightSpeed, bool reverseMotion) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) return; if (STB_V2_DEBUG_MOTION) { Serial.print("DBG BEGIN pair leftTicks="); Serial.print(leftTicks); Serial.print(" rightTicks="); Serial.print(rightTicks); Serial.print(" leftSpeed="); Serial.print(leftSpeed); Serial.print(" rightSpeed="); Serial.print(rightSpeed); Serial.print(" reverse="); Serial.println(reverseMotion ? 1 : 0); } stbV2MotionReverse = reverseMotion; stbV2MotionIsTurn = (leftTicks < 0 && rightTicks > 0) || (leftTicks > 0 && rightTicks < 0); stbV2MotionLeftBaseSpeedPercent = abs(leftSpeed); stbV2MotionRightBaseSpeedPercent = abs(rightSpeed); stbV2PrepareGyroForMotion(); stbV2Motors[leftIdx].resetOffsetTicks = stbV2Motors[leftIdx].encoderTicks; stbV2Motors[rightIdx].resetOffsetTicks = stbV2Motors[rightIdx].encoderTicks; stbV2PrepareMotorMove(static_cast<uint8_t>(leftIdx), leftTicks, leftSpeed); stbV2PrepareMotorMove(static_cast<uint8_t>(rightIdx), rightTicks, rightSpeed); stbV2WaitMotorState(static_cast<uint8_t>(leftIdx), STB_V2_STATE_ARMED, 300UL); stbV2WaitMotorState(static_cast<uint8_t>(rightIdx), STB_V2_STATE_ARMED, 300UL); stbV2GoMotor(static_cast<uint8_t>(leftIdx)); stbV2GoMotor(static_cast<uint8_t>(rightIdx)); stbV2MotionContinuousActive = labs(leftTicks) >= 2000000000L && labs(rightTicks) >= 2000000000L; stbV2MotionDistanceActive = !stbV2MotionContinuousActive; stbV2MotionTargetDistanceCm = stbV2MotionDistanceActive && (leftTicks == rightTicks) ? stbV2TicksToCm(leftTicks) : 0.0f; stbV2MotionStartMs = millis(); if (stbV2MotionGyroAssist) stbV2ClearBias(); }',
    'void stbV2MoveMotorContinuousByIndex(uint8_t motorIndex, int speedPercent) { int32_t sentinel = speedPercent >= 0 ? 2147483647L : -2147483647L; stbV2PrepareMotorMove(motorIndex, sentinel, abs(speedPercent)); stbV2WaitMotorState(motorIndex, STB_V2_STATE_ARMED, 300UL); stbV2GoMotor(motorIndex); stbV2Motors[motorIndex].motionActive = true; }',
    'void stbV2MoveBySelector(const String& selector) { stbV2InitRuntime(); int8_t single = stbV2SelectorToSingleMotorIndex(selector); if (single >= 0) { stbV2MoveMotorContinuousByIndex(static_cast<uint8_t>(single), abs(stbV2Motors[single].lastSpeedPercent)); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); int leftSpeed = abs(stbV2Motors[leftIdx].lastSpeedPercent); int rightSpeed = abs(stbV2Motors[rightIdx].lastSpeedPercent); stbV2ApplyMotionBaseCalibration(leftSpeed, rightSpeed); stbV2ApplyGyroAssistSpeedCap(leftSpeed, rightSpeed); stbV2BeginMotionPair(2147483647L, 2147483647L, leftSpeed, rightSpeed, false); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL") stbV2MoveMotorContinuousByIndex(i, abs(stbV2Motors[i].lastSpeedPercent)); } }',
    'void stbV2ReverseBySelector(const String& selector) { stbV2InitRuntime(); int8_t single = stbV2SelectorToSingleMotorIndex(selector); if (single >= 0) { stbV2MoveMotorContinuousByIndex(static_cast<uint8_t>(single), -abs(stbV2Motors[single].lastSpeedPercent)); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); int leftSpeed = abs(stbV2Motors[leftIdx].lastSpeedPercent); int rightSpeed = abs(stbV2Motors[rightIdx].lastSpeedPercent); stbV2ApplyMotionBaseCalibration(leftSpeed, rightSpeed); stbV2ApplyGyroAssistSpeedCap(leftSpeed, rightSpeed); stbV2BeginMotionPair(-2147483647L, -2147483647L, leftSpeed, rightSpeed, true); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL") stbV2MoveMotorContinuousByIndex(i, -abs(stbV2Motors[i].lastSpeedPercent)); } }',
    'void stbV2StopMotorByIndex(uint8_t motorIndex) { unsigned long profileStartMs = millis(); STBV2MotorState &motor = stbV2Motors[motorIndex]; for (uint8_t attempt = 0; attempt < 2; ++attempt) { stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_SET_BIAS, motor.localIndex, 0, -1000, 0, 0, 0); delay(1); } delay(6); for (uint8_t attempt = 0; attempt < 3; ++attempt) { stbV2SendFrame(motor.nodeIndex, STB_V2_CMD_STOP, motor.localIndex, 0, 0, 0, 0, 0); stbV2PumpSerial(motor.nodeIndex); delay(2); } motor.motionActive = false; motor.busy = false; motor.currentState = STB_V2_STATE_IDLE; motor.appliedSpeedPercent = 0; motor.appliedPwm = 0; motor.timedMoveStopAtMs = 0UL; stbV2ProfileMotionLine(String("stop_motor_") + stbV2MotorName(motorIndex), millis() - profileStartMs); }',
    'void stbV2StopBySelector(const String& selector, bool aggressive = false) { unsigned long profileStartMs = millis(); int8_t single = stbV2SelectorToSingleMotorIndex(selector); if (single >= 0) { if (aggressive) { stbV2SendFrame(stbV2Motors[single].nodeIndex, STB_V2_CMD_STOP_ALL, stbV2Motors[single].localIndex, 0, 0, 0, 0, 0); stbV2PumpSerial(stbV2Motors[single].nodeIndex); } stbV2StopMotorByIndex(static_cast<uint8_t>(single)); stbV2ProfileMotionLine(String("stop_") + selector, millis() - profileStartMs); return; } bool stopMotionGroup = selector == "MOTION" || selector == "ALL"; uint8_t stopCmd = aggressive ? STB_V2_CMD_STOP_ALL : STB_V2_CMD_STOP; if (stopMotionGroup) { if (!aggressive) { for (uint8_t attempt = 0; attempt < 2; ++attempt) { stbV2SendFrame(0, STB_V2_CMD_SET_BIAS, 0xFF, 0, -1000, 0, 0, 0); stbV2SendFrame(1, STB_V2_CMD_SET_BIAS, 0xFF, 0, -1000, 0, 0, 0); stbV2PumpSerial(0); stbV2PumpSerial(1); delay(1); } delay(6); } for (uint8_t attempt = 0; attempt < 3; ++attempt) { stbV2SendFrame(0, stopCmd, 0xFF, 0, 0, 0, 0, 0); stbV2SendFrame(1, stopCmd, 0xFF, 0, 0, 0, 0, 0); stbV2PumpSerial(0); stbV2PumpSerial(1); delay(2); } } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2SelectorMatchesMotor(selector, i)) continue; stbV2Motors[i].motionActive = false; stbV2Motors[i].busy = false; stbV2Motors[i].currentState = STB_V2_STATE_IDLE; stbV2Motors[i].appliedSpeedPercent = 0; stbV2Motors[i].appliedPwm = 0; stbV2Motors[i].timedMoveStopAtMs = 0UL; if (!stopMotionGroup) stbV2StopMotorByIndex(i); } stbV2MotionContinuousActive = false; stbV2MotionDistanceActive = false; stbV2MotionIsTurn = false; stbV2MotionTargetDistanceCm = 0.0f; stbV2GyroIntegral = 0.0f; stbV2ClearBias(); stbV2ProfileMotionLine(String("stop_") + selector, millis() - profileStartMs); }',
    'int32_t stbV2DistanceValueToMm(float value, const String& unit) { float magnitude = fabsf(value); float distanceCm = magnitude; if (unit == "MM") distanceCm = magnitude / 10.0f; else if (unit == "M") distanceCm = magnitude * 100.0f; else if (unit == "REV") distanceCm = magnitude * stbV2WheelCircumferenceCm(); else if (unit == "DEG") distanceCm = (magnitude / 360.0f) * stbV2WheelCircumferenceCm(); return lroundf((value < 0.0f ? -distanceCm : distanceCm) * 10.0f); }',
    'int32_t stbV2TurnValueToWheelDistanceMm(float value, const String& unit) { float magnitude = fabsf(value); float angleDeg = magnitude; if (unit == "REV") angleDeg = magnitude * 360.0f; else if (unit == "RAD") angleDeg = magnitude * 57.2957795f; float arcCm = (3.1415926f * stbV2BoardConfig.trackWidthCm) * (angleDeg / 360.0f); return lroundf(arcCm * 10.0f); }',
    'void stbV2MoveDistanceByIndex(uint8_t motorIndex, int32_t distanceMm, int speedPercent) { int32_t ticks = stbV2CmToTicks(static_cast<float>(distanceMm) / 10.0f); if (distanceMm < 0) ticks = -ticks; if (speedPercent == 0) speedPercent = abs(stbV2Motors[motorIndex].lastSpeedPercent); stbV2PrepareMotorMove(motorIndex, ticks, abs(speedPercent)); stbV2WaitMotorState(motorIndex, STB_V2_STATE_ARMED, 300UL); stbV2GoMotor(motorIndex); }',
    'void stbV2MoveDistanceBySelector(const String& selector, int32_t distanceMm, int speedPercent) { if (STB_V2_DEBUG_MOTION) { Serial.print("DBG MOVE_DIST selector="); Serial.print(selector); Serial.print(" mm="); Serial.print(distanceMm); Serial.print(" speedArg="); Serial.println(speedPercent); } stbV2InitRuntime(); int8_t single = stbV2SelectorToSingleMotorIndex(selector); if (single >= 0) { stbV2MoveDistanceByIndex(static_cast<uint8_t>(single), distanceMm, speedPercent); return; } if (selector == "MOTION" && stbV2HasMotionPair()) { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); int leftSpeed = abs(stbV2Motors[leftIdx].lastSpeedPercent); int rightSpeed = abs(stbV2Motors[rightIdx].lastSpeedPercent); if (speedPercent > 0) { stbV2ScaleMotionPairSpeeds(speedPercent, leftSpeed, rightSpeed); } stbV2ApplyMotionBaseCalibration(leftSpeed, rightSpeed); stbV2ApplyGyroAssistSpeedCap(leftSpeed, rightSpeed); if (STB_V2_DEBUG_MOTION) { Serial.print("DBG MOVE_DIST pair leftSpeed="); Serial.print(leftSpeed); Serial.print(" rightSpeed="); Serial.println(rightSpeed); } int32_t ticks = stbV2CmToTicks(static_cast<float>(distanceMm) / 10.0f); if (distanceMm < 0) ticks = -ticks; stbV2BeginMotionPair(ticks, ticks, leftSpeed, rightSpeed, distanceMm < 0); return; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (selector == "ALL") stbV2MoveDistanceByIndex(i, distanceMm, speedPercent); } }',
    'void stbV2MoveDistanceBlocking(const String& selector, int32_t distanceMm, int speedPercent) { unsigned long profileStartMs = millis(); if (distanceMm == 0) { stbV2StopBySelector(selector); stbV2ProfileMotionLine(String("move_distance_zero_") + selector, millis() - profileStartMs); return; } stbV2MoveDistanceBySelector(selector, distanceMm, speedPercent); unsigned long waitStartMs = millis(); stbV2WaitForSelectorIdle(selector, 120000UL); stbV2ProfileMotionLine(String("move_wait_") + selector, millis() - waitStartMs); if (STB_V2_ENABLE_FINAL_HEADING_CORRECTION && stbV2MotionGyroAssist && selector == "MOTION" && stbV2Gyro.ready) { unsigned long correctionStartMs = millis(); delay(60); stbV2UpdateGyro(); float finalError = stbV2WrapAngleDeg(stbV2Gyro.angleDeg); if (fabsf(finalError) > 2.0f) { String turnSide = finalError > 0.0f ? "RIGHT" : "LEFT"; stbV2TurnByAmount(turnSide, fabsf(finalError), "DEGREES", 0); } stbV2ProfileMotionLine(String("move_final_heading_") + selector, millis() - correctionStartMs); } stbV2ProfileMotionLine(String("move_total_") + selector, millis() - profileStartMs); }',
    'void stbV2TurnContinuous(const String& side) { if (!stbV2HasMotionPair()) return; int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); int turnSpeed = max(abs(stbV2Motors[leftIdx].lastSpeedPercent), abs(stbV2Motors[rightIdx].lastSpeedPercent)); turnSpeed = constrain(turnSpeed, 35, 100); if (side == "RIGHT") stbV2BeginMotionPair(2147483647L, -2147483647L, turnSpeed, turnSpeed, false); else stbV2BeginMotionPair(-2147483647L, 2147483647L, turnSpeed, turnSpeed, false); }',
    'float stbV2TurnValueToDegrees(float value, const String& unit) { float magnitude = fabsf(value); if (unit == "DEGREES" || unit == "DEG") { return magnitude; } float wheelDistanceCm = magnitude * stbV2WheelCircumferenceCm(); float headingChangeDeg = (wheelDistanceCm / (3.1415926f * stbV2BoardConfig.trackWidthCm)) * 360.0f; return headingChangeDeg; }',
    'void stbV2TurnByAmount(const String& side, float value, const String& unit, int speedPercent) { unsigned long profileStartMs = millis(); if (!stbV2HasMotionPair()) return; int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); int turnSpeed = max(abs(stbV2Motors[leftIdx].lastSpeedPercent), abs(stbV2Motors[rightIdx].lastSpeedPercent)); if (speedPercent > 0) { turnSpeed = abs(speedPercent); } turnSpeed = constrain(turnSpeed, 45, 100); bool hasGyro = stbV2PrepareTurnGyro(); float targetAngleDeg = hasGyro ? stbV2TurnValueToDegrees(value, unit) : 0.0f; if (hasGyro && targetAngleDeg > 1.0f) { stbV2UpdateGyro(); float startAngle = stbV2Gyro.angleDeg; String activeSide = ""; int activeSpeed = 0; unsigned long turnStartMs = millis(); unsigned long timeoutMs = static_cast<unsigned long>((targetAngleDeg / 90.0f) * 3800.0f) + 2500UL; timeoutMs = constrain(timeoutMs, 2500UL, 12000UL); float lastProgressDeg = 0.0f; unsigned long lastProgressMs = millis(); while (millis() - turnStartMs < timeoutMs) { stbV2UpdateGyro(); float actualTurn = fabsf(stbV2WrapAngleDeg(stbV2Gyro.angleDeg - startAngle)); float error = targetAngleDeg - actualTurn; if (fabsf(error) <= STB_V2_TURN_GYRO_TOLERANCE_DEG) break; if (fabsf(actualTurn - lastProgressDeg) >= STB_V2_TURN_GYRO_STALL_MIN_PROGRESS_DEG) { lastProgressDeg = actualTurn; lastProgressMs = millis(); } else if (millis() - lastProgressMs >= STB_V2_TURN_GYRO_STALL_CANCEL_MS) { stbV2ProfileMotionLine(String("turn_gyro_cancel_stall"), millis() - lastProgressMs); break; } float absError = fabsf(error); int corrSpeed = absError > 8.0f ? 100 : 90; String corrSide = error >= 0.0f ? side : ((side == "RIGHT") ? "LEFT" : "RIGHT"); if (activeSide != corrSide || activeSpeed != corrSpeed) { if (activeSide.length() > 0) { stbV2StopBySelector("MOTION", true); delay(12); } if (corrSide == "RIGHT") { stbV2BeginMotionPair(2147483647L, -2147483647L, corrSpeed, corrSpeed, false); } else { stbV2BeginMotionPair(-2147483647L, 2147483647L, corrSpeed, corrSpeed, false); } activeSide = corrSide; activeSpeed = corrSpeed; } unsigned long sampleStartMs = millis(); while (millis() - sampleStartMs < 10UL) { stbV2RuntimeTick(); delay(2); } } if (activeSide.length() > 0) { stbV2StopBySelector("MOTION", true); delay(20); } stbV2ProfileMotionLine(String("turn_gyro_total"), millis() - turnStartMs); stbV2ProfileMotionLine(String("turn_total"), millis() - profileStartMs); return; } int32_t wheelDistanceMm = stbV2TurnValueToWheelDistanceMm(value, unit); int32_t wheelTicks = stbV2CmToTicks(static_cast<float>(wheelDistanceMm) / 10.0f); if (side == "RIGHT") { stbV2BeginMotionPair(wheelTicks, -wheelTicks, turnSpeed, turnSpeed, false); } else { stbV2BeginMotionPair(-wheelTicks, wheelTicks, turnSpeed, turnSpeed, false); } stbV2WaitForSelectorIdle("MOTION", 15000UL); stbV2ProfileMotionLine(String("turn_odometry_fallback"), millis() - profileStartMs); }',
    'unsigned long stbV2DurationToMs(float value, const String& unit) { return unit == "SECONDS" ? static_cast<unsigned long>(max(0.0f, value) * 1000.0f) : static_cast<unsigned long>(max(0.0f, value)); }',
    'void stbV2StopAndSettle(const String& selector, unsigned long settleMs) { stbV2StopBySelector(selector); unsigned long startMs = millis(); while (millis() - startMs < settleMs) { stbV2RuntimeTick(); delay(2); } stbV2RuntimeTick(); }',
    'void stbV2MoveForDurationAsync(const String& selector, int speedPercent, unsigned long durationMs) { if (speedPercent != 0) { stbV2SetSpeedBySelector(selector, abs(speedPercent)); } if (speedPercent >= 0) stbV2MoveBySelector(selector); else stbV2ReverseBySelector(selector); for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i)) stbV2Motors[i].timedMoveStopAtMs = millis() + durationMs; } }',
    'void stbV2MoveForDurationBlocking(const String& selector, int speedPercent, unsigned long durationMs) { stbV2MoveForDurationAsync(selector, speedPercent, durationMs); stbV2SafeDelay(durationMs); stbV2StopAndSettle(selector, 220UL); }',
    'void stbV2MoveForDurationUsingStoredSpeedAsync(const String& selector, bool reverse, unsigned long durationMs) { if (reverse) stbV2ReverseBySelector(selector); else stbV2MoveBySelector(selector); for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i)) stbV2Motors[i].timedMoveStopAtMs = millis() + durationMs; } }',
    'void stbV2MoveForDurationUsingStoredSpeedBlocking(const String& selector, bool reverse, unsigned long durationMs) { stbV2MoveForDurationUsingStoredSpeedAsync(selector, reverse, durationMs); stbV2SafeDelay(durationMs); stbV2StopAndSettle(selector, 220UL); }',
    'void stbV2SafeDelay(unsigned long durationMs) { unsigned long startMs = millis(); while (millis() - startMs < durationMs) { stbV2RuntimeTick(); delay(2); } }',
    'bool stbV2MotorsConfigured() { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].configured && stbV2Motors[i].enabled) return true; } return false; }',
    'float stbV2AverageMetricBySelector(const String& selector, uint8_t metricType) { float total = 0.0f; uint8_t count = 0; for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (!stbV2SelectorMatchesMotor(selector, i)) continue; if (metricType == 0) total += static_cast<float>(stbV2Motors[i].lastSpeedPercent); else if (metricType == 1) total += static_cast<float>(stbV2Motors[i].measuredRpmX100) / 100.0f; else if (metricType == 2) total += static_cast<float>(stbV2Motors[i].encoderTicks - stbV2Motors[i].resetOffsetTicks); else total += stbV2TicksToCm(stbV2Motors[i].encoderTicks - stbV2Motors[i].resetOffsetTicks); count++; } return count == 0 ? 0.0f : total / static_cast<float>(count); }',
    'float stbV2GetStoredSpeedPercent(const String& selector) { return stbV2AverageMetricBySelector(selector, 0); }',
    'float stbV2GetCurrentMotorRpm(const String& selector) { return stbV2AverageMetricBySelector(selector, 1); }',
    'float stbV2GetEncoderValue(const String& selector) { return stbV2AverageMetricBySelector(selector, 2); }',
    'float stbV2GetDistanceCm(const String& selector) { return stbV2AverageMetricBySelector(selector, 3); }',
    'bool stbV2IsMotorMoving(const String& selector) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i) && (stbV2Motors[i].motionActive || stbV2Motors[i].busy)) return true; } return false; }',
    'void stbV2ResetDistanceBySelector(const String& selector) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i)) stbV2Motors[i].resetOffsetTicks = stbV2Motors[i].encoderTicks; } }',
    'String stbV2StopReasonText(uint16_t reason) { if (reason == STB_V2_STATE_DONE) return String("COMPLETADO"); if (reason == STB_V2_STATE_FAULT) return String("FALLA"); if (reason == STB_V2_STATE_RUNNING) return String("EN_MOVIMIENTO"); if (reason == STB_V2_STATE_ARMED) return String("PREPARADO"); return String("DETENIDO"); }',
    'String stbV2GetLastStopReason(const String& selector) { for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2SelectorMatchesMotor(selector, i)) return stbV2StopReasonText(stbV2Motors[i].lastStopReason); } return String("NINGUNO"); }',
    'int stbV2GetLastErrorCode(uint8_t nodeIndex) { return nodeIndex < STB_V2_NODE_COUNT ? static_cast<int>(stbV2Nodes[nodeIndex].lastErrorCode) : -1; }',
    'void stbV2ConfigureTriggerBySelector(const String& triggerSelector, bool greaterThan, int threshold, const String& targetSelector) { (void)triggerSelector; (void)greaterThan; (void)threshold; (void)targetSelector; }',
    'void stbV2DisableTriggerBySelector(const String& triggerSelector) { (void)triggerSelector; }',
    'void stbV2DisableAllTriggers() {}',
    'void stbV2RunGyroSupervisor() { if (stbV2MotionIsTurn) return; if (!stbV2MotionContinuousActive && !stbV2MotionDistanceActive) return; if (!stbV2GyroAssistReady()) return; if (millis() - stbV2MotionStartMs < STB_V2_MOTION_GYRO_ENGAGE_DELAY_MS) return; int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx < 0 || rightIdx < 0) return; if (!stbV2Motors[leftIdx].busy && !stbV2Motors[rightIdx].busy) { stbV2MotionContinuousActive = false; stbV2MotionDistanceActive = false; stbV2MotionTargetDistanceCm = 0.0f; stbV2GyroIntegral = 0.0f; stbV2ClearBias(); return; } unsigned long now = millis(); if (stbV2LastGyroSupervisorMs == 0UL) { stbV2LastGyroSupervisorMs = now; return; } unsigned long elapsedMs = now - stbV2LastGyroSupervisorMs; if (elapsedMs < STB_V2_GYRO_SUPERVISOR_INTERVAL_MS) return; float dt = static_cast<float>(elapsedMs) / 1000.0f; if (dt <= 0.0f) return; stbV2LastGyroSupervisorMs = now; float rawAngle = stbV2WrapAngleDeg(stbV2Gyro.angleDeg); float blendedAngle = stbV2GyroFilteredAngle + (STB_V2_GYRO_ANGLE_FILTER_ALPHA * stbV2WrapAngleDeg(rawAngle - stbV2GyroFilteredAngle)); float rawRate = stbV2WrapAngleDeg(blendedAngle - stbV2LastGyroAngle) / dt; stbV2GyroFilteredRate = (stbV2GyroFilteredRate * (1.0f - STB_V2_GYRO_RATE_FILTER_ALPHA)) + (rawRate * STB_V2_GYRO_RATE_FILTER_ALPHA); stbV2GyroFilteredAngle = blendedAngle; stbV2LastGyroAngle = blendedAngle; float angle = stbV2WrapAngleDeg(stbV2GyroFilteredAngle); float controlAngle = stbV2MotionReverse ? -angle : angle; float controlRate = stbV2MotionReverse ? -stbV2GyroFilteredRate : stbV2GyroFilteredRate; float errorAngle = fabsf(controlAngle) < STB_V2_MOTION_GYRO_DEADBAND_DEG ? 0.0f : controlAngle; float absErrorDeg = fabsf(errorAngle); if (absErrorDeg <= STB_V2_MOTION_GYRO_DEADBAND_DEG && fabsf(controlRate) < 2.0f) { stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateActionCount = 0; stbV2GyroActionSinceMs = 0UL; stbV2GyroPolarityProbeStartMs = 0UL; stbV2GyroIntegral = 0.0f; stbV2DebugGyroMove(String("STRAIGHT"), now, angle, controlRate, errorAngle, 0.0f, 0, 0, leftIdx, rightIdx); stbV2ApplyGyroBiasTargets(0, 0); return; } float strongCorrectionMix = 0.0f; if (absErrorDeg > STB_V2_MOTION_GYRO_STRONG_CORRECTION_START_DEG) { strongCorrectionMix = constrain((absErrorDeg - STB_V2_MOTION_GYRO_STRONG_CORRECTION_START_DEG) / (STB_V2_MOTION_GYRO_STRONG_CORRECTION_MAX_DEG - STB_V2_MOTION_GYRO_STRONG_CORRECTION_START_DEG), 0.0f, 1.0f); } float gainBoost = 1.0f + ((STB_V2_MOTION_GYRO_STRONG_GAIN_MAX - 1.0f) * strongCorrectionMix); float biasBoost = 1.0f + ((STB_V2_MOTION_GYRO_STRONG_BIAS_MAX - 1.0f) * strongCorrectionMix); stbV2GyroIntegral = constrain(stbV2GyroIntegral + (errorAngle * dt), -25.0f, 25.0f); float correction = constrain(((errorAngle * STB_V2_MOTION_GYRO_KP) + (stbV2GyroIntegral * STB_V2_MOTION_GYRO_KI) + (controlRate * STB_V2_MOTION_GYRO_KD)) * gainBoost, -35.0f, 35.0f); float signedCorrection = correction * static_cast<float>(stbV2GyroCorrectionPolarity) * static_cast<float>(STB_V2_GYRO_BIAS_POLARITY); bool leftSaturated = abs(stbV2Motors[leftIdx].appliedPwm) >= STB_V2_MOTION_GYRO_SATURATION_PWM; bool rightSaturated = abs(stbV2Motors[rightIdx].appliedPwm) >= STB_V2_MOTION_GYRO_SATURATION_PWM; int8_t desiredAction = signedCorrection > 0.0f ? STB_V2_GYRO_ACTION_BOOST_RIGHT : STB_V2_GYRO_ACTION_BOOST_LEFT; if (desiredAction == STB_V2_GYRO_ACTION_BOOST_LEFT && leftSaturated) desiredAction = STB_V2_GYRO_ACTION_TRIM_RIGHT; if (desiredAction == STB_V2_GYRO_ACTION_BOOST_RIGHT && rightSaturated) desiredAction = STB_V2_GYRO_ACTION_TRIM_LEFT; if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_NONE) { if (desiredAction != stbV2GyroCandidateAction) { stbV2GyroCandidateAction = desiredAction; stbV2GyroCandidateActionCount = 1; } else if (stbV2GyroCandidateActionCount < STB_V2_MOTION_GYRO_ACTION_CONFIRM_SAMPLES) { stbV2GyroCandidateActionCount++; } if (stbV2GyroCandidateActionCount >= STB_V2_MOTION_GYRO_ACTION_CONFIRM_SAMPLES) { stbV2GyroActiveAction = desiredAction; stbV2GyroActionSinceMs = now; stbV2GyroPolarityProbeStartMs = 0UL; } } else if (desiredAction != stbV2GyroActiveAction && now - stbV2GyroActionSinceMs >= STB_V2_MOTION_GYRO_ACTION_HOLD_MS) { if (desiredAction != stbV2GyroCandidateAction) { stbV2GyroCandidateAction = desiredAction; stbV2GyroCandidateActionCount = 1; } else if (stbV2GyroCandidateActionCount < STB_V2_MOTION_GYRO_ACTION_CONFIRM_SAMPLES) { stbV2GyroCandidateActionCount++; } if (stbV2GyroCandidateActionCount >= STB_V2_MOTION_GYRO_ACTION_CONFIRM_SAMPLES) { stbV2GyroActiveAction = desiredAction; stbV2GyroActionSinceMs = now; stbV2GyroCandidateActionCount = 0; stbV2GyroPolarityProbeStartMs = 0UL; } } else { stbV2GyroCandidateAction = desiredAction; stbV2GyroCandidateActionCount = 0; } if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_NONE) { stbV2DebugGyroMove(String("WAIT_ACTION"), now, angle, controlRate, errorAngle, correction, 0, 0, leftIdx, rightIdx); stbV2ApplyGyroBiasTargets(0, 0); return; } if (!stbV2GyroPolarityLocked && absErrorDeg >= STB_V2_MOTION_GYRO_POLARITY_MIN_ERROR_DEG) { if (stbV2GyroPolarityProbeStartMs == 0UL) { stbV2GyroPolarityProbeStartMs = now; stbV2GyroPolarityProbeStartAbsError = absErrorDeg; } else if (now - stbV2GyroPolarityProbeStartMs >= STB_V2_MOTION_GYRO_POLARITY_LEARN_MS) { if (absErrorDeg > stbV2GyroPolarityProbeStartAbsError + STB_V2_MOTION_GYRO_POLARITY_GROWTH_DEG) { stbV2GyroCorrectionPolarity = -stbV2GyroCorrectionPolarity; stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateActionCount = 0; stbV2GyroActionSinceMs = 0UL; stbV2GyroIntegral = 0.0f; stbV2GyroPolarityProbeStartMs = 0UL; stbV2DebugGyroMove(String("POLARITY_FLIP"), now, angle, controlRate, errorAngle, correction, 0, 0, leftIdx, rightIdx); stbV2ApplyGyroBiasTargets(0, 0); return; } stbV2GyroPolarityLocked = true; } } int magnitudeX10 = constrain(static_cast<int>(roundf(fabsf(correction) * 12.0f * biasBoost)), STB_V2_MOTION_GYRO_MIN_BOOST_X10, STB_V2_MOTION_GYRO_TRIM_MAX_BIAS_X10); int leftTargetBiasX10 = 0; int rightTargetBiasX10 = 0; String phase = String("ONE_NONE_P") + String(stbV2GyroCorrectionPolarity); if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_BOOST_LEFT) { leftTargetBiasX10 = magnitudeX10; phase = String("ONE_BOOST_LEFT_P") + String(stbV2GyroCorrectionPolarity); } else if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_BOOST_RIGHT) { rightTargetBiasX10 = magnitudeX10; phase = String("ONE_BOOST_RIGHT_P") + String(stbV2GyroCorrectionPolarity); } else if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_TRIM_LEFT) { leftTargetBiasX10 = -min(magnitudeX10, STB_V2_MOTION_GYRO_NEGATIVE_TRIM_MAX_X10); phase = String("ONE_TRIM_LEFT_P") + String(stbV2GyroCorrectionPolarity); } else if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_TRIM_RIGHT) { rightTargetBiasX10 = -min(magnitudeX10, STB_V2_MOTION_GYRO_NEGATIVE_TRIM_MAX_X10); phase = String("ONE_TRIM_RIGHT_P") + String(stbV2GyroCorrectionPolarity); } stbV2DebugGyroMove(phase, now, angle, controlRate, errorAngle, correction, leftTargetBiasX10, rightTargetBiasX10, leftIdx, rightIdx); stbV2ApplyGyroBiasTargets(leftTargetBiasX10, rightTargetBiasX10); }',
    'void stbV2RunSingleWheelGyroSupervisor() {',
    '  if (stbV2MotionIsTurn || (!stbV2MotionContinuousActive && !stbV2MotionDistanceActive) || !stbV2GyroAssistReady()) return;',
    '  unsigned long now = millis();',
    '  if (now - stbV2MotionStartMs < STB_V2_MOTION_GYRO_ENGAGE_DELAY_MS) return;',
    '  int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT);',
    '  int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT);',
    '  if (leftIdx < 0 || rightIdx < 0) return;',
    '  if (!stbV2Motors[leftIdx].busy && !stbV2Motors[rightIdx].busy) { stbV2MotionContinuousActive = false; stbV2MotionDistanceActive = false; stbV2MotionTargetDistanceCm = 0.0f; stbV2GyroIntegral = 0.0f; stbV2ClearBias(); return; }',
    '  if (stbV2LastGyroSupervisorMs == 0UL) { stbV2LastGyroSupervisorMs = now; return; }',
    '  unsigned long elapsedMs = now - stbV2LastGyroSupervisorMs;',
    '  if (elapsedMs < STB_V2_GYRO_SUPERVISOR_INTERVAL_MS) return;',
    '  float dt = static_cast<float>(elapsedMs) / 1000.0f;',
    '  if (dt <= 0.0f) return;',
    '  stbV2LastGyroSupervisorMs = now;',
    '  float rawAngle = stbV2WrapAngleDeg(stbV2Gyro.angleDeg);',
    '  float blendedAngle = stbV2GyroFilteredAngle + (STB_V2_GYRO_ANGLE_FILTER_ALPHA * stbV2WrapAngleDeg(rawAngle - stbV2GyroFilteredAngle));',
    '  float rawRate = stbV2WrapAngleDeg(blendedAngle - stbV2LastGyroAngle) / dt;',
    '  stbV2GyroFilteredRate = (stbV2GyroFilteredRate * (1.0f - STB_V2_GYRO_RATE_FILTER_ALPHA)) + (rawRate * STB_V2_GYRO_RATE_FILTER_ALPHA);',
    '  stbV2GyroFilteredAngle = blendedAngle;',
    '  stbV2LastGyroAngle = blendedAngle;',
    '  float angle = stbV2WrapAngleDeg(blendedAngle);',
    '  float controlAngle = stbV2MotionReverse ? -angle : angle;',
    '  float controlRate = stbV2MotionReverse ? -stbV2GyroFilteredRate : stbV2GyroFilteredRate;',
    '  float absErrorDeg = fabsf(controlAngle);',
    '  if (absErrorDeg <= STB_V2_MOTION_GYRO_DEADBAND_DEG) {',
    '    stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateActionCount = 0; stbV2GyroCorrectionDirection = 0; stbV2GyroActionSinceMs = 0UL; stbV2GyroSaturationSinceMs = 0UL; stbV2GyroPolarityProbeStartMs = 0UL; stbV2GyroIntegral = 0.0f;',
    '    stbV2DebugGyroMove(String("STRAIGHT"), now, angle, controlRate, 0.0f, 0.0f, 0, 0, leftIdx, rightIdx);',
    '    stbV2ClearBias();',
    '    return;',
    '  }',
    '  float errorSign = controlAngle > 0.0f ? 1.0f : -1.0f;',
    '  float awayRate = controlRate * errorSign;',
    '  if (now < stbV2GyroReleaseUntilMs && absErrorDeg < STB_V2_MOTION_GYRO_REENGAGE_ANGLE_DEG) { stbV2DebugGyroMove(String("COAST"), now, angle, controlRate, controlAngle, 0.0f, 0, 0, leftIdx, rightIdx); stbV2ClearBias(); return; }',
    '  if (now >= stbV2GyroReleaseUntilMs) stbV2GyroReleaseUntilMs = 0UL;',
    '  float releaseAngleDeg = constrain(fabsf(controlRate) * STB_V2_MOTION_GYRO_RELEASE_LOOKAHEAD_S, STB_V2_MOTION_GYRO_RELEASE_MIN_ANGLE_DEG, STB_V2_MOTION_GYRO_RELEASE_MAX_ANGLE_DEG);',
    '  if (awayRate <= -STB_V2_MOTION_GYRO_RELEASE_MIN_RATE_DEG_S && absErrorDeg <= releaseAngleDeg) { stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateActionCount = 0; stbV2GyroCorrectionDirection = 0; stbV2GyroActionSinceMs = 0UL; stbV2GyroSaturationSinceMs = 0UL; stbV2GyroPolarityProbeStartMs = 0UL; stbV2GyroReleaseUntilMs = now + STB_V2_MOTION_GYRO_RELEASE_COAST_MS; stbV2DebugGyroMove(String("PREDICTIVE_RELEASE"), now, angle, controlRate, controlAngle, 0.0f, 0, 0, leftIdx, rightIdx); stbV2ClearBias(); return; }',
    '  float rateContribution = awayRate > 0.0f ? awayRate * STB_V2_MOTION_GYRO_KD : 0.0f;',
    '  float strongMix = constrain((absErrorDeg - STB_V2_MOTION_GYRO_STRONG_CORRECTION_START_DEG) / (STB_V2_MOTION_GYRO_STRONG_CORRECTION_MAX_DEG - STB_V2_MOTION_GYRO_STRONG_CORRECTION_START_DEG), 0.0f, 1.0f);',
    '  float gainBoost = 1.0f + ((STB_V2_MOTION_GYRO_STRONG_GAIN_MAX - 1.0f) * strongMix);',
    '  float biasBoost = 1.0f + ((STB_V2_MOTION_GYRO_STRONG_BIAS_MAX - 1.0f) * strongMix);',
    '  float controlMagnitude = constrain(((absErrorDeg * STB_V2_MOTION_GYRO_KP) + rateContribution) * gainBoost, 0.0f, 35.0f);',
    '  float correctionForDebug = controlMagnitude * errorSign;',
    '  int8_t direction = static_cast<int8_t>(errorSign) * stbV2GyroCorrectionPolarity * STB_V2_GYRO_BIAS_POLARITY;',
    '  int8_t boostAction = stbV2GyroBoostActionForDirection(direction);',
    '  if (direction != stbV2GyroCorrectionDirection) {',
    '    if (boostAction != stbV2GyroCandidateAction) { stbV2GyroCandidateAction = boostAction; stbV2GyroCandidateActionCount = 1; } else if (stbV2GyroCandidateActionCount < STB_V2_MOTION_GYRO_ACTION_CONFIRM_SAMPLES) { stbV2GyroCandidateActionCount++; }',
    '    stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroActionSinceMs = 0UL; stbV2GyroSaturationSinceMs = 0UL; stbV2GyroPolarityProbeStartMs = 0UL;',
    '    stbV2ClearBias();',
    '    if (stbV2GyroCandidateActionCount < STB_V2_MOTION_GYRO_ACTION_CONFIRM_SAMPLES) { stbV2DebugGyroMove(String("WAIT_DIRECTION"), now, angle, controlRate, controlAngle, correctionForDebug, 0, 0, leftIdx, rightIdx); return; }',
    '    stbV2GyroCorrectionDirection = direction; stbV2GyroActiveAction = boostAction; stbV2GyroActionSinceMs = now; stbV2GyroCandidateActionCount = 0;',
    '  }',
    '  bool activeBoostSaturated = (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_BOOST_LEFT && abs(stbV2Motors[leftIdx].appliedPwm) >= STB_V2_MOTION_GYRO_SATURATION_PWM) || (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_BOOST_RIGHT && abs(stbV2Motors[rightIdx].appliedPwm) >= STB_V2_MOTION_GYRO_SATURATION_PWM);',
    '  if (activeBoostSaturated) {',
    '    if (stbV2GyroSaturationSinceMs == 0UL) stbV2GyroSaturationSinceMs = now;',
    '    if (now - stbV2GyroSaturationSinceMs >= STB_V2_MOTION_GYRO_SATURATION_CONFIRM_MS) { stbV2GyroActiveAction = stbV2GyroTrimActionForDirection(direction); stbV2GyroActionSinceMs = now; stbV2GyroSaturationSinceMs = 0UL; }',
    '  } else if (stbV2GyroActionDirection(stbV2GyroActiveAction) == direction) {',
    '    stbV2GyroSaturationSinceMs = 0UL;',
    '  }',
    '  if (!stbV2GyroPolarityLocked && absErrorDeg >= STB_V2_MOTION_GYRO_POLARITY_MIN_ERROR_DEG) {',
    '    if (stbV2GyroPolarityProbeStartMs == 0UL) { stbV2GyroPolarityProbeStartMs = now; stbV2GyroPolarityProbeStartAbsError = absErrorDeg; }',
    '    else if (now - stbV2GyroPolarityProbeStartMs >= STB_V2_MOTION_GYRO_POLARITY_LEARN_MS) {',
    '      if (absErrorDeg > stbV2GyroPolarityProbeStartAbsError + STB_V2_MOTION_GYRO_POLARITY_GROWTH_DEG) { stbV2GyroCorrectionPolarity = -stbV2GyroCorrectionPolarity; stbV2GyroPolarityLocked = true; stbV2GyroPolarityLearned = true; stbV2GyroCorrectionDirection = 0; stbV2GyroActiveAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateAction = STB_V2_GYRO_ACTION_NONE; stbV2GyroCandidateActionCount = 0; stbV2GyroSaturationSinceMs = 0UL; stbV2GyroPolarityProbeStartMs = 0UL; stbV2DebugGyroMove(String("POLARITY_FLIP"), now, angle, controlRate, controlAngle, correctionForDebug, 0, 0, leftIdx, rightIdx); stbV2ClearBias(); return; }',
    '      stbV2GyroPolarityLocked = true; stbV2GyroPolarityLearned = true;',
    '    }',
    '  }',
    '  int magnitudeX10 = constrain(static_cast<int>(roundf(controlMagnitude * 12.0f * biasBoost)), STB_V2_MOTION_GYRO_MIN_BOOST_X10, STB_V2_MOTION_GYRO_TRIM_MAX_BIAS_X10);',
    '  if (!stbV2GyroPolarityLocked) magnitudeX10 = min(magnitudeX10, STB_V2_MOTION_GYRO_UNLEARNED_MAX_BOOST_X10);',
    '  int leftTargetBiasX10 = 0; int rightTargetBiasX10 = 0; String phase;',
    '  if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_BOOST_LEFT) { leftTargetBiasX10 = magnitudeX10; phase = String("ONE_BOOST_LEFT_P") + String(stbV2GyroCorrectionPolarity); }',
    '  else if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_BOOST_RIGHT) { rightTargetBiasX10 = magnitudeX10; phase = String("ONE_BOOST_RIGHT_P") + String(stbV2GyroCorrectionPolarity); }',
    '  else if (stbV2GyroActiveAction == STB_V2_GYRO_ACTION_TRIM_LEFT) { leftTargetBiasX10 = stbV2GyroTrimBiasForMotor(leftIdx, stbV2MotionLeftBaseSpeedPercent, controlMagnitude); phase = String("ONE_TRIM_LEFT_P") + String(stbV2GyroCorrectionPolarity); }',
    '  else { rightTargetBiasX10 = stbV2GyroTrimBiasForMotor(rightIdx, stbV2MotionRightBaseSpeedPercent, controlMagnitude); phase = String("ONE_TRIM_RIGHT_P") + String(stbV2GyroCorrectionPolarity); }',
    '  stbV2DebugGyroMove(phase, now, angle, controlRate, controlAngle, correctionForDebug, leftTargetBiasX10, rightTargetBiasX10, leftIdx, rightIdx);',
    '  stbV2ApplyGyroBiasTargets(leftTargetBiasX10, rightTargetBiasX10);',
    '}',
    'void stbV2RuntimeTick() { if (!stbV2BoardConfig.initialized) return; stbV2PumpSerial(0); stbV2PumpSerial(1); unsigned long now = millis(); if (now - stbV2LastHeartbeatMs >= STB_V2_HEARTBEAT_INTERVAL_MS) { stbV2SendFrame(0, STB_V2_CMD_HEARTBEAT, 0xFF, 0, 0, 0, 0, 0); stbV2SendFrame(1, STB_V2_CMD_HEARTBEAT, 0xFF, 0, 0, 0, 0, 0); stbV2LastHeartbeatMs = now; } if (now - stbV2LastStatusPollMs >= STB_V2_STATUS_POLL_INTERVAL_MS) { stbV2RequestStatus(stbV2StatusPollNode, 0xFF); stbV2StatusPollNode = (stbV2StatusPollNode + 1) % STB_V2_NODE_COUNT; stbV2LastStatusPollMs = now; } for (uint8_t i = 0; i < STB_V2_MOTOR_COUNT; ++i) { if (stbV2Motors[i].timedMoveStopAtMs > 0UL && now >= stbV2Motors[i].timedMoveStopAtMs) { stbV2StopMotorByIndex(i); } } if (stbV2Gyro.ready) stbV2UpdateGyro(); stbV2RunSingleWheelGyroSupervisor(); }',
    'void stbV2WaitForSelectorIdle(const String& selector, unsigned long timeoutMs) { unsigned long startMs = millis(); while (millis() - startMs < timeoutMs) { stbV2RuntimeTick(); if (!stbV2IsMotorMoving(selector)) { if (selector == "MOTION") { stbV2MotionDistanceActive = false; stbV2MotionContinuousActive = false; stbV2MotionTargetDistanceCm = 0.0f; stbV2GyroIntegral = 0.0f; stbV2ClearBias(); } return; } if (selector == "MOTION") { int8_t leftIdx = stbV2FindMotorBySide(STB_V2_SIDE_LEFT); int8_t rightIdx = stbV2FindMotorBySide(STB_V2_SIDE_RIGHT); if (leftIdx >= 0 && rightIdx >= 0) { bool leftDone = stbV2Motors[leftIdx].currentState == STB_V2_STATE_DONE; bool rightDone = stbV2Motors[rightIdx].currentState == STB_V2_STATE_DONE; if (leftDone != rightDone) { stbV2StopBySelector(selector, true); return; } } } delay(2); } stbV2StopBySelector(selector); }'
  ].join('\n');
  Blockly.Arduino.setups_['stb_v2_runtime_init'] = 'stbV2InitRuntime();';
  // Keep the Mega2560 runtime alive in loop() so the motor nodes keep
  // receiving heartbeats and status polling while user code is idle.
  Blockly.Arduino.loops_['stb_v2_runtime_loop'] = 'stbV2RuntimeTick();';
}

function ensureStbV2MegaConfigHelpers() { ensureStbV2MegaBase(); }
function ensureStbV2MegaMoveHelpers() { ensureStbV2MegaBase(); }
function ensureStbV2MegaDistanceHelpers() { ensureStbV2MegaBase(); }
function ensureStbV2MegaTurnHelpers() { ensureStbV2MegaBase(); }
function ensureStbV2MegaStatusHelpers() { ensureStbV2MegaBase(); }
function ensureStbV2MegaTriggerHelpers() { ensureStbV2MegaBase(); }

function ensureStbV2GyroMotionRuntime() {
  ensureStbV2MegaBase();
  ensureStbV2GyroRuntime();
  Blockly.Arduino.definitions_['stb_v2_gyro_motion_runtime'] = [
    'void stbV2TurnByGyro(const String& side, float degrees, int speedPercent) {',
    '  stbV2TurnByAmount(side, degrees, String("DEGREES"), speedPercent);',
    '  stbV2WaitForSelectorIdle(String("MOTION"), 120000UL);',
    '}'
  ].join('\n');
}

function stbV2CanonicalDurationExpr(value, timeUnit) {
  return timeUnit === 'SECONDS' ? 'stbV2DurationToMs(' + value + ', "SECONDS")' : 'stbV2DurationToMs(' + value + ', "MILLISECONDS")';
}

function stbV2CanonicalDistanceExpr(value, distanceUnit, negative) {
  return 'stbV2DistanceValueToMm(' + (negative ? '-(' + value + ')' : value) + ', "' + distanceUnit + '")';
}

function stbV2CanonicalTurnCode(side, value, turnUnit, waitForIdle) {
  var code = 'stbV2TurnByAmount("' + side + '", ' + value + ', "' + turnUnit + '", 0);\n';
  if (waitForIdle) {
    code += 'stbV2WaitForSelectorIdle("MOTION", 120000UL);\n';
  }
  return code;
}

Blockly.Arduino['stbv2motores_avanzarMotor'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return 'stbV2RuntimeTick();\n' +
    'stbV2MoveBySelector("' + motor + '");\n';
};

Blockly.Arduino['stbv2motores_retrocederMotor'] = function(block) {
  ensureStbV2MegaMoveHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  return 'stbV2RuntimeTick();\n' +
    'stbV2ReverseBySelector("' + motor + '");\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorTiempo'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedBlocking("' + motor + '", false, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_retrocederMotorPorTiempo'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedBlocking("' + motor + '", true, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorTiempoSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedAsync("' + motor + '", false, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_retrocederMotorPorTiempoSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var timeUnit = block.getFieldValue('TIME_UNIT') || 'SECONDS';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '1';
  return 'stbV2MoveForDurationUsingStoredSpeedAsync("' + motor + '", true, ' + stbV2CanonicalDurationExpr(value, timeUnit) + ');\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistancia'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBlocking("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_retrocederMotorPorDistancia'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBlocking("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, true) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_avanzarMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, false) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_retrocederMotorPorDistanciaSinEsperar'] = function(block) {
  ensureStbV2MegaDistanceHelpers();
  var motor = block.getFieldValue('MOTOR') || 'MOTION';
  var distanceUnit = block.getFieldValue('DISTANCE_UNIT') || 'CM';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '10';
  return 'stbV2MoveDistanceBySelector("' + motor + '", ' + stbV2CanonicalDistanceExpr(value, distanceUnit, true) + ', 0);\n';
};

Blockly.Arduino['stbv2motores_girarMotor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  return 'stbV2RuntimeTick();\n' +
    'stbV2TurnContinuous("' + side + '");\n';
};

Blockly.Arduino['stbv2motores_girarMotorPorValor'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, true);
};

Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'] = function(block) {
  ensureStbV2MegaTurnHelpers();
  var side = block.getFieldValue('SIDE') || 'RIGHT';
  var turnUnit = block.getFieldValue('TURN_UNIT') || 'DEGREES';
  var value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_UNARY_POSTFIX) || '90';
  return stbV2CanonicalTurnCode(side, value, turnUnit, false);
};

// Some STBoard V2 blocks are exposed by the device metadata with bare opcodes
// such as "definirModoAvance". Keep explicit aliases so code generation does
// not depend on category-prefixed opcode rewriting.
Blockly.Arduino['configurarMotores'] = Blockly.Arduino['stbv2motores_configurarMotores'];
Blockly.Arduino['configurarMotorLado'] = Blockly.Arduino['stbv2motores_configurarMotorLado'];
Blockly.Arduino['definirVelocidadMotor'] = Blockly.Arduino['stbv2motores_definirVelocidadMotor'];
Blockly.Arduino['definirDireccionMotor'] = Blockly.Arduino['stbv2motores_definirDireccionMotor'];
Blockly.Arduino['definirModoAvance'] = Blockly.Arduino['stbv2motores_definirModoAvance'];
Blockly.Arduino['avanzarMotor'] = Blockly.Arduino['stbv2motores_avanzarMotor'];
Blockly.Arduino['retrocederMotor'] = Blockly.Arduino['stbv2motores_retrocederMotor'];
Blockly.Arduino['detenerMotor'] = Blockly.Arduino['stbv2motores_detenerMotor'];
Blockly.Arduino['avanzarMotorPorTiempo'] = Blockly.Arduino['stbv2motores_avanzarMotorPorTiempo'];
Blockly.Arduino['retrocederMotorPorTiempo'] = Blockly.Arduino['stbv2motores_retrocederMotorPorTiempo'];
Blockly.Arduino['avanzarMotorPorTiempoSinEsperar'] = Blockly.Arduino['stbv2motores_avanzarMotorPorTiempoSinEsperar'];
Blockly.Arduino['retrocederMotorPorTiempoSinEsperar'] = Blockly.Arduino['stbv2motores_retrocederMotorPorTiempoSinEsperar'];
Blockly.Arduino['avanzarMotorPorDistancia'] = Blockly.Arduino['stbv2motores_avanzarMotorPorDistancia'];
Blockly.Arduino['retrocederMotorPorDistancia'] = Blockly.Arduino['stbv2motores_retrocederMotorPorDistancia'];
Blockly.Arduino['avanzarMotorPorDistanciaSinEsperar'] = Blockly.Arduino['stbv2motores_avanzarMotorPorDistanciaSinEsperar'];
Blockly.Arduino['retrocederMotorPorDistanciaSinEsperar'] = Blockly.Arduino['stbv2motores_retrocederMotorPorDistanciaSinEsperar'];
Blockly.Arduino['girarMotor'] = Blockly.Arduino['stbv2motores_girarMotor'];
Blockly.Arduino['girarMotorPorValor'] = Blockly.Arduino['stbv2motores_girarMotorPorValor'];
Blockly.Arduino['girarMotorPorValorSinEsperar'] = Blockly.Arduino['stbv2motores_girarMotorPorValorSinEsperar'];

Object.keys(Blockly.Arduino).forEach(key => {
  if (!/^stbv2[a-zA-Z0-9]+_/.test(key)) {
    return;
  }
  Blockly.Arduino['arduino_' + key] = Blockly.Arduino[key];
});

// ============================================================================
// ALIAS MAPPINGS FOR STRUCT BLOCKS
// ============================================================================

ARDUINO_EXTRA_CATEGORY_DEVICE_IDS.forEach(deviceId => {
  Blockly.Arduino[deviceId + "_structs_structDefine"] = Blockly.Arduino["arduino_structs_structDefine"];
  Blockly.Arduino[deviceId + "_structs_structCreate"] = Blockly.Arduino["arduino_structs_structCreate"];
  Blockly.Arduino[deviceId + "_structs_structSet"] = Blockly.Arduino["arduino_structs_structSet"];
  Blockly.Arduino[deviceId + "_structs_structGet"] = Blockly.Arduino["arduino_structs_structGet"];
  Blockly.Arduino[deviceId + "_structs_structArrayCreate"] = Blockly.Arduino["arduino_structs_structArrayCreate"];
  Blockly.Arduino[deviceId + "_structs_structArraySet"] = Blockly.Arduino["arduino_structs_structArraySet"];
  Blockly.Arduino[deviceId + "_structs_structArrayGet"] = Blockly.Arduino["arduino_structs_structArrayGet"];
  Blockly.Arduino[deviceId + "_stbv2gyro_configurarGiroscopio"] = Blockly.Arduino["stbv2gyro_configurarGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_calibrarGiroscopio"] = Blockly.Arduino["stbv2gyro_calibrarGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_calibrarPosturaGiroscopio"] = Blockly.Arduino["stbv2gyro_calibrarPosturaGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_reiniciarAnguloGiroscopio"] = Blockly.Arduino["stbv2gyro_reiniciarAnguloGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_leerGiroscopio"] = Blockly.Arduino["stbv2gyro_leerGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_girarConGiroscopio"] = Blockly.Arduino["stbv2gyro_girarConGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_giroscopioListo"] = Blockly.Arduino["stbv2gyro_giroscopioListo"];
  Blockly.Arduino[deviceId + "_stbv2gyro_anguloGiroscopio"] = Blockly.Arduino["stbv2gyro_anguloGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_anguloInclinacionTarjeta"] = Blockly.Arduino["stbv2gyro_anguloInclinacionTarjeta"];
  Blockly.Arduino[deviceId + "_stbv2gyro_aceleracionGiroscopio"] = Blockly.Arduino["stbv2gyro_aceleracionGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_velocidadAngularGiroscopio"] = Blockly.Arduino["stbv2gyro_velocidadAngularGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_mientrasVelocidadAngularGiroscopio"] = Blockly.Arduino["stbv2gyro_mientrasVelocidadAngularGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_mientrasAceleracionGiroscopio"] = Blockly.Arduino["stbv2gyro_mientrasAceleracionGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_mientrasAnguloGiroscopio"] = Blockly.Arduino["stbv2gyro_mientrasAnguloGiroscopio"];
  Blockly.Arduino[deviceId + "_stbv2gyro_velocidadAngularGiroscopioCumple"] = Blockly.Arduino["stbv2gyro_velocidadAngularGiroscopioCumple"];
  Blockly.Arduino[deviceId + "_stbv2gyro_aceleracionGiroscopioCumple"] = Blockly.Arduino["stbv2gyro_aceleracionGiroscopioCumple"];
  Blockly.Arduino[deviceId + "_stbv2gyro_anguloGiroscopioCumple"] = Blockly.Arduino["stbv2gyro_anguloGiroscopioCumple"];
  Blockly.Arduino[deviceId + "_stbv2gyro_tarjetaAgitada"] = Blockly.Arduino["stbv2gyro_tarjetaAgitada"];
  Blockly.Arduino[deviceId + "_stbv2gyro_tarjetaInclinada"] = Blockly.Arduino["stbv2gyro_tarjetaInclinada"];
  Blockly.Arduino[deviceId + "_stbv2gyro_tarjetaInclinadaMasDe"] = Blockly.Arduino["stbv2gyro_tarjetaInclinadaMasDe"];
  Blockly.Arduino[deviceId + "_stbv2gyro_esperarHastaTarjetaAgitada"] = Blockly.Arduino["stbv2gyro_esperarHastaTarjetaAgitada"];
  Blockly.Arduino[deviceId + "_stbv2gyro_esperarHastaTarjetaInclinada"] = Blockly.Arduino["stbv2gyro_esperarHastaTarjetaInclinada"];
  Blockly.Arduino[deviceId + "_stbv2puertos_moverServoPuerto"] = Blockly.Arduino["stbv2puertos_moverServoPuerto"];
  Blockly.Arduino[deviceId + "_stbv2puertos_moverServoPuertoPorPulsos"] = Blockly.Arduino["stbv2puertos_moverServoPuertoPorPulsos"];
  Blockly.Arduino[deviceId + "_stbv2puertos_desconectarServoPuerto"] = Blockly.Arduino["stbv2puertos_desconectarServoPuerto"];
  Blockly.Arduino[deviceId + "_stbv2puertos_moverServoPuertoSuavemente"] = Blockly.Arduino["stbv2puertos_moverServoPuertoSuavemente"];

  // ALIAS MAPPINGS FOR STBOARD V2 MOTOR BLOCKS
  Blockly.Arduino[deviceId + "_stbv2motores_definirModoAvance"] = Blockly.Arduino["stbv2motores_definirModoAvance"];
});
