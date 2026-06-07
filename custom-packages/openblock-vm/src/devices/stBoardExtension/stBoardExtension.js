/**
 * STBoard Extension
 *
 * Dispositivo personalizado basado en Arduino Uno para el ecosistema STB.
 * Hereda todos los bloques estándar de Arduino Uno y agrega categorías
 * exclusivas de la placa STBoard Extension.
 */
const OpenBlockArduinoUnoDevice = require('../arduinoUno/arduinoUno');

const ArduinoPeripheral = require('../common/arduino-peripheral');

const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

/**
 * Configuration of serialport (igual que Arduino Uno)
 * @readonly
 */
const SERIAL_CONFIG = {
    baudRate: 57600,
    dataBits: 8,
    stopBits: 1
};

/**
 * Configuration for arduino-cli.
 * @readonly
 */
const DIVECE_OPT = {
    type: 'arduino',
    fqbn: 'arduino:avr:uno',
    firmware: 'arduinoUno.hex'
};

/**
 * USB device filters (mismos que Arduino Uno + clones CH340)
 * @readonly
 */
const PNPID_LIST = [
    'USB\\VID_2341&PID_0043',
    'USB\\VID_2341&PID_0001',
    'USB\\VID_2341&PID_0243',
    'USB\\VID_2341&PID_0243',
    // For chinese clones that use CH340
    'USB\\VID_1A86&PID_7523'
];

/**
 * Manage communication with a STBoard Extension peripheral over a OpenBlock Link client socket.
 */
class STBoardExtensionPeripheral extends ArduinoPeripheral {
    /**
     * Construct a STBoard Extension communication object.
     * @param {Runtime} runtime - the OpenBlock runtime
     * @param {string} deviceId - the id of the extension
     * @param {string} originalDeviceId - the original id of the peripheral
     */
    constructor (runtime, deviceId, originalDeviceId) {
        super(runtime, deviceId, originalDeviceId, PNPID_LIST, SERIAL_CONFIG, DIVECE_OPT);
    }
}

/**
 * OpenBlock blocks to interact with a STBoard Extension peripheral.
 * Extends Arduino Uno and adds STB-specific block categories.
 */
class OpenBlockSTBoardExtensionDevice extends OpenBlockArduinoUnoDevice {
    get STB_DISTANCE_UNIT_MENU () {
        return [
            {
                text: 'cm',
                value: 'CM'
            },
            {
                text: 'rotaciones',
                value: 'ROTATIONS'
            },
            {
                text: 'grados',
                value: 'DEGREES'
            }
        ];
    }

    get STB_TURN_UNIT_MENU () {
        return [
            {
                text: 'grados',
                value: 'DEGREES'
            },
            {
                text: 'rotaciones',
                value: 'ROTATIONS'
            }
        ];
    }

    get STB_TRIGGER_PIN_MENU () {
        return [
            {
                text: 'A0',
                value: '0'
            },
            {
                text: 'A1',
                value: '1'
            }
        ];
    }

    get STB_TRIGGER_CONDITION_MENU () {
        return [
            {
                text: '>',
                value: 'GT'
            },
            {
                text: '<',
                value: 'LT'
            }
        ];
    }

    get STB_TIME_UNIT_MENU () {
        return [
            {
                text: 'segundos',
                value: 'SECONDS'
            },
            {
                text: 'milisegundos',
                value: 'MILLISECONDS'
            }
        ];
    }

    get STB_DIRECTION_MENU () {
        return [
            {
                text: 'Normal',
                value: 'NORMAL'
            },
            {
                text: 'Invertida',
                value: 'INVERTED'
            }
        ];
    }

    get STB_TURN_SIDE_MENU () {
        return [
            {
                text: 'Derecha',
                value: 'RIGHT'
            },
            {
                text: 'Izquierda',
                value: 'LEFT'
            }
        ];
    }

    get STB_MOTOR_MENU () {
        return [
            {
                text: 'A1',
                value: 'A1'
            },
            {
                text: 'A2',
                value: 'A2'
            },
            {
                text: 'Ambos',
                value: 'BOTH'
            }
        ];
    }

    /**
     * @return {string} - the ID of this device.
     */
    get DEVICE_ID () {
        return 'stBoardExtension';
    }

    /**
     * Construct a set of STBoard Extension blocks.
     * @param {Runtime} runtime - the OpenBlock runtime.
     * @param {string} originalDeviceId - the original id of the peripheral
     */
    constructor (runtime, originalDeviceId) {
        super(runtime, originalDeviceId);

        // Use STBoard Extension peripheral instance
        this._peripheral = new STBoardExtensionPeripheral(this.runtime, this.DEVICE_ID, originalDeviceId);
    }

    /**
     * @returns {Array.<object>} metadata for this device and its blocks.
     * Returns all standard Arduino Uno categories PLUS STBoard-specific ones.
     */
    getInfo () {
        const unoCategories = super.getInfo();
        const stbCategories = [
            require('./categories/01-motores')(this, {BlockType, ArgumentType})
        ];
        return [...unoCategories, ...stbCategories];
    }

    // Los bloques de C++ son procesados en el lado del generador (openblock-blocks)
    configurarMotores () {
        return Promise.resolve();
    }

    definirDireccionMotorA1 () {
        return Promise.resolve();
    }

    definirDireccionMotorA2 () {
        return Promise.resolve();
    }

    definirVelocidadMotor () {
        return Promise.resolve();
    }

    avanzarMotor () {
        return Promise.resolve();
    }

    retrocederMotor () {
        return Promise.resolve();
    }

    avanzarMotorPorTiempo () {
        return Promise.resolve();
    }

    avanzarMotorPorDistancia () {
        return Promise.resolve();
    }

    avanzarMotorPorDistanciaGuardada () {
        return Promise.resolve();
    }

    girarMotor () {
        return Promise.resolve();
    }

    girarMotorPorValor () {
        return Promise.resolve();
    }

    detenerMotor () {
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

    configurarTrigger () {
        return Promise.resolve();
    }

    desactivarTrigger () {
        return Promise.resolve();
    }

    desactivarTodosLosTriggers () {
        return Promise.resolve();
    }

    velocidadActualMotor () {
        return Promise.resolve(0);
    }

    motoresConfigurados () {
        return Promise.resolve(false);
    }

    velocidadGuardadaMotor () {
        return Promise.resolve(0);
    }

    motorEnMovimiento () {
        return Promise.resolve(false);
    }

    encoderMotor () {
        return Promise.resolve(0);
    }

    distanciaRecorridaMotor () {
        return Promise.resolve(0);
    }

    reiniciarDistanciaMotor () {
        return Promise.resolve();
    }

    leerTrigger () {
        return Promise.resolve(0);
    }

    diametroRuedaConfigurado () {
        return Promise.resolve(6.5);
    }

    rpmMaxConfigurado () {
        return Promise.resolve(120);
    }

    anchoEntreRuedasConfigurado () {
        return Promise.resolve(14);
    }
}

module.exports = OpenBlockSTBoardExtensionDevice;
