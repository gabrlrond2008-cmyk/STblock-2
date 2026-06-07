const formatMessage = require('format-message');

const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const ProgramModeType = require('../../extension-support/program-mode-type');

const ArduinoPeripheral = require('../common/arduino-peripheral');
const {
    Pins, Level, Buadrate, Eol, Mode, InterrupMode,
    DataType, BitwiseOp, WatchdogTime, AnalogReference
} = require('../common/categories/constants');

/**
 * The list of USB device filters.
 * @readonly
 */
const PNPID_LIST = [
    // https://github.com/arduino/Arduino/blob/1.8.0/hardware/arduino/avr/boards.txt#L51-L58
    'USB\\VID_2341&PID_0043',
    'USB\\VID_2341&PID_0001',
    'USB\\VID_2A03&PID_0043',
    'USB\\VID_2341&PID_0243',
    // For chinese clones that use CH340
    'USB\\VID_1A86&PID_7523'
];

/**
 * Configuration of serialport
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

const SHARED_GAME_MODE_CATEGORY_IDS = new Set(['advanced', 'comm', 'math', 'text', 'sdcard']);

const stripProgramModeFromBlocks = blocks => blocks.map(block => {
    if (typeof block === 'string') return block;
    const {programMode, ...rest} = block;
    return rest;
});

const normalizeSharedGameModeCategories = categories => categories.map(category => {
    if (!SHARED_GAME_MODE_CATEGORY_IDS.has(category.id) || !Array.isArray(category.blocks)) {
        return category;
    }
    return {
        ...category,
        blocks: stripProgramModeFromBlocks(category.blocks)
    };
});

/**
 * Manage communication with a Arduino Uno peripheral over a OpenBlock Link client socket.
 */
class ArduinoUno extends ArduinoPeripheral{
    /**
     * Construct a Arduino communication object.
     * @param {Runtime} runtime - the OpenBlock runtime
     * @param {string} deviceId - the id of the extension
     * @param {string} originalDeviceId - the original id of the peripheral, like xxx_arduinoUno
     */
    constructor (runtime, deviceId, originalDeviceId) {
        super(runtime, deviceId, originalDeviceId, PNPID_LIST, SERIAL_CONFIG, DIVECE_OPT);
    }
}

/**
 * OpenBlock blocks to interact with a Arduino Uno peripheral.
 */
class OpenBlockArduinoUnoDevice {
    /**
     * @return {string} - the ID of this extension.
     */
    get DEVICE_ID () {
        return 'arduinoUno';
    }

    get PINS_MENU () {
        return [
            {
                text: '0',
                value: Pins.D0
            },
            {
                text: '1',
                value: Pins.D1
            },
            {
                text: '2',
                value: Pins.D2
            },
            {
                text: '3',
                value: Pins.D3
            },
            {
                text: '4',
                value: Pins.D4
            },
            {
                text: '5',
                value: Pins.D5
            },
            {
                text: '6',
                value: Pins.D6
            },
            {
                text: '7',
                value: Pins.D7
            },
            {
                text: '8',
                value: Pins.D8
            },
            {
                text: '9',
                value: Pins.D9
            },
            {
                text: '10',
                value: Pins.D10
            },
            {
                text: '11',
                value: Pins.D11
            },
            {
                text: '12',
                value: Pins.D12
            },
            {
                text: '13',
                value: Pins.D13
            },
            {
                text: 'A0',
                value: Pins.A0
            },
            {
                text: 'A1',
                value: Pins.A1
            },
            {
                text: 'A2',
                value: Pins.A2
            },
            {
                text: 'A3',
                value: Pins.A3
            },
            {
                text: 'A4',
                value: Pins.A4
            },
            {
                text: 'A5',
                value: Pins.A5
            }
        ];
    }

