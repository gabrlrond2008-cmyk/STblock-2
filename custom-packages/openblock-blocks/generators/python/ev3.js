/**
 * Visual Blocks Language
 *
 * Copyright 2025 STBoard.
 * Generator for LEGO MINDSTORMS EV3 (ev3dev2 Python).
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */
'use strict';

const Blockly = require('openblock-blocks');

// Note: Blockly.Python is loaded from python_compressed.js
// This file extends it with EV3-specific block generators.

// ============================================================
// CATEGORY: evento
// ============================================================

Blockly.Python['ev3_evento_whenEV3Start'] = function(block) {
  // Common imports for all EV3 programs
  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, MoveSteering, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';
  Blockly.Python.imports_['ev3_time'] = 'from time import sleep';
  Blockly.Python.libraries_['ev3_movepair'] = 'move_pair = MoveSteering(OUTPUT_B, OUTPUT_C)\n';

  // Serial communication with Arduino (if USB connected)
  Blockly.Python.imports_['ev3_serial'] = 'import serial';
  Blockly.Python.libraries_['ev3_ser'] = 'try:\n    ser = serial.Serial(\'/dev/ttyACM0\', 115200, timeout=0.1)\nexcept:\n    ser = None\n';

  var code = '';
  var nextBlock = block.nextConnection && block.nextConnection.targetBlock();
  if (!nextBlock) { code += 'pass\n'; }
  return code;
};

// ============================================================
// CATEGORY: motores
// ============================================================

Blockly.Python['ev3_motores_setMotorSpeed'] = function(block) {
  var port = block.getFieldValue('PORT');
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '0';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';

  var motorName = 'motor_' + port.replace('out', '').toLowerCase();
  Blockly.Python.libraries_['ev3_motor_' + motorName] = motorName + ' = LargeMotor(\'' + port + '\')\n';

  var code = motorName + '.on(' + speed + ')\n';
  Blockly.Python.setups_['ev3_motor_' + motorName] = '';
  return code;
};

Blockly.Python['ev3_motores_setMotorSpeedForDegrees'] = function(block) {
  var port = block.getFieldValue('PORT');
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '0';
  var degrees = Blockly.Python.valueToCode(block, 'DEGREES', Blockly.Python.ORDER_FUNCTION_CALL) || '360';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';

  var motorName = 'motor_' + port.replace('out', '').toLowerCase();
  Blockly.Python.libraries_['ev3_motor_' + motorName] = motorName + ' = LargeMotor(\'' + port + '\')\n';

  var code = motorName + '.on_for_degrees(' + speed + ', int(' + degrees + '))\n';
  return code;
};

Blockly.Python['ev3_motores_setMotorSpeedForRotations'] = function(block) {
  var port = block.getFieldValue('PORT');
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '0';
  var rotations = Blockly.Python.valueToCode(block, 'ROTATIONS', Blockly.Python.ORDER_FUNCTION_CALL) || '1';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';

  var motorName = 'motor_' + port.replace('out', '').toLowerCase();
  Blockly.Python.libraries_['ev3_motor_' + motorName] = motorName + ' = LargeMotor(\'' + port + '\')\n';

  var code = motorName + '.on_for_revolutions(' + speed + ', float(' + rotations + '))\n';
  return code;
};

Blockly.Python['ev3_motores_stopMotor'] = function(block) {
  var port = block.getFieldValue('PORT');
  var motorName = 'motor_' + port.replace('out', '').toLowerCase();

  var code = motorName + '.stop()\n';
  return code;
};

Blockly.Python['ev3_motores_stopAllMotors'] = function() {
  var code = 'motor_a.stop()\n';
  code += 'motor_b.stop()\n';
  code += 'motor_c.stop()\n';
  code += 'motor_d.stop()\n';
  return code;
};

