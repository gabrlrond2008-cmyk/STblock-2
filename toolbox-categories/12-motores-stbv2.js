// ================================================================
// Categoría: Motores - STBoard V2 (id: 'stbv2motores')
// Color: #1f7a4b
// Archivo original: stbBoardV2.js (getInfo(), ~línea 267)
// Bloques de control de motores DC con STBoard V2
// ================================================================

const category = {
    id: 'stbv2motores',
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
            opcode: 'configurarMotorLado',
            blockType: 'COMMAND',
            text: 'configurar motor [MOTOR] como [SIDE]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STBV2_SINGLE_MOTOR_MENU' },
                SIDE:  { type: 'STRING', menu: 'STBV2_SIDE_MENU' }
            }
        },
        {
            opcode: 'definirVelocidadMotor',
            blockType: 'COMMAND',
            text: 'definir velocidad motor [MOTOR] al [SPEED] %',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STBV2_MOTOR_MENU' },
                SPEED: { type: 'NUMBER', defaultValue: '100' }
            }
        },
        {
            opcode: 'definirDireccionMotor',
            blockType: 'COMMAND',
            text: 'definir direccion motor [MOTOR] [DIRECTION]',
            arguments: {
                MOTOR:     { type: 'STRING', menu: 'STBV2_SINGLE_MOTOR_MENU' },
                DIRECTION: { type: 'STRING', menu: 'STBV2_DIRECTION_MENU' }
            }
        },
        {
            opcode: 'definirModoAvance',
            blockType: 'COMMAND',
            text: 'usar avance con giroscopio'
        },
        {
            opcode: 'avanzarMotor',
            blockType: 'COMMAND',
            text: 'avanzar motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STBV2_MOTOR_MENU' }
            }
        },
        {
            opcode: 'girarMotor',
            blockType: 'COMMAND',
            text: 'girar a la [SIDE]',
            arguments: {
                SIDE: { type: 'STRING', menu: 'STBV2_TURN_SIDE_MENU' }
            }
        },
        {
            opcode: 'retrocederMotor',
            blockType: 'COMMAND',
            text: 'retroceder motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STBV2_MOTOR_MENU' }
            }
        },
        {
            opcode: 'detenerMotor',
            blockType: 'COMMAND',
            text: 'detener motor [MOTOR]',
            arguments: {
                MOTOR: { type: 'STRING', menu: 'STBV2_STOP_MENU' }
            }
        },
        {
            opcode: 'avanzarMotorPorDistancia',
            blockType: 'COMMAND',
            text: 'avanzar motor [MOTOR] por [VALUE] [DISTANCE_UNIT]',
            arguments: {
                MOTOR:         { type: 'STRING', menu: 'STBV2_MOTOR_MENU' },
                VALUE:         { type: 'NUMBER', defaultValue: '10' },
                DISTANCE_UNIT: { type: 'STRING', menu: 'STBV2_DISTANCE_UNIT_MENU' }
            }
        },
        {
            opcode: 'girarMotorPorValor',
            blockType: 'COMMAND',
            text: 'girar [MOTOR] [VALUE] [DISTANCE_UNIT]',
            arguments: {
                MOTOR:         { type: 'STRING', menu: 'STBV2_MOTOR_MENU' },
                VALUE:         { type: 'NUMBER', defaultValue: '10' },
                DISTANCE_UNIT: { type: 'STRING', menu: 'STBV2_DISTANCE_UNIT_MENU' }
            }
        },
        {
            opcode: 'retrocederMotorPorDistancia',
            blockType: 'COMMAND',
            text: 'retroceder motor [MOTOR] por [VALUE] [DISTANCE_UNIT]',
            arguments: {
                MOTOR:         { type: 'STRING', menu: 'STBV2_MOTOR_MENU' },
                VALUE:         { type: 'NUMBER', defaultValue: '10' },
                DISTANCE_UNIT: { type: 'STRING', menu: 'STBV2_DISTANCE_UNIT_MENU' }
            }
        },
        {
            opcode: 'detenerMotores',
            blockType: 'COMMAND',
            text: 'detener todos los motores'
        },
        {
            opcode: 'distanciaRecorrida',
            blockType: 'REPORTER',
            text: 'distancia recorrida total'
        },
        {
            opcode: 'velocidadActual',
            blockType: 'REPORTER',
            text: 'velocidad actual'
        },
        {
            opcode: 'lecturaGiroscopio',
            blockType: 'REPORTER',
            text: 'lectura del giroscopio'
        },
        {
            opcode: 'lecturaGiroscopioEje',
            blockType: 'REPORTER',
            text: 'lectura del giroscopio eje [AXIS]',
            arguments: {
                AXIS: { type: 'STRING', menu: 'STBV2_AXIS_MENU' }
            }
        }
    ],

    menus: {
        STBV2_SINGLE_MOTOR_MENU: {
            acceptReporters: true,
            items: [
                { text: 'A', value: 'A' },
                { text: 'B', value: 'B' }
            ]
        },
        STBV2_SIDE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'izquierda', value: 'LEFT' },
                { text: 'derecha',   value: 'RIGHT' }
            ]
        },
        STBV2_MOTOR_MENU: {
            acceptReporters: true,
            items: [
                { text: 'A1', value: 'A1' },
                { text: 'A2', value: 'A2' },
                { text: 'B1', value: 'B1' },
                { text: 'B2', value: 'B2' }
            ]
        },
        STBV2_DIRECTION_MENU: {
            acceptReporters: true,
            items: [
                { text: 'adelante', value: 'FORWARD' },
                { text: 'atras',    value: 'BACKWARD' }
            ]
        },
        STBV2_TURN_SIDE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'izquierda', value: 'LEFT' },
                { text: 'derecha',   value: 'RIGHT' }
            ]
        },
        STBV2_STOP_MENU: {
            acceptReporters: true,
            items: [
                { text: 'A', value: 'A' },
                { text: 'B', value: 'B' },
                { text: 'A1', value: 'A1' },
                { text: 'A2', value: 'A2' },
                { text: 'B1', value: 'B1' },
                { text: 'B2', value: 'B2' },
                { text: 'todos', value: 'ALL' }
            ]
        },
        STBV2_DISTANCE_UNIT_MENU: {
            acceptReporters: true,
            items: [
                { text: 'cm', value: 'CM' },
                { text: 'rotaciones', value: 'ROTATIONS' }
            ]
        },
        STBV2_AXIS_MENU: {
            acceptReporters: true,
            items: [
                { text: 'X', value: 'X' },
                { text: 'Y', value: 'Y' },
                { text: 'Z', value: 'Z' }
            ]
        }
    }
};

module.exports = category;
