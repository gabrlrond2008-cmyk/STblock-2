// ================================================================
// Categoría: Comunicación (id: 'comm')
// Color: #FF6680
// Archivo original: arduinoUno.js (getInfo(), ~línea 1833)
// Bloques I2C, SPI, WiFi, Ethernet, Bluetooth, RF, IR, LCD
// ================================================================

const category = {
    id: 'comm',
    name: 'Comunicacion',
    color1: '#FF6680',
    color2: '#E64D66',
    color3: '#E64D66',

    blocks: [
        // ── I2C ───────────────────────────────────────────────
        {
            opcode: 'i2cInit',
            blockType: 'COMMAND',
            text: 'I2C inicializar'
        },
        {
            opcode: 'i2cBeginTransmission',
            blockType: 'COMMAND',
            text: 'I2C iniciar transmision direccion [ADDR]',
            arguments: {
                ADDR: { type: 'NUMBER', defaultValue: '0x68' }
            }
        },
        {
            opcode: 'i2cWrite',
            blockType: 'COMMAND',
            text: 'I2C escribir [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'i2cEndTransmission',
            blockType: 'REPORTER',
            text: 'I2C finalizar transmision'
        },
        {
            opcode: 'i2cRequestFrom',
            blockType: 'COMMAND',
            text: 'I2C solicitar [COUNT] bytes de direccion [ADDR]',
            arguments: {
                COUNT: { type: 'NUMBER', defaultValue: '1' },
                ADDR:  { type: 'NUMBER', defaultValue: '0x68' }
            }
        },
        {
            opcode: 'i2cRead',
            blockType: 'REPORTER',
            text: 'I2C leer'
        },
        {
            opcode: 'i2cAvailable',
            blockType: 'REPORTER',
            text: 'I2C disponible'
        },
        {
            opcode: 'i2cSetClock',
            blockType: 'COMMAND',
            text: 'I2C configurar frecuencia [FREQ] Hz',
            arguments: {
                FREQ: { type: 'NUMBER', defaultValue: '100000' }
            }
        },
        {
            opcode: 'i2cScan',
            blockType: 'COMMAND',
            text: 'I2C escanear'
        },

        // ── SPI ───────────────────────────────────────────────
        {
            opcode: 'spiInit',
            blockType: 'COMMAND',
            text: 'SPI inicializar'
        },
        {
            opcode: 'spiBeginTransaction',
            blockType: 'COMMAND',
            text: 'SPI iniciar transaccion velocidad [SPEED] bitOrder [BIT_ORDER] dataMode [DATA_MODE]',
            arguments: {
                SPEED:     { type: 'NUMBER', defaultValue: '4000000' },
                BIT_ORDER: { type: 'STRING', menu: 'SPI_BIT_ORDER_MENU' },
                DATA_MODE: { type: 'STRING', menu: 'SPI_DATA_MODE_MENU' }
            }
        },
        {
            opcode: 'spiTransfer',
            blockType: 'REPORTER',
            text: 'SPI transferir [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'spiEndTransaction',
            blockType: 'COMMAND',
            text: 'SPI finalizar transaccion'
        },

        // ── SOFTWARE SERIAL ───────────────────────────────────
        {
            opcode: 'configurarSoftwareSerial',
            blockType: 'COMMAND',
            text: 'configurar software serial RX [RX_PIN] TX [TX_PIN] baudrate [BAUD]',
            arguments: {
                RX_PIN: { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' },
                TX_PIN: { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' },
                BAUD:   { type: 'NUMBER', menu: 'BAUD_MENU' }
            }
        },
        {
            opcode: 'softwareSerialPrint',
            blockType: 'COMMAND',
            text: 'software serial imprimir [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'softwareSerialPrintLn',
            blockType: 'COMMAND',
            text: 'software serial imprimir con salto de linea [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'softwareSerialRead',
            blockType: 'REPORTER',
            text: 'software serial leer'
        },
        {
            opcode: 'softwareSerialAvailable',
            blockType: 'REPORTER',
            text: 'software serial disponible'
        },

        // ── WiFi ──────────────────────────────────────────────
        {
            opcode: 'wifiConectar',
            blockType: 'COMMAND',
            text: 'wifi conectar red [SSID] password [PASSWORD]',
            arguments: {
                SSID:     { type: 'STRING', defaultValue: 'red' },
                PASSWORD: { type: 'STRING', defaultValue: 'password' }
            }
        },
        {
            opcode: 'wifiEstado',
            blockType: 'REPORTER',
            text: 'wifi estado'
        },
        {
            opcode: 'wifiIniciarServidor',
            blockType: 'COMMAND',
            text: 'wifi iniciar servidor puerto [PORT]',
            arguments: {
                PORT: { type: 'NUMBER', defaultValue: '80' }
            }
        },
        {
            opcode: 'wifiEnviarPeticionHTTP',
            blockType: 'COMMAND',
            text: 'wifi enviar peticion [METHOD] a [URL]',
            arguments: {
                METHOD: { type: 'STRING', menu: 'HTTP_METHOD_MENU' },
                URL:    { type: 'STRING', defaultValue: 'http://ejemplo.com' }
            }
        },
        {
            opcode: 'wifiLeerRespuesta',
            blockType: 'REPORTER',
            text: 'wifi leer respuesta'
        },

        // ── Ethernet ──────────────────────────────────────────
        {
            opcode: 'ethernetIniciar',
            blockType: 'COMMAND',
            text: 'ethernet iniciar mac [MAC]',
            arguments: {
                MAC: { type: 'STRING', defaultValue: '00:11:22:33:44:55' }
            }
        },

        // ── Bluetooth ─────────────────────────────────────────
        {
            opcode: 'bluetoothIniciar',
            blockType: 'COMMAND',
            text: 'bluetooth iniciar nombre [NAME] baudrate [BAUD]',
            arguments: {
                NAME: { type: 'STRING', defaultValue: 'ArduinoBT' },
                BAUD: { type: 'NUMBER', menu: 'BAUD_MENU' }
            }
        },
        {
            opcode: 'bluetoothEnviar',
            blockType: 'COMMAND',
            text: 'bluetooth enviar [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'bluetoothRecibir',
            blockType: 'REPORTER',
            text: 'bluetooth recibir'
        },

        // ── RF 433MHz ─────────────────────────────────────────
        {
            opcode: 'rfIniciar',
            blockType: 'COMMAND',
            text: 'RF iniciar receptor [RX_PIN] emisor [TX_PIN]',
            arguments: {
                RX_PIN: { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' },
                TX_PIN: { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' }
            }
        },
        {
            opcode: 'rfEnviar',
            blockType: 'COMMAND',
            text: 'RF enviar [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'rfRecibir',
            blockType: 'REPORTER',
            text: 'RF recibir'
        },

        // ── IR ────────────────────────────────────────────────
        {
            opcode: 'irIniciarReceptor',
            blockType: 'COMMAND',
            text: 'IR iniciar receptor pin [PIN]',
            arguments: {
                PIN: { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' }
            }
        },
        {
            opcode: 'irRecibir',
            blockType: 'REPORTER',
            text: 'IR recibir codigo'
        },
        {
            opcode: 'irIniciarEmisor',
            blockType: 'COMMAND',
            text: 'IR iniciar emisor pin [PIN]',
            arguments: {
                PIN: { type: 'NUMBER', menu: 'DIGITAL_PIN_MENU' }
            }
        },
        {
            opcode: 'irEnviar',
            blockType: 'COMMAND',
            text: 'IR enviar codigo [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },

        // ── LCD 1602 I2C ──────────────────────────────────────
        {
            opcode: 'lcdIniciar',
            blockType: 'COMMAND',
            text: 'LCD iniciar direccion [ADDR] columnas [COL] filas [ROW]',
            arguments: {
                ADDR: { type: 'NUMBER', defaultValue: '0x27' },
                COL:  { type: 'NUMBER', defaultValue: '16' },
                ROW:  { type: 'NUMBER', defaultValue: '2' }
            }
        },
        {
            opcode: 'lcdImprimir',
            blockType: 'COMMAND',
            text: 'LCD imprimir [VALUE]',
            arguments: {
                VALUE: { type: 'STRING', defaultValue: 'hola' }
            }
        },
        {
            opcode: 'lcdImprimirVariable',
            blockType: 'COMMAND',
            text: 'LCD imprimir variable [VALUE]',
            arguments: {
                VALUE: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'lcdPosicionCursor',
            blockType: 'COMMAND',
            text: 'LCD posicion cursor columna [COL] fila [ROW]',
            arguments: {
                COL: { type: 'NUMBER', defaultValue: '0' },
                ROW: { type: 'NUMBER', defaultValue: '0' }
            }
        },
        {
            opcode: 'lcdLimpiar',
            blockType: 'COMMAND',
            text: 'LCD limpiar'
        },
        {
            opcode: 'lcdEncenderApagar',
            blockType: 'COMMAND',
            text: 'LCD [STATE]',
            arguments: {
                STATE: { type: 'NUMBER', menu: 'LCD_STATE_MENU' }
            }
        },
        {
            opcode: 'lcdCrearCaracterPersonalizado',
            blockType: 'COMMAND',
            text: 'LCD crear caracter [LOCATION] datos [VALUE]',
            arguments: {
                LOCATION: { type: 'NUMBER', defaultValue: '0' },
                VALUE:    { type: 'NUMBER', defaultValue: '0' }
            }
        }
    ],

    menus: {
        SPI_BIT_ORDER_MENU: {
            acceptReporters: true,
            items: [
                { text: 'MSB primero',  value: 'MSBFIRST' },
                { text: 'LSB primero',  value: 'LSBFIRST' }
            ]
        },
        SPI_DATA_MODE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'modo 0', value: 'SPI_MODE0' },
                { text: 'modo 1', value: 'SPI_MODE1' },
                { text: 'modo 2', value: 'SPI_MODE2' },
                { text: 'modo 3', value: 'SPI_MODE3' }
            ]
        },
        HTTP_METHOD_MENU: {
            acceptReporters: true,
            items: [
                { text: 'GET',    value: 'GET'    },
                { text: 'POST',   value: 'POST'   },
                { text: 'PUT',    value: 'PUT'    },
                { text: 'DELETE', value: 'DELETE' }
            ]
        },
        LCD_STATE_MENU: {
            acceptReporters: true,
            items: [
                { text: 'encender', value: 'ON'  },
                { text: 'apagar',   value: 'OFF' }
            ]
        }
    }
};

// Referencia a menus usados en este archivo que están definidos
// en otras categorías:
// - DIGITAL_PIN_MENU: definido en 01-pines.js
// - BAUD_MENU: definido en 02-serie.js

module.exports = category;