Blockly.Python['ev3_motores_motorPosition'] = function(block) {
  var port = block.getFieldValue('PORT');
  var motorName = 'motor_' + port.replace('out', '').toLowerCase();

  var code = motorName + '.position';
  return [code, Blockly.Python.ORDER_ATOMIC];
};

// ============================================================
// CATEGORY: movimiento
// ============================================================

Blockly.Python['ev3_movimiento_moveForward'] = function(block) {
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '50';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';
  Blockly.Python.libraries_['ev3_movepair'] = 'from ev3dev2.motor import MoveSteering\nmove_pair = MoveSteering(OUTPUT_B, OUTPUT_C)\n';

  var code = 'move_pair.on(0, ' + speed + ')\n';
  return code;
};

Blockly.Python['ev3_movimiento_moveBackward'] = function(block) {
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '50';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';
  Blockly.Python.libraries_['ev3_movepair'] = 'from ev3dev2.motor import MoveSteering\nmove_pair = MoveSteering(OUTPUT_B, OUTPUT_C)\n';

  var code = 'move_pair.on(0, -' + speed + ')\n';
  return code;
};

Blockly.Python['ev3_movimiento_moveForwardDistance'] = function(block) {
  var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_FUNCTION_CALL) || '10';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '50';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';
  Blockly.Python.libraries_['ev3_movepair'] = 'from ev3dev2.motor import MoveSteering\nmove_pair = MoveSteering(OUTPUT_B, OUTPUT_C)\n';

  // Approximate: wheel diameter ~5.6cm, so 1 rotation = ~17.6cm
  var code = 'move_pair.on_for_distance(0, ' + speed + ', int(' + distance + ' * 17.6))\n';
  return code;
};

Blockly.Python['ev3_movimiento_moveForwardRotations'] = function(block) {
  var rotations = Blockly.Python.valueToCode(block, 'ROTATIONS', Blockly.Python.ORDER_FUNCTION_CALL) || '1';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '50';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';
  Blockly.Python.libraries_['ev3_movepair'] = 'from ev3dev2.motor import MoveSteering\nmove_pair = MoveSteering(OUTPUT_B, OUTPUT_C)\n';

  var code = 'move_pair.on_for_revolutions(0, ' + speed + ', float(' + rotations + '))\n';
  return code;
};

Blockly.Python['ev3_movimiento_turnLeft'] = function(block) {
  var degrees = Blockly.Python.valueToCode(block, 'DEGREES', Blockly.Python.ORDER_FUNCTION_CALL) || '90';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '30';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';
  Blockly.Python.libraries_['ev3_movepair'] = 'from ev3dev2.motor import MoveSteering\nmove_pair = MoveSteering(OUTPUT_B, OUTPUT_C)\n';

  // steering=-100 for pivot turn left
  var code = 'move_pair.on_for_degrees(-100, ' + speed + ', int(' + degrees + '))\n';
  return code;
};

Blockly.Python['ev3_movimiento_turnRight'] = function(block) {
  var degrees = Blockly.Python.valueToCode(block, 'DEGREES', Blockly.Python.ORDER_FUNCTION_CALL) || '90';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_FUNCTION_CALL) || '30';

  Blockly.Python.imports_['ev3_motor'] = 'from ev3dev2.motor import LargeMotor, MediumMotor, OUTPUT_A, OUTPUT_B, OUTPUT_C, OUTPUT_D';
  Blockly.Python.libraries_['ev3_movepair'] = 'from ev3dev2.motor import MoveSteering\nmove_pair = MoveSteering(OUTPUT_B, OUTPUT_C)\n';

  // steering=100 for pivot turn right
  var code = 'move_pair.on_for_degrees(100, ' + speed + ', int(' + degrees + '))\n';
  return code;
};

// ============================================================
// CATEGORY: sensores
// ============================================================