    get MODE_MENU () {
        return [
            {
                text: formatMessage({
                    id: 'arduinoUno.modeMenu.input',
                    default: 'entrada',
                    description: 'label for input pin mode'
                }),
                value: Mode.Input
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.modeMenu.output',
                    default: 'salida',
                    description: 'label for output pin mode'
                }),
                value: Mode.Output
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.modeMenu.inputPullup',
                    default: 'entrada-pullup',
                    description: 'label for input-pullup pin mode'
                }),
                value: Mode.InputPullup
            }
        ];
    }

    get ANALOG_PINS_MENU () {
        return [
            {
                text: 'A0',
                value: Pins.A0
            },
            {
                text: 'A1',
                value: Pins.A1
            },
            {
                text: 'A2',
                value: Pins.A2
            },
            {
                text: 'A3',
                value: Pins.A3
            },
            {
                text: 'A4',
                value: Pins.A4
            },
            {
                text: 'A5',
                value: Pins.A5
            }
        ];
    }

    get LEVEL_MENU () {
        return [
            {
                text: formatMessage({
                    id: 'arduinoUno.levelMenu.high',
                    default: 'alto',
                    description: 'label for high level'
                }),
                value: Level.High
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.levelMenu.low',
                    default: 'bajo',
                    description: 'label for low level'
                }),
                value: Level.Low
            }
        ];
    }

    get PWM_PINS_MENU () {
        return [
            {
                text: '3',
                value: Pins.D3
            },
            {
                text: '5',
                value: Pins.D5
            },
            {
                text: '6',
                value: Pins.D6
            },
            {
                text: '9',
                value: Pins.D9
            },
            {
                text: '10',
                value: Pins.D10
            },
            {
                text: '11',
                value: Pins.D11
            }
        ];
    }

    get INTERRUPT_PINS_MENU () {
        return [
            {
                text: '2',
                value: Pins.D2
            },
            {
                text: '3',
                value: Pins.D3
            }
        ];
    }

    get INTERRUP_MODE_MENU () {
        return [
            {
                text: formatMessage({
                    id: 'arduinoUno.InterrupModeMenu.risingEdge',
                    default: 'flanco ascendente',
                    description: 'label for rising edge interrup'
                }),
                value: InterrupMode.Rising
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.InterrupModeMenu.fallingEdge',
                    default: 'flanco descendente',
                    description: 'label for falling edge interrup'
                }),
                value: InterrupMode.Falling
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.InterrupModeMenu.changeEdge',
                    default: 'cambio de flanco',
                    description: 'label for change edge interrup'
                }),
                value: InterrupMode.Change
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.InterrupModeMenu.low',
                    default: 'nivel bajo',
                    description: 'label for low interrup'
                }),
                value: InterrupMode.Low
            }
        ];
    }

    get BAUDTATE_MENU () {
        return [
            {
                text: '4800',
                value: Buadrate.B4800
            },
            {
                text: '9600',
                value: Buadrate.B9600
            },
            {
                text: '19200',
                value: Buadrate.B19200
            },
            {
                text: '38400',
                value: Buadrate.B38400
            },
            {
                text: '57600',
                value: Buadrate.B57600
            },
            {
                text: '76800',
                value: Buadrate.B76800
            },
            {
                text: '115200',
                value: Buadrate.B115200
            }
        ];
    }

    get EOL_MENU () {
        return [
            {
                text: formatMessage({
                    id: 'arduinoUno.eolMenu.warp',
                    default: 'con salto',
                    description: 'label for warp print'
                }),
                value: Eol.Warp
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.eolMenu.noWarp',
                    default: 'sin salto',
                    description: 'label for no warp print'
                }),
                value: Eol.NoWarp
            }
        ];
    }

    get DATA_TYPE_MENU () {
        return [
            {
                text: formatMessage({
                    id: 'arduinoUno.dataTypeMenu.integer',
                    default: 'entero',
                    description: 'label for integer'
                }),
                value: DataType.Integer
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.dataTypeMenu.decimal',
                    default: 'decimal',
                    description: 'label for decimal number'
                }),
                value: DataType.Decimal
            },
            {
                text: formatMessage({
                    id: 'arduinoUno.dataTypeMenu.string',
                    default: 'texto',
                    description: 'label for string'
                }),
                value: DataType.String
            }
        ];
    }

    get ARRAY_TYPE_MENU () {
        return [
            {
                text: 'int',
                value: 'int'
            },
            {
                text: 'float',
                value: 'float'
            },
            {
                text: 'String',
                value: 'String'
            },
            {
                text: 'bool',
                value: 'bool'
            },
            {
                text: 'char',
                value: 'char'
            }
        ];
    }

    get BITWISE_MENU () {
        return [
            { text: 'AND (&)', value: BitwiseOp.And },
            { text: 'OR (|)', value: BitwiseOp.Or },
            { text: 'XOR (^)', value: BitwiseOp.Xor },
            { text: 'NOT (~)', value: BitwiseOp.Not },
            { text: 'desplazar izquierda (<<)', value: BitwiseOp.ShiftL },
            { text: 'desplazar derecha (>>)', value: BitwiseOp.ShiftR }
        ];
    }

    get WATCHDOG_TIME_MENU () {
        return [
            { text: '15ms', value: WatchdogTime.MS15 },
            { text: '30ms', value: WatchdogTime.MS30 },
            { text: '60ms', value: WatchdogTime.MS60 },
            { text: '120ms', value: WatchdogTime.MS120 },
            { text: '250ms', value: WatchdogTime.MS250 },
            { text: '500ms', value: WatchdogTime.MS500 },
            { text: '1s', value: WatchdogTime.S1 },
            { text: '2s', value: WatchdogTime.S2 },
            { text: '4s', value: WatchdogTime.S4 },
            { text: '8s', value: WatchdogTime.S8 }
        ];
    }

    get ANALOG_REFERENCE_MENU () {
        return [
            { text: 'predeterminada (DEFAULT)', value: AnalogReference.Default },
            { text: 'interna (INTERNAL)', value: AnalogReference.Internal },
            { text: 'externa (EXTERNAL)', value: AnalogReference.External }
        ];
    }

    get BITWISE_MENU () {
        return [
            { text: 'AND (&)', value: BitwiseOp.And },
            { text: 'OR (|)', value: BitwiseOp.Or },
            { text: 'XOR (^)', value: BitwiseOp.Xor },
            { text: 'NOT (~)', value: BitwiseOp.Not },
            { text: 'desplazar izquierda (<<)', value: BitwiseOp.ShiftL },
            { text: 'desplazar derecha (>>)', value: BitwiseOp.ShiftR }
        ];
    }

    get WATCHDOG_TIME_MENU () {
        return [
            { text: '15ms', value: WatchdogTime.MS15 },
            { text: '30ms', value: WatchdogTime.MS30 },
            { text: '60ms', value: WatchdogTime.MS60 },
            { text: '120ms', value: WatchdogTime.MS120 },
            { text: '250ms', value: WatchdogTime.MS250 },
            { text: '500ms', value: WatchdogTime.MS500 },
            { text: '1s', value: WatchdogTime.S1 },
            { text: '2s', value: WatchdogTime.S2 },
            { text: '4s', value: WatchdogTime.S4 },
            { text: '8s', value: WatchdogTime.S8 }
        ];
    }

    get ANALOG_REFERENCE_MENU () {
        return [
            { text: 'predeterminada (DEFAULT)', value: AnalogReference.Default },
            { text: 'interna (INTERNAL)', value: AnalogReference.Internal },
            { text: 'externa (EXTERNAL)', value: AnalogReference.External }
        ];
    }

    get SHIFT_ORDER_MENU () {
        return [
            { text: 'bit menos significativo primero (LSBFIRST)', value: 'LSBFIRST' },
            { text: 'bit más significativo primero (MSBFIRST)', value: 'MSBFIRST' }
        ];
    }

    get PULSE_TYPE_MENU () {
        return [
            { text: 'ALTO (HIGH)', value: 'HIGH' },
            { text: 'BAJO (LOW)', value: 'LOW' }
        ];
    }

    get SLEEP_MODE_MENU () {
        return [
            { text: 'IDLE (mínimo)', value: 'SLEEP_MODE_IDLE' },
            { text: 'ADC Noise Reduction', value: 'SLEEP_MODE_ADC' },
            { text: 'Power Down (máximo ahorro)', value: 'SLEEP_MODE_PWR_DOWN' },
            { text: 'Power Save', value: 'SLEEP_MODE_PWR_SAVE' },
            { text: 'Standby', value: 'SLEEP_MODE_STANDBY' }
        ];
    }

    get SPI_MODE_MENU () {
        return [
            { text: 'Modo 0 (CPOL=0, CPHA=0)', value: 'SPI_MODE0' },
            { text: 'Modo 1 (CPOL=0, CPHA=1)', value: 'SPI_MODE1' },
            { text: 'Modo 2 (CPOL=1, CPHA=0)', value: 'SPI_MODE2' },
            { text: 'Modo 3 (CPOL=1, CPHA=1)', value: 'SPI_MODE3' }
        ];
    }

    get SPI_ORDER_MENU () {
        return [
            { text: 'MSB primero (MSBFIRST)', value: 'MSBFIRST' },
            { text: 'LSB primero (LSBFIRST)', value: 'LSBFIRST' }
        ];
    }

    get I2C_SPEED_MENU () {
        return [
            { text: '100 kHz (estándar)', value: '100000' },
            { text: '400 kHz (rápido)', value: '400000' }
        ];
    }

    get ROUND_MODE_MENU () {
        return [
            { text: 'redondear', value: 'round' },
            { text: 'hacia arriba (ceil)', value: 'ceil' },
            { text: 'hacia abajo (floor)', value: 'floor' }
        ];
    }

    get TEXT_CASE_MENU () {
        return [
            { text: 'mayúsculas', value: 'upper' },
            { text: 'minúsculas', value: 'lower' }
        ];
    }

    get FILE_MODE_MENU () {
        return [
            { text: 'escritura (FILE_WRITE)', value: 'FILE_WRITE' },
            { text: 'lectura (FILE_READ)', value: 'FILE_READ' }
        ];
    }

    get SD_CS_PINS_MENU () {
        return [
            { text: '10 (por defecto)', value: '10' },
            { text: '4 (Ethernet Shield)', value: '4' },
            { text: '53 (Mega)', value: '53' }
        ];
    }

    get STRUCT_FIELD_TYPE_MENU () {
        return [
            { text: 'int', value: 'int' },
            { text: 'float', value: 'float' },
            { text: 'bool', value: 'bool' },
            { text: 'String', value: 'String' },
            { text: 'byte', value: 'byte' },
            { text: 'long', value: 'long' }
        ];
    }

    /**
     * Construct a set of Arduino blocks.
     * @param {Runtime} runtime - the OpenBlock runtime.
     * @param {string} originalDeviceId - the original id of the peripheral, like xxx_arduinoUno
     */
    constructor (runtime, originalDeviceId) {
        /**
         * The OpenBlock runtime.
         * @type {Runtime}
         */
        this.runtime = runtime;

        // Create a new Arduino uno peripheral instance
        this._peripheral = new ArduinoUno(this.runtime, this.DEVICE_ID, originalDeviceId);

        this._peripheral.numDigitalPins = 14;

        // Bind methods explicitly to ensure VM can find them
        this.rawCode = this.rawCode.bind(this);
        this.rawReporter = this.rawReporter.bind(this);
        this.rawDefinition = this.rawDefinition.bind(this);
        this.pro_rawCode = this.pro_rawCode.bind(this);
        this.pro_rawReporter = this.pro_rawReporter.bind(this);
        this.pro_rawDefinition = this.pro_rawDefinition.bind(this);
        this.pro_serialReadStringUntil = this.pro_serialReadStringUntil.bind(this);
        this.pro_serialFlush = this.pro_serialFlush.bind(this);
        this.pro_powerSleep = this.pro_powerSleep.bind(this);
        this.controlSwitch = this.controlSwitch.bind(this);
        this.controlCase = this.controlCase.bind(this);
        this.controlDefault = this.controlDefault.bind(this);
    }

    /**
     * @returns {Array.<object>} metadata for this extension and its blocks.
     */
    getInfo () {
        const ctx = {formatMessage, BlockType, ArgumentType, ProgramModeType, Pins, Level, Buadrate, Eol, Mode, InterrupMode, DataType, BitwiseOp, WatchdogTime, AnalogReference};
        const categories = [
            require('../common/categories/01-pin')(this, ctx),
            require('../common/categories/02-serial')(this, ctx),
            require('../common/categories/03-data')(this, ctx),
            require('../common/categories/04-arrays')(this, ctx),
            require('../common/categories/05-advanced')(this, ctx),
            require('../common/categories/06-comm')(this, ctx),
            require('../common/categories/07-math')(this, ctx),
            require('../common/categories/08-text')(this, ctx),
            require('../common/categories/09-sdcard')(this, ctx),
            require('../common/categories/10-structs')(this, ctx)
        ];
        return normalizeSharedGameModeCategories(categories);
    }

    /**
     * Set pin mode.
     * @param {object} args - the block's arguments.
     * @return {Promise} - a Promise that resolves after the set pin mode is done.
     */
    setPinMode (args) {
        this._peripheral.setPinMode(args.PIN, args.MODE);
        return Promise.resolve();
    }

    /**
     * Set pin digital out level.
     * @param {object} args - the block's arguments.
     * @return {Promise} - a Promise that resolves after the set pin digital out level is done.
     */
    setDigitalOutput (args) {
        this._peripheral.setDigitalOutput(args.PIN, args.LEVEL);
        return Promise.resolve();
    }

    /**
     * Set pin pwm out value.
     * @param {object} args - the block's arguments.
     * @return {Promise} - a Promise that resolves after the set pin pwm out value is done.
     */
    setPwmOutput (args) {
        this._peripheral.setPwmOutput(args.PIN, args.OUT);
        return Promise.resolve();
    }

    /**
     * Read pin digital level.
     * @param {object} args - the block's arguments.
     * @return {boolean} - true if read high level, false if read low level.
     */
    readDigitalPin (args) {
        return this._peripheral.readDigitalPin(args.PIN);
    }

    /**
     * Read analog pin.
     * @param {object} args - the block's arguments.
     * @return {number} - analog value fo the pin.
     */
    readAnalogPin (args) {
        return this._peripheral.readAnalogPin(args.PIN);
    }

    /**
     * Set servo out put.
     * @param {object} args - the block's arguments.
     * @return {Promise} - a Promise that resolves after the set servo out value is done.
     */
    setServoOutput (args) {
        this._peripheral.setServoOutput(args.PIN, args.OUT);
        return Promise.resolve();
    }

    attachServo () {
        return Promise.resolve();
    }

    setServoPulseOutput () {
        return Promise.resolve();
    }

    setContinuousServoSpeed () {
        return Promise.resolve();
    }

    detachServo () {
        return Promise.resolve();
    }

    readServoAngle () {
        return Promise.resolve();
    }

    readServoPulse () {
        return Promise.resolve();
    }

    centerServo () {
        return Promise.resolve();
    }

    stopContinuousServo () {
        return Promise.resolve();
    }

    moveServoSmooth () {
        return Promise.resolve();
    }

    isServoAttached () {
        return false;
    }

    // Array operation stubs (for live mode compatibility)
    arrayDeclare () {
        return Promise.resolve();
    }

    arrayDeclareWithValues () {
        return Promise.resolve();
    }

    arrayGet () {
        return 0;
    }

    arraySet () {
        return Promise.resolve();
    }

    arrayLength () {
        return 0;
    }

    arrayPush () {
        return Promise.resolve();
    }

    arrayPop () {
        return 0;
    }

    arrayInsert () {
        return Promise.resolve();
    }

    arrayRemove () {
        return Promise.resolve();
    }

    arrayIndexOf () {
        return -1;
    }

    arrayContains () {
        return false;
    }

    arrayClear () {
        return Promise.resolve();
    }

    arrayReverse () {
        return Promise.resolve();
    }

    bitwiseOp () {
        return 0;
    }

    bitwiseNot () {
        return 0;
    }

    eepromWrite () {
        return Promise.resolve();
    }

    eepromRead () {
        return 0;
    }

    watchdogEnable () {
        return Promise.resolve();
    }

    watchdogReset () {
        return Promise.resolve();
    }

    getMicros () {
        return 0;
    }

    delayMicros () {
        return Promise.resolve();
    }

    setAnalogReference () {
        return Promise.resolve();
    }

    softwareReset () {
        return Promise.resolve();
    }

    attachInterrupt () { return Promise.resolve(); }
    detachInterrupt () { return Promise.resolve(); }
    pulseIn () { return 0; }
    shiftOut () { return Promise.resolve(); }
    controlBreak () { return Promise.resolve(); }
    controlSwitch () { return Promise.resolve(); }
    controlCase () { return Promise.resolve(); }
    controlDefault () { return Promise.resolve(); }

    rawCode () { return Promise.resolve(); }
    rawReporter () { return 0; }
    rawDefinition () { return Promise.resolve(); }
    pro_rawCode () { return Promise.resolve(); }
    pro_rawReporter () { return 0; }
    pro_rawDefinition () { return Promise.resolve(); }
    pro_serialReadStringUntil () { return ''; }
    pro_serialFlush () { return Promise.resolve(); }
    pro_powerSleep () { return Promise.resolve(); }

    // I2C Communication stubs
    i2cBegin () { return Promise.resolve(); }
    i2cSetClock () { return Promise.resolve(); }
    i2cBeginTransmission () { return Promise.resolve(); }
    i2cWriteByte () { return Promise.resolve(); }
    i2cWriteString () { return Promise.resolve(); }
    i2cEndTransmission () { return 0; }
    i2cRequestFrom () { return Promise.resolve(); }
    i2cAvailable () { return 0; }
    i2cRead () { return 0; }
    i2cScan () { return Promise.resolve(); }

    // SPI Communication stubs
    spiBegin () { return Promise.resolve(); }
    spiSettings () { return Promise.resolve(); }
    spiBeginTransaction () { return Promise.resolve(); }
    spiTransfer () { return 0; }
    spiTransferArray () { return Promise.resolve(); }
    spiEndTransaction () { return Promise.resolve(); }
    spiEnd () { return Promise.resolve(); }

    // Math operation stubs
    mathPow () { return 0; }
    mathSqrt () { return 0; }
    mathAbs () { return 0; }
    mathRound () { return 0; }
    mathRoundDecimals () { return 0; }
    mathRandom () { return 0; }
    mathRandomSeed () { return Promise.resolve(); }
    mathRandomSeedAnalog () { return Promise.resolve(); }
    mathArraySum () { return 0; }
    mathArrayAverage () { return 0; }
    mathArrayMax () { return 0; }
    mathArrayMin () { return 0; }
    mathArraySort () { return Promise.resolve(); }

    // Text operation stubs
    textLength () { return 0; }
    textCharAt () { return ''; }
    textSubstring () { return ''; }
    textCase () { return ''; }
    textTrim () { return ''; }
    textStartsWith () { return false; }
    textEndsWith () { return false; }
    textIndexOf () { return -1; }
    textReplace () { return ''; }
    textRepeat () { return ''; }
    textToAscii () { return 0; }
    textFromAscii () { return ''; }

    // SD Card operation stubs
    sdBegin () { return false; }
    sdExists () { return false; }
    sdOpen () { return false; }
    sdClose () { return Promise.resolve(); }
    sdWrite () { return Promise.resolve(); }
    sdWriteLine () { return Promise.resolve(); }
    sdReadLine () { return ''; }
    sdReadAll () { return ''; }
    sdAvailable () { return false; }
    sdRemove () { return false; }
    sdMkdir () { return false; }
    sdFileSize () { return 0; }

    // Struct operation stubs
    structDefine () { return Promise.resolve(); }
    structCreate () { return Promise.resolve(); }
    structSet () { return Promise.resolve(); }
    structGet () { return 0; }
    structArrayCreate () { return Promise.resolve(); }
    structArraySet () { return Promise.resolve(); }
    structArrayGet () { return 0; }

    // Serial operation stubs
    serialBegin () { return Promise.resolve(); }
    serialPrint () { return Promise.resolve(); }
    serialAvailable () { return 0; }
    serialReadAByte () { return 0; }

    // Data operation stubs
    dataMap () { return 0; }
    dataConstrain () { return 0; }
    dataConvert () { return 0; }
    dataConvertASCIICharacter () { return ''; }
    dataConvertASCIINumber () { return 0; }
}

module.exports = OpenBlockArduinoUnoDevice;
