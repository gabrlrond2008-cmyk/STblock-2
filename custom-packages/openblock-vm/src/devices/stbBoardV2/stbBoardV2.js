/**
 * STBoard V2
 *
 * Dispositivo personalizado basado en ATmega2560 + 2x ATmega328.
 * Usa el flujo de carga del Mega2560, pero expone bloques propios
 * orientados a un runtime serial Mega -> nodos 328.
 */
const OpenBlockArduinoMega2560Device = require('../arduinoMega2560/arduinoMega2560');
const ArduinoPeripheral = require('../common/arduino-peripheral');

const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

const PNPID_LIST = [
    'USB\\VID_2341&PID_0010',
    'USB\\VID_2341&PID_0042',
    'USB\\VID_2A03&PID_0010',
    'USB\\VID_2A03&PID_0042',
    'USB\\VID_2341&PID_0210',
    'USB\\VID_2341&PID_0242',
    'USB\\VID_1A86&PID_7523'
];

const SERIAL_CONFIG = {
    baudRate: 57600,
    dataBits: 8,
    stopBits: 1,
    // Keep USB serial control lines inactive to avoid resetting the Mega2560
    // every time the desktop app opens the port.
    rts: false,
    dtr: false
};

const DIVECE_OPT = {
    type: 'arduino',
    fqbn: 'arduino:avr:mega:cpu=atmega2560',
    firmware: 'arduinoMega2560.hex'
};

class STBoardV2Peripheral extends ArduinoPeripheral {
    constructor (runtime, deviceId, originalDeviceId) {
        super(runtime, deviceId, originalDeviceId, PNPID_LIST, SERIAL_CONFIG, DIVECE_OPT);
    }
}

class OpenBlockSTBoardV2Device extends OpenBlockArduinoMega2560Device {
    get STBV2_DISTANCE_UNIT_MENU () {
        return [
            {text: 'cm', value: 'CM'},
            {text: 'rotaciones', value: 'ROTATIONS'},
            {text: 'grados', value: 'DEGREES'}
        ];
    }

    get STBV2_TURN_UNIT_MENU () {
        return [
            {text: 'grados', value: 'DEGREES'},
            {text: 'rotaciones', value: 'ROTATIONS'}
        ];
    }

    get STBV2_TIME_UNIT_MENU () {
        return [
            {text: 'segundos', value: 'SECONDS'},
            {text: 'milisegundos', value: 'MILLISECONDS'}
        ];
    }

    get STBV2_COMPARE_MENU () {
        return [
            {text: '>', value: 'GT'},
            {text: '<', value: 'LT'},
            {text: '>=', value: 'GTE'},
            {text: '<=', value: 'LTE'},
            {text: '=', value: 'EQ'},
            {text: '!=', value: 'NEQ'}
        ];
    }

    get STBV2_NODE_MENU () {
        return [
            {text: 'Nodo A', value: '0'},
            {text: 'Nodo B', value: '1'}
        ];
    }

    get STBV2_GYRO_AXIS_MENU () {
        return [
            {text: 'X', value: 'X'},
            {text: 'Y', value: 'Y'},
            {text: 'Z', value: 'Z'}
        ];
    }

    get STBV2_BUTTON_MENU () {
        return [
            {text: 'B1', value: 'B1'},
            {text: 'B2', value: 'B2'},
            {text: 'B3', value: 'B3'},
            {text: 'B4', value: 'B4'},
            {text: 'B5', value: 'B5'},
            {text: 'B6', value: 'B6'}
        ];
    }

    get STBV2_ON_OFF_MENU () {
        return [
            {text: 'encendido', value: 'ON'},
            {text: 'apagado', value: 'OFF'}
        ];
    }

    get STBV2_NOTE_MENU () {
        return [
            {text: 'Do', value: 'C4'},
            {text: 'Re', value: 'D4'},
            {text: 'Mi', value: 'E4'},
            {text: 'Fa', value: 'F4'},
            {text: 'Sol', value: 'G4'},
            {text: 'La', value: 'A4'},
            {text: 'Si', value: 'B4'},
            {text: 'Do agudo', value: 'C5'}
        ];
    }