Blockly.Python['ev3_sensores_readUltrasonic'] = function(block) {
  var port = block.getFieldValue('PORT');

  Blockly.Python.imports_['ev3_sensor_us'] = 'from ev3dev2.sensor.lego import UltrasonicSensor';
  var sensorName = 'us_' + port.replace('in', '');
  Blockly.Python.libraries_['ev3_sensor_' + sensorName] = sensorName + ' = UltrasonicSensor(\'' + port + '\')\n';

  var code = sensorName + '.distance_centimeters';
  return [code, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['ev3_sensores_touchPressed'] = function(block) {
  var port = block.getFieldValue('PORT');

  Blockly.Python.imports_['ev3_sensor_touch'] = 'from ev3dev2.sensor.lego import TouchSensor';
  var sensorName = 'touch_' + port.replace('in', '');
  Blockly.Python.libraries_['ev3_sensor_' + sensorName] = sensorName + ' = TouchSensor(\'' + port + '\')\n';

  var code = sensorName + '.is_pressed';
  return [code, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['ev3_sensores_readColor'] = function(block) {
  var port = block.getFieldValue('PORT');

  Blockly.Python.imports_['ev3_sensor_color'] = 'from ev3dev2.sensor.lego import ColorSensor';
  var sensorName = 'color_' + port.replace('in', '');
  Blockly.Python.libraries_['ev3_sensor_' + sensorName] = sensorName + ' = ColorSensor(\'' + port + '\')\n';

  var code = sensorName + '.reflected_light_intensity';
  return [code, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['ev3_sensores_readGyroAngle'] = function(block) {
  var port = block.getFieldValue('PORT');

  Blockly.Python.imports_['ev3_sensor_gyro'] = 'from ev3dev2.sensor.lego import GyroSensor';
  var sensorName = 'gyro_' + port.replace('in', '');
  Blockly.Python.libraries_['ev3_sensor_' + sensorName] = sensorName + ' = GyroSensor(\'' + port + '\')\n';

  var code = sensorName + '.angle';
  return [code, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['ev3_sensores_readGyroRate'] = function(block) {
  var port = block.getFieldValue('PORT');

  Blockly.Python.imports_['ev3_sensor_gyro'] = 'from ev3dev2.sensor.lego import GyroSensor';
  var sensorName = 'gyro_' + port.replace('in', '');
  Blockly.Python.libraries_['ev3_sensor_' + sensorName] = sensorName + ' = GyroSensor(\'' + port + '\')\n';

  var code = sensorName + '.rate';
  return [code, Blockly.Python.ORDER_ATOMIC];
};

// ============================================================
// CATEGORY: comunicacion (Arduino serial)
// ============================================================

Blockly.Python['ev3_comunicacion_arduinoSend'] = function(block) {
  var msg = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_FUNCTION_CALL) || "'M150'";

  Blockly.Python.imports_['ev3_serial'] = 'import serial';
  Blockly.Python.libraries_['ev3_ser'] = 'ser = serial.Serial(\'/dev/ttyACM0\', 115200, timeout=0.1)\n';

  var code = 'ser.write((str(' + msg + ') + \'\\n\').encode())\n';
  return code;
};

Blockly.Python['ev3_comunicacion_arduinoRead'] = function() {
  Blockly.Python.imports_['ev3_serial'] = 'import serial';
  Blockly.Python.libraries_['ev3_ser'] = 'ser = serial.Serial(\'/dev/ttyACM0\', 115200, timeout=0.1)\n';

  var code = "ser.readline().decode().strip()";
  return [code, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['ev3_comunicacion_arduinoSendAndWait'] = function(block) {
  var msg = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_FUNCTION_CALL) || "'M150'";

  Blockly.Python.imports_['ev3_serial'] = 'import serial';
  Blockly.Python.libraries_['ev3_ser'] = 'ser = serial.Serial(\'/dev/ttyACM0\', 115200, timeout=0.1)\n';

  var code = 'ser.write((str(' + msg + ') + \'\\n\').encode())\n';
  code += 'respuesta = ser.readline().decode().strip()\n';
  return code;
};
