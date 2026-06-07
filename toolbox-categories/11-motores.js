// ================================================================
// Categoría: Motores - STBoard (id: 'motores')
// Color: #1f7a4b
// Archivo original: stBoardExtension.js (getInfo(), ~línea 206)
// Bloques de control de motores DC con STBoard
// ================================================================

const category = {
    id: 'motores',
    name: 'Motores',
    color1: '#1f7a4b',
    color2: '#114f32',
    color3: '#114f32',

    blocks: [
        {
            opcode: 'configurarMotores',
            blockType: 'COMMAND',
            text: 'configurar motores tamaño de rueda [WHEEL_DIAMETER] cm rpm max [MAX_RPM] ancho entre ruedas [TRACK_WIDTH] cm',
            arguments: {
                WHEEL_DIAMETER: { type: 'NUMBER', defaultValue: '6.5' },
                MAX_RPM:        { type: 'NUMBER', defaultValue: '120' },
                TRACK_WIDTH:    { type: 'NUMBER', defaultValue: '14' }
            }
        },
        {
            opcode: 'definirDireccionMotorA1',
            blockType: 'COMMAND',
            text: 'definir direccion motor A1 [DIRECTION]',
            arguments: {
                DIRECTION: { type: 'STRING', menu: 'STB_DIRECTION_MENU' }
            }
        },
        {
            opcode: 'definirDireccionMotorA2',
            blockType: 'COMMAND',
            text: 'definir direccion motor A2 [DIRECTION]',
            arguments: {
                DIRECTION: { type: 'STRING', menu: 'STB_DIRECTION_MENU' }
            }
        },
        {
            opcode: 'definirVelocidadMotor',
            blockType: 'COMMAND',
            text: 'definir velocidad motor [MOTOR] al [SPEED] %',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' },
                SPEED: { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'avanzarMotor',
            blockType: 'COMMAND',
            text: 'avanzar motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        },
        {
            opcode: 'retrocederMotor',
            blockType: 'COMMAND',
            text: 'retroceder motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        },
        {
            opcode: 'avanzarMotorPorTiempo',
            blockType: 'COMMAND',
            text: 'avanzar motor [MOTOR] por [VALUE] [TIME_UNIT] a velocidad [SPEED] %',
            arguments: {
                MOTOR:     { type: 'STRING', menu: 'STB_MOTOR_MENU' },
                VALUE:     { type: 'NUMBER', defaultValue: '1' },
                TIME_UNIT: { type: 'STRING', menu: 'STB_TIME_UNIT_MENU' },
                SPEED:     { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'retrocederMotorPorTiempo',
            blockType: 'COMMAND',
            text: 'retroceder motor [MOTOR] por [VALUE] [TIME_UNIT] a velocidad [SPEED] %',
            arguments: {
                MOTOR:     { type: 'STRING', menu: 'STB_MOTOR_MENU' },
                VALUE:     { type: 'NUMBER', defaultValue: '1' },
                TIME_UNIT: { type: 'STRING', menu: 'STB_TIME_UNIT_MENU' },
                SPEED:     { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'detenerMotor',
            blockType: 'COMMAND',
            text: 'detener motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        },
        {
            opcode: 'detenerMotores',
            blockType: 'COMMAND',
            text: 'detener todos los motores'
        },
        {
            opcode: 'girarVehiculo',
            blockType: 'COMMAND',
            text: 'girar vehiculo sentido [DIRECTION] angulo [ANGLE] velocidad [SPEED] %',
            arguments: {
                DIRECTION: { type: 'STRING', menu: 'STB_TURN_DIRECTION_MENU' },
                ANGLE:     { type: 'NUMBER', defaultValue: '90' },
                SPEED:     { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'avanzarVehiculoPorDistancia',
            blockType: 'COMMAND',
            text: 'avanzar vehiculo [DIRECTION] [DISTANCE] cm velocidad [SPEED] %',
            arguments: {
                DIRECTION: { type: 'STRING', menu: 'STB_MOVE_DIRECTION_MENU' },
                DISTANCE:  { type: 'NUMBER', defaultValue: '10' },
                SPEED:     { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'girarVehiculoPorTiempo',
            blockType: 'COMMAND',
            text: 'girar vehiculo sentido [DIRECTION] por [VALUE] [TIME_UNIT] velocidad [SPEED] %',
            arguments: {
                DIRECTION: { type: 'STRING', menu: 'STB_TURN_DIRECTION_MENU' },
                VALUE:     { type: 'NUMBER', defaultValue: '1' },
                TIME_UNIT: { type: 'STRING', menu: 'STB_TIME_UNIT_MENU' },
                SPEED:     { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'distanciaRecorrida',
            blockType: 'REPORTER',
            text: 'distancia recorrida por [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        },
        {
            opcode: 'velocidadActual',
            blockType: 'REPORTER',
            text: 'velocidad actual del motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        },
        {
            opcode: 'revolucionesMotor',
            blockType: 'REPORTER',
            text: 'revoluciones del motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        },
        {
            opcode: 'calcularRPM',
            blockType: 'REPORTER',
            text: 'calcular RPM del motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        },
        {
            opcode: 'corrienteMotor',
            blockType: 'REPORTER',
            text: 'corriente del motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STB_MOTOR_MENU' }
            }
        }
    ],

    menus: {
        STB_DIRECTION_MENU: {
            acceptReporters: true,
            items: [
                { text: 'adelante', value: 'FORWARD' },
                { text: 'atras',    value: 'BACKWARD' }
            ]
        },
        STB_MOTOR_MENU: {
            acceptReporters: true,
            items: [
                { text: 'A1', value: 'A1' },
                { text: 'A2', value: 'A2' },
                { text: 'B1', value: 'B1' },
                { text: 'B2', value: 'B2' }
            ]
        },
        STB_TIME_UNIT_MENU: {
            acceptReporters: true,
            items: [
                { text: 'segundos', value: 'SECONDS' },
                { text: 'milisegundos', value: 'MILLISECONDS' }
            ]
        },
        STB_TURN_DIRECTION_MENU: {
            acceptReporters: true,
            items: [
                { text: 'izquierda', value: 'LEFT' },
                { text: 'derecha',   value: 'RIGHT' }
            ]
        },
        STB_MOVE_DIRECTION_MENU: {
            acceptReporters: true,
            items: [
                { text: 'adelante', value: 'FORWARD' },
                { text: 'atras',    value: 'BACKWARD' }
            ]
        }
    }
};

module.exports = category;