    get STBV2_SINGLE_MOTOR_MENU () {
        return [
            {text: 'A1', value: 'A1'},
            {text: 'A2', value: 'A2'},
            {text: 'B3', value: 'B3'},
            {text: 'B4', value: 'B4'}
        ];
    }

    get STBV2_MOTOR_MENU () {
        return [
            {text: 'motores de movimiento', value: 'MOTION'},
            {text: 'A1', value: 'A1'},
            {text: 'A2', value: 'A2'},
            {text: 'B3', value: 'B3'},
            {text: 'B4', value: 'B4'}
        ];
    }

    get STBV2_STOP_MENU () {
        return [
            {text: 'motores de movimiento', value: 'MOTION'},
            {text: 'todos los motores', value: 'ALL'},
            {text: 'A1', value: 'A1'},
            {text: 'A2', value: 'A2'},
            {text: 'B3', value: 'B3'},
            {text: 'B4', value: 'B4'}
        ];
    }

    get STBV2_SIDE_MENU () {
        return [
            {text: 'movimiento izquierda', value: 'LEFT'},
            {text: 'movimiento derecha', value: 'RIGHT'},
            {text: 'no usar en movimiento', value: 'NONE'}
        ];
    }

    get STBV2_DIRECTION_MENU () {
        return [
            {text: 'Normal', value: 'NORMAL'},
            {text: 'Invertida', value: 'INVERTED'}
        ];
    }

    get STBV2_TURN_SIDE_MENU () {
        return [
            {text: 'Derecha', value: 'RIGHT'},
            {text: 'Izquierda', value: 'LEFT'}
        ];
    }

    get STBV2_PORT_MENU () {
        return [
            {text: 'puerto 2', value: '2'},
            {text: 'puerto 3', value: '3'},
            {text: 'puerto 4', value: '4'},
            {text: 'puerto 5', value: '5'},
            {text: 'puerto 7', value: '7'},
            {text: 'puerto 8', value: '8'},
            {text: 'puerto 9', value: '9'},
            {text: 'puerto 10', value: '10'}
        ];
    }

    get STBV2_MATRIX_SHIFT_MENU () {
        return [
            {text: 'izquierda', value: 'LEFT'},
            {text: 'derecha', value: 'RIGHT'},
            {text: 'arriba', value: 'UP'},
            {text: 'abajo', value: 'DOWN'}
        ];
    }

    get STBV2_OLED_ADDR_MENU () {
        return [
            {text: '0x3C', value: '0x3C'},
            {text: '0x3D', value: '0x3D'}
        ];
    }

    get STBV2_OLED_COLOR_MENU () {
        return [
            {text: 'blanco', value: 'SSD1306_WHITE'},
            {text: 'negro', value: 'SSD1306_BLACK'},
            {text: 'invertido', value: 'SSD1306_INVERSE'}
        ];
    }

    get STBV2_OLED_TEXT_COLOR_MENU () {
        return [
            {text: 'blanco', value: 'SSD1306_WHITE'},
            {text: 'negro', value: 'SSD1306_BLACK'}
        ];
    }

    get STBV2_OLED_EOL_MENU () {
        return [
            {text: 'sin salto', value: 'PRINT'},
            {text: 'con salto', value: 'PRINTLN'}
        ];
    }

    get DEVICE_ID () {
        return 'stbBoardV2';
    }

    constructor (runtime, originalDeviceId) {
        super(runtime, originalDeviceId);
        this._peripheral = new STBoardV2Peripheral(this.runtime, this.DEVICE_ID, originalDeviceId);
    }

    getInfo () {
        const megaCategories = super.getInfo();
        const ctx = {BlockType, ArgumentType};
        const stbCategories = [
            require('./categories/01-stbv2inicio')(this, ctx),
            require('./categories/02-stbv2motores')(this, ctx),
            require('./categories/03-stbv2gyro')(this, ctx),
            require('./categories/04-stbv2puertos')(this, ctx),
            require('./categories/05-stbv2buttons')(this, ctx),
            require('./categories/06-stbv2infrared')(this, ctx),
            require('./categories/07-stbv2buzzer')(this, ctx),
            require('./categories/08-stbv2light')(this, ctx),
            require('./categories/09-stbv2temperature')(this, ctx),
            require('./categories/10-stbv2microphone')(this, ctx),
            require('./categories/11-stbv2bluetooth')(this, ctx),
            require('./categories/12-stbv2matrix')(this, ctx),
            require('./categories/13-stbv2oled')(this, ctx)
        ];
        return [...megaCategories, ...stbCategories];
    }

    configurarMotores () {
        return Promise.resolve();
    }

    configurarMotorLado () {
        return Promise.resolve();
    }

    definirDireccionMotor () {
        return Promise.resolve();
    }

    definirVelocidadMotor () {
        return Promise.resolve();
    }

    definirModoAvance () {
        return Promise.resolve();
    }

    moverServoPuerto () {
        return Promise.resolve();
    }

    moverServoPuertoPorPulsos () {
        return Promise.resolve();
    }

    desconectarServoPuerto () {
        return Promise.resolve();
    }

    moverServoPuertoSuavemente () {
        return Promise.resolve();
    }

    avanzarMotor () {
        return Promise.resolve();
    }
    retrocederMotor () {
        return Promise.resolve();
    }

    retrocederMotor () {
        return Promise.resolve();
    }

    detenerMotor () {
        return Promise.resolve();
    }

    avanzarMotorPorTiempo () {
        return Promise.resolve();
    }
    retrocederMotorPorTiempo () {
        return Promise.resolve();
    }

    avanzarMotorPorTiempoSinEsperar () {
        return Promise.resolve();
    }
    retrocederMotorPorTiempoSinEsperar () {
        return Promise.resolve();
    }

    avanzarMotorPorDistancia () {
        return Promise.resolve();
    }
    retrocederMotorPorDistancia () {
        return Promise.resolve();
    }

    avanzarMotorPorDistanciaSinEsperar () {
        return Promise.resolve();
    }
    retrocederMotorPorDistanciaSinEsperar () {
        return Promise.resolve();
    }

    girarMotor () {
        return Promise.resolve();
    }

    girarMotorPorValor () {
        return Promise.resolve();
    }

    girarMotorPorValorSinEsperar () {
        return Promise.resolve();
    }

    avanzarHastaQue () {
        return Promise.resolve();
    }

    retrocederHastaQue () {
        return Promise.resolve();
    }

    girarHastaQue () {
        return Promise.resolve();
    }

    detenerSi () {
        return Promise.resolve();
    }

    velocidadActualMotor () {
        return Promise.resolve();
    }

    motoresConfigurados () {
        return Promise.resolve();
    }

    motorEnMovimiento () {
        return Promise.resolve();
    }

    encoderMotor () {
        return Promise.resolve();
    }

    distanciaRecorridaMotor () {
        return Promise.resolve();
    }

    reiniciarDistanciaMotor () {
        return Promise.resolve();
    }

    motivoParadaMotor () {
        return Promise.resolve();
    }

    codigoErrorNodo () {
        return Promise.resolve();
    }

    esperarSeguro () {
        return Promise.resolve();
    }

    configurarGiroscopio () {
        return Promise.resolve();
    }

    calibrarGiroscopio () {
        return Promise.resolve();
    }

    calibrarPosturaGiroscopio () {
        return Promise.resolve();
    }

    reiniciarAnguloGiroscopio () {
        return Promise.resolve();
    }

    leerGiroscopio () {
        return Promise.resolve();
    }

    girarConGiroscopio () {
        return Promise.resolve();
    }

    giroscopioListo () {
        return Promise.resolve();
    }

    anguloGiroscopio () {
        return Promise.resolve();
    }

    anguloInclinacionTarjeta () {
        return Promise.resolve();
    }

    aceleracionGiroscopio () {
        return Promise.resolve();
    }

    velocidadAngularGiroscopio () {
        return Promise.resolve();
    }

    mientrasVelocidadAngularGiroscopio () {
        return Promise.resolve();
    }

    mientrasAceleracionGiroscopio () {
        return Promise.resolve();
    }

    mientrasAnguloGiroscopio () {
        return Promise.resolve();
    }

    velocidadAngularGiroscopioCumple () {
        return Promise.resolve();
    }

    aceleracionGiroscopioCumple () {
        return Promise.resolve();
    }

    anguloGiroscopioCumple () {
        return Promise.resolve();
    }

    tarjetaAgitada () {
        return Promise.resolve();
    }

    tarjetaInclinada () {
        return Promise.resolve();
    }

    tarjetaInclinadaMasDe () {
        return Promise.resolve();
    }

    esperarHastaTarjetaAgitada () {
        return Promise.resolve();
    }

    esperarHastaTarjetaInclinada () {
        return Promise.resolve();
    }

    leerBoton () {
        return Promise.resolve();
    }

    botonPresionado () {
        return Promise.resolve();
    }

    esperarHastaBotonPresionado () {
        return Promise.resolve();
    }

    mientrasBotonPresionado () {
        return Promise.resolve();
    }

    contadorBoton () {
        return Promise.resolve();
    }

    reiniciarContadorBoton () {
        return Promise.resolve();
    }

    leerReceptorInfrarrojo () {
        return Promise.resolve();
    }

    senalInfrarrojaDetectada () {
        return Promise.resolve();
    }

    esperarHastaSenalInfrarroja () {
        return Promise.resolve();
    }

    mientrasSenalInfrarroja () {
        return Promise.resolve();
    }

    contadorSenalInfrarroja () {
        return Promise.resolve();
    }

    pulsosInfrarrojosEnTiempo () {
        return Promise.resolve();
    }

    reiniciarContadorSenalInfrarroja () {
        return Promise.resolve();
    }

    encenderEmisorInfrarrojo () {
        return Promise.resolve();
    }

    apagarEmisorInfrarrojo () {
        return Promise.resolve();
    }

    ponerEmisorInfrarrojo () {
        return Promise.resolve();
    }

    emitirInfrarrojoPorTiempo () {
        return Promise.resolve();
    }

    emitirPulsosInfrarrojos () {
        return Promise.resolve();
    }

    emisorInfrarrojoActivo () {
        return Promise.resolve();
    }

    encenderBuzzer () {
        return Promise.resolve();
    }

    apagarBuzzer () {
        return Promise.resolve();
    }

    tocarTonoBuzzer () {
        return Promise.resolve();
    }

    tocarNotaBuzzer () {
        return Promise.resolve();
    }

    tocarTonoContinuoBuzzer () {
        return Promise.resolve();
    }

    tocarNotaContinuaBuzzer () {
        return Promise.resolve();
    }

    silencioBuzzer () {
        return Promise.resolve();
    }

    buzzerActivo () {
        return Promise.resolve();
    }

    frecuenciaBuzzer () {
        return Promise.resolve();
    }

    leerLuzRaw () {
        return Promise.resolve();
    }

    porcentajeLuz () {
        return Promise.resolve();
    }

    hayMuchaLuz () {
        return Promise.resolve();
    }

    hayPocaLuz () {
        return Promise.resolve();
    }

    luzCumple () {
        return Promise.resolve();
    }

    esperarHastaLuz () {
        return Promise.resolve();
    }

    mientrasLuz () {
        return Promise.resolve();
    }

    leerTemperaturaRaw () {
        return Promise.resolve();
    }

    temperaturaCelsius () {
        return Promise.resolve();
    }

    temperaturaKelvin () {
        return Promise.resolve();
    }

    haceCalor () {
        return Promise.resolve();
    }

    haceFrio () {
        return Promise.resolve();
    }

    temperaturaCumple () {
        return Promise.resolve();
    }

    esperarHastaTemperatura () {
        return Promise.resolve();
    }

    mientrasTemperatura () {
        return Promise.resolve();
    }

    calibrarMicrofono () {
        return Promise.resolve();
    }

    leerMicrofonoRaw () {
        return Promise.resolve();
    }

    nivelSonido () {
        return Promise.resolve();
    }

    microfonoCalibrado () {
        return Promise.resolve();
    }

    haySonidoFuerte () {
        return Promise.resolve();
    }

    hayPocoSonido () {
        return Promise.resolve();
    }

    sonidoCumple () {
        return Promise.resolve();
    }

    esperarHastaSonido () {
        return Promise.resolve();
    }

    mientrasSonido () {
        return Promise.resolve();
    }

    iniciarBluetooth () {
        return Promise.resolve();
    }

    cerrarBluetooth () {
        return Promise.resolve();
    }

    bluetoothIniciado () {
        return Promise.resolve();
    }

    hayDatosBluetooth () {
        return Promise.resolve();
    }

    bytesBluetoothDisponibles () {
        return Promise.resolve();
    }

    enviarTextoBluetooth () {
        return Promise.resolve();
    }

    enviarLineaBluetooth () {
        return Promise.resolve();
    }

    enviarNumeroBluetooth () {
        return Promise.resolve();
    }

    enviarByteBluetooth () {
        return Promise.resolve();
    }

    leerByteBluetooth () {
        return Promise.resolve();
    }

    leerTextoBluetooth () {
        return Promise.resolve();
    }

    leerLineaBluetooth () {
        return Promise.resolve();
    }

    limpiarBufferBluetooth () {
        return Promise.resolve();
    }

    esperarHastaDatoBluetooth () {
        return Promise.resolve();
    }

    mientrasHayaDatosBluetooth () {
        return Promise.resolve();
    }

    stbBoardV2_initBootScreen () {
        return Promise.resolve();
    }

    arduino_stbv2inicio_stbBoardV2_initBootScreen () {
        return Promise.resolve();
    }

    whenarduinobegin () {
        return Promise.resolve();
    }

    stbBoardV2_whenArduinoBegin () {
        return Promise.resolve();
    }

    arduino_stbv2inicio_stbBoardV2_whenArduinoBegin () {
        return Promise.resolve();
    }

    iniciarMatrizLed () {
        return Promise.resolve();
    }

    encenderMatrizLed () {
        return Promise.resolve();
    }

    apagarMatrizLed () {
        return Promise.resolve();
    }

    brilloMatrizLed () {
        return Promise.resolve();
    }

    limpiarMatrizLed () {
        return Promise.resolve();
    }

    llenarMatrizLed () {
        return Promise.resolve();
    }

    ponerPixelMatrizLed () {
        return Promise.resolve();
    }

    alternarPixelMatrizLed () {
        return Promise.resolve();
    }

    pixelMatrizLedEncendido () {
        return Promise.resolve();
    }

    dibujarFilaMatrizLed () {
        return Promise.resolve();
    }

    dibujarColumnaMatrizLed () {
        return Promise.resolve();
    }

    mostrarPatronMatrizLed () {
        return Promise.resolve();
    }

    desplazarMatrizLed () {
        return Promise.resolve();
    }

    mostrarCaracterMatrizLed () {
        return Promise.resolve();
    }

    mostrarLetraMatrizLed () {
        return Promise.resolve();
    }

    mostrarNumeroMatrizLed () {
        return Promise.resolve();
    }

    mostrarTextoMatrizLed () {
        return Promise.resolve();
    }

    iniciarPantallaOled () {
        return Promise.resolve();
    }

    limpiarPantallaOled () {
        return Promise.resolve();
    }

    actualizarPantallaOled () {
        return Promise.resolve();
    }

    establecerCursorOled () {
        return Promise.resolve();
    }

    configurarTextoOled () {
        return Promise.resolve();
    }

    imprimirOled () {
        return Promise.resolve();
    }

    mostrarTextoOled () {
        return Promise.resolve();
    }

    dibujarPixelOled () {
        return Promise.resolve();
    }

    dibujarLineaOled () {
        return Promise.resolve();
    }

    dibujarRectanguloOled () {
        return Promise.resolve();
    }

    rellenarRectanguloOled () {
        return Promise.resolve();
    }

    dibujarCirculoOled () {
        return Promise.resolve();
    }

    rellenarCirculoOled () {
        return Promise.resolve();
    }

    dibujarTrianguloOled () {
        return Promise.resolve();
    }

    rellenarTrianguloOled () {
        return Promise.resolve();
    }
}

module.exports = OpenBlockSTBoardV2Device;
