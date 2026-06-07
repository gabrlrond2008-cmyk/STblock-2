/**
 * LEGO MINDSTORMS EV3
 *
 * Dispositivo personalizado para programar EV3 con ev3dev + Python.
 * Genera código Python que corre en el ladrillo EV3.
 * Los bloques de comunicación permiten hablar con Arduino por serial (USB).
 */

const formatMessage = require('format-message');

const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

const CommonPeripheral = require('../common/common-peripheral');

const safeNodeRequire = moduleName => {
    try {
        // Avoid static bundling of Node-only modules in the web build.
        return eval('require')(moduleName); // eslint-disable-line no-eval
    } catch (e) {
        return null;
    }
};

/**
 * PID/VID del EV3.
 */
const PNPID_LIST = [
    'USB\\VID_0694&PID_0005'   // LEGO Group, EV3
];

const SERIAL_CONFIG = {
    baudRate: 115200,
    dataBits: 8,
    stopBits: 1
};

const DIVECE_OPT = {
    type: 'ev3'
};

// Puertos de motor EV3
const MotorPort = {
    A: 'outA',
    B: 'outB',
    C: 'outC',
    D: 'outD'
};

// Puertos de sensor EV3
const SensorPort = {
    '1': 'in1',
    '2': 'in2',
    '3': 'in3',
    '4': 'in4'
};

/**
 * Peripheral class for EV3.
 * No necesita conexión serial - el upload guarda el .py para SCP manual.
 */
class EV3Peripheral extends CommonPeripheral {
    constructor(runtime, deviceId, originalDeviceId) {
        super(runtime, deviceId, originalDeviceId, PNPID_LIST, SERIAL_CONFIG, DIVECE_OPT);
        this._activeConn = null;
        this._activeStream = null;
        this._connectedIp = null;
    }

    /**
     * Devuelve si el EV3 está actualmente conectado.
     */
    isConnected () {
        return !!this._connectedIp;
    }

    /**
     * Conecta al EV3 usando la IP seleccionada.
     */
    connect (peripheralId) {
        this._connectedIp = peripheralId;
        setTimeout(() => {
            this._runtime.emit(this._runtime.constructor.PERIPHERAL_CONNECTED, this._deviceId);
            this._runtime.emit(this._runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: `¡Conectado exitosamente al EV3 en la IP/Host: ${peripheralId}!\n`
            });
        }, 150);
    }

    /**
     * Desconecta el dispositivo y detiene el programa si se está ejecutando.
     */
    disconnect () {
        this.abortUpload();
        this._connectedIp = null;
        this._runtime.emit(this._runtime.constructor.PERIPHERAL_DISCONNECTED, this._deviceId);
    }

    /**
     * Escanea la red en busca de dispositivos EV3 que tengan el puerto SSH (22) abierto.
     *
     * CONSEJO: Si el escaneo no encuentra tu EV3, crea un archivo "ev3_ip.txt"
     * en C:\Users\tu_usuario\ con la IP del EV3 (ej: "192.168.0.50") y la app
     * lo usará automáticamente.
     */
    scan () {
        const runtime = this._runtime;
        const net = safeNodeRequire('net');
        const fs = safeNodeRequire('fs');
        const path = safeNodeRequire('path');
        const os = safeNodeRequire('os');

        if (!net || !fs || !path || !os) {
            runtime.emit(runtime.constructor.PERIPHERAL_LIST_UPDATE, [{
                name: '[EV3] Escaneo no disponible en la versión web',
                peripheralId: null
            }]);
            return;
        }

        // Limpiar la lista de dispositivos en el modal
        runtime.emit(runtime.constructor.PERIPHERAL_LIST_UPDATE, []);

        const ips = [];
        let customIp = null;
        const localPath = path.join(process.cwd(), 'ev3_ip.txt');
        const homePath = path.join(os.homedir(), 'ev3_ip.txt');

        try {
            if (fs.existsSync(localPath)) {
                customIp = fs.readFileSync(localPath, 'utf8').trim();
            } else if (fs.existsSync(homePath)) {
                customIp = fs.readFileSync(homePath, 'utf8').trim();
            }
        } catch (e) {
            // Ignorar errores de lectura
        }

        // 1. IP personalizada del usuario (desde ev3_ip.txt)
        if (customIp && customIp.match(/^[a-zA-Z0-9\.\-_]+$/)) {
            ips.push(customIp);
        }

        // 2. IPs deducidas de las interfaces de red locales
        //    Para cada interfaz IPv4 no interna, prueba varias IPs en su subred
        try {
            const interfaces = os.networkInterfaces();
            for (const devName in interfaces) {
                const iface = interfaces[devName];
                for (const alias of iface) {
                    if (alias.family === 'IPv4' && !alias.internal) {
                        const parts = alias.address.split('.');
                        if (parts.length === 4) {
                            // Prueba .1 (gateway), .2 (host), y .3 (EV3 estándar)
                            const subnet = `${parts[0]}.${parts[1]}.${parts[2]}`;
                            for (const suffix of [1, 2, 3]) {
                                const guessedIp = `${subnet}.${suffix}`;
                                if (guessedIp !== alias.address && !ips.includes(guessedIp)) {
                                    ips.push(guessedIp);
                                }
                            }
                        }
                    }
                }
            }
        } catch (e) {}

        // 3. IPs por defecto conocidas para EV3 en varios modos de conexión
        const defaultIps = [
            '192.168.15.3',   // EV3 Bluetooth
            '192.168.137.1',  // EV3 USB (gateway alternativo)
            '192.168.137.2',  // EV3 USB (host alternativo)
            '192.168.137.3',  // EV3 USB (estándar)
            '10.42.0.1',      // EV3 USB Linux/Mac (gateway)
            '10.42.0.2',      // EV3 USB Linux/Mac (host)
            '10.42.0.3',      // EV3 USB Linux/Mac (estándar)
            '192.168.0.3',    // Subred común
            '192.168.1.3',
            '192.168.2.3',
            'ev3dev.local'    // Nombre mDNS (si hay Bonjour instalado en Windows)
        ];
        for (const defIp of defaultIps) {
            if (!ips.includes(defIp)) {
                ips.push(defIp);
            }
        }

        // Función para validar puerto SSH abierto de forma rápida
        const checkSshPort = (ip, timeoutMs = 1500) => {
            return new Promise((resolve) => {
                const socket = new net.Socket();
                socket.setTimeout(timeoutMs);
                socket.on('connect', () => {
                    socket.destroy();
                    resolve(true);
                });
                socket.on('timeout', () => {
                    socket.destroy();
                    resolve(false);
                });
                socket.on('error', () => {
                    socket.destroy();
                    resolve(false);
                });
                socket.connect(22, ip);
            });
        };

        const foundPeripherals = [];
        const scanPromises = ips.map(async (ip) => {
            const isOpen = await checkSshPort(ip);
            if (isOpen) {
                const name = ip === '192.168.15.3' ? `EV3 Bluetooth (${ip})` :
                             ip === '192.168.137.3' || ip === '192.168.137.1' || ip === '192.168.137.2' ? `EV3 USB Windows (${ip})` :
                             ip === '10.42.0.3' || ip === '10.42.0.1' || ip === '10.42.0.2' ? `EV3 USB Linux/Mac (${ip})` :
                             `LEGO EV3 en ${ip}`;
                foundPeripherals.push({
                    name: name,
                    peripheralId: ip
                });
                // Emitir lista actualizada
                runtime.emit(runtime.constructor.PERIPHERAL_LIST_UPDATE, [...foundPeripherals]);
            }
        });

        Promise.all(scanPromises).then(() => {
            // Agregar siempre una opción de conexión manual al final
            if (customIp) {
                foundPeripherals.push({
                    name: `[Manual] ev3_ip.txt (${customIp})`,
                    peripheralId: customIp
                });
            } else {
                foundPeripherals.push({
                    name: `[Manual] Introducir IP manual (crea ev3_ip.txt en tu escritorio)`,
                    peripheralId: null
                });
                foundPeripherals.push({
                    name: `[Manual] ev3dev.local (si mDNS funciona en tu red)`,
                    peripheralId: 'ev3dev.local'
                });
            }
            runtime.emit(runtime.constructor.PERIPHERAL_LIST_UPDATE, [...foundPeripherals]);
        });
    }

    /**
     * Sube el archivo de código Python al EV3 que está actualmente conectado.
     */
    upload (code) {
        const runtime = this._runtime;
        const ip = this._connectedIp;

        if (!ip) {
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: 'Error: No hay ningún EV3 conectado. Conéctate primero desde el botón de la esquina superior derecha.\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_SUCCESS);
            return;
        }

        runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
            message: `Subiendo código Python al EV3 en ${ip}...\n`
        });
        runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
            message: `Tamaño: ${code.length} bytes.\n`
        });

        const username = 'robot';
        const password = 'maker';
        const targetPath = '/home/robot/main.py';

        const ssh2 = safeNodeRequire('ssh2');
        if (!ssh2 || !ssh2.Client) {
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: 'Error: La carga automática de EV3 no está disponible en la versión web.\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_SUCCESS);
            return;
        }
        const {Client} = ssh2;

        const uploadAndRun = () => {
            return new Promise((resolve, reject) => {
                const conn = new Client();
                conn.on('ready', () => {
                    runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                        message: `¡Canal SSH establecido con éxito!\n`
                    });
                    runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                        message: `Subiendo archivo a ${targetPath}...\n`
                    });

                    // Transferencia por SFTP
                    conn.sftp((err, sftp) => {
                        if (err) return reject(err);
                        const stream = sftp.createWriteStream(targetPath);
                        stream.on('close', async () => {
                            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                                message: `Archivo transferido con éxito. Iniciando ejecución...\n`
                            });

                            // Detener instancias anteriores
                            await new Promise((res) => {
                                conn.exec('pkill -f /home/robot/main.py', () => res());
                            });

                            // Ejecutar el script
                            conn.exec(`python3 ${targetPath}`, (err, runStream) => {
                                if (err) {
                                    conn.end();
                                    return reject(err);
                                }

                                this._activeConn = conn;
                                this._activeStream = runStream;

                                runStream.on('close', (exitCode) => {
                                    runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                                        message: `\nPrograma de EV3 finalizado con código ${exitCode}.\n`
                                    });
                                    conn.end();
                                    this._activeConn = null;
                                    this._activeStream = null;
                                    runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_SUCCESS);
                                    resolve();
                                });

                                runStream.on('data', (data) => {
                                    runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                                        message: data.toString()
                                    });
                                });

                                runStream.stderr.on('data', (data) => {
                                    runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                                        message: `[ERROR] ${data.toString()}`
                                    });
                                });
                            });
                        });
                        stream.on('error', (err) => reject(err));
                        stream.write(code);
                        stream.end();
                    });
                });
                conn.on('error', (err) => reject(err));
                runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                    message: `Estableciendo canal SSH seguro con el EV3 (handshake)... (espera máx 15s)\n`
                });
                conn.connect({
                    host: ip,
                    port: 22,
                    username: username,
                    password: password,
                    readyTimeout: 15000
                });
            });
        };

        uploadAndRun().catch(err => {
            const errMsg = err.message || err;
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: `\n[FALLO DE CARGA AUTOMÁTICA] ${errMsg}\n`
            });

            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '\n============================================\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: 'CAUSAS POSIBLES:\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '  1. El EV3 no está encendido o ev3dev no booteó correctamente\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '     -> Revisa la pantalla del EV3. Si ves el logo LEGO, espera.\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: `  2. El EV3 tiene una IP diferente a ${ip}\n`
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '     -> Crea un archivo "ev3_ip.txt" en tu escritorio con la IP correcta\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '     -> La IP aparece en la pantalla del EV3 tras bootear\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '  3. El firewall de Windows bloquea la conexión SSH\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '     -> Desactiva temporalmente el firewall o prueba con otro método\n'
            });

            // Sugerencia de subida manual
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '\n--- Para subir MANUALMENTE (desde PowerShell) ---\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: `1. scp programa.py robot@${ip}:${targetPath}\n`
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: `2. ssh robot@${ip} "python3 ${targetPath}"\n`
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '\nPara PROBAR la conexión manualmente:\n'
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: `   ping ${ip}\n`
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: `   ssh robot@${ip}\n`
            });
            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '============================================\n'
            });

            runtime.emit(runtime.constructor.PERIPHERAL_UPLOAD_SUCCESS);
        });
    }

    /**
     * Aborta la ejecución actual deteniendo el script en el EV3.
     */
    abortUpload () {
        if (this._activeConn) {
            this._runtime.emit(this._runtime.constructor.PERIPHERAL_UPLOAD_STDOUT, {
                message: '\nDeteniendo la ejecución en el EV3...\n'
            });
            this._activeConn.exec('pkill -f /home/robot/main.py', () => {
                this._activeConn.end();
                this._activeConn = null;
                this._activeStream = null;
            });
        }
    }
}

/**
 * OpenBlock blocks for LEGO MINDSTORMS EV3.
 */
class OpenBlockEV3Device {
    get DEVICE_ID() {
        return 'ev3';
    }

    get MOTOR_PORT_MENU() {
        return [
            { text: 'A', value: MotorPort.A },
            { text: 'B', value: MotorPort.B },
            { text: 'C', value: MotorPort.C },
            { text: 'D', value: MotorPort.D }
        ];
    }

    get SENSOR_PORT_MENU() {
        return [
            { text: '1', value: SensorPort['1'] },
            { text: '2', value: SensorPort['2'] },
            { text: '3', value: SensorPort['3'] },
            { text: '4', value: SensorPort['4'] }
        ];
    }

    constructor(runtime, originalDeviceId) {
        this.runtime = runtime;
        this._peripheral = new EV3Peripheral(this.runtime, this.DEVICE_ID, originalDeviceId);
    }

    getInfo() {
        return [
            // =============================================
            // CATEGORÍA: EVENTOS
            // =============================================
            {
                id: 'evento',
                name: 'Evento',
                color1: '#FFD500',
                color2: '#CCA600',
                color3: '#CCA600',

                blocks: [
                    {
                        opcode: 'whenEV3Start',
                        blockType: BlockType.HAT,
                        text: formatMessage({
                            id: 'ev3.event.whenEV3Start',
                            default: 'cuando EV3 inicie',
                            description: 'trigger when EV3 starts'
                        }),
                        arguments: {},
                        programMode: ['upload'],
                        isEdgeActivated: false,
                        shouldBeTransparent: true
                    }
                ],
                menus: {}
            },

            // =============================================
            // CATEGORÍA: MOTORES
            // =============================================
            {
                id: 'motores',
                name: 'Motores',
                color1: '#FF6600',
                color2: '#CC5200',
                color3: '#CC5200',

                blocks: [
                    {
                        opcode: 'setMotorSpeed',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.motor.setSpeed',
                            default: 'motor [PORT] velocidad [SPEED] %',
                            description: 'set motor speed in percentage'
                        }),
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'motorPort',
                                defaultValue: MotorPort.A
                            },
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '50'
                            }
                        }
                    },
                    {
                        opcode: 'setMotorSpeedForDegrees',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.motor.setSpeedForDegrees',
                            default: 'motor [PORT] velocidad [SPEED] % durante [DEGREES] grados',
                            description: 'set motor speed for a specified number of degrees'
                        }),
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'motorPort',
                                defaultValue: MotorPort.A
                            },
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '50'
                            },
                            DEGREES: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '360'
                            }
                        }
                    },
                    {
                        opcode: 'setMotorSpeedForRotations',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.motor.setSpeedForRotations',
                            default: 'motor [PORT] velocidad [SPEED] % durante [ROTATIONS] rotaciones',
                            description: 'set motor speed for a specified number of rotations'
                        }),
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'motorPort',
                                defaultValue: MotorPort.A
                            },
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '50'
                            },
                            ROTATIONS: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '1'
                            }
                        }
                    },
                    '---',
                    {
                        opcode: 'stopMotor',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.motor.stop',
                            default: 'detener motor [PORT]',
                            description: 'stop a specific motor'
                        }),
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'motorPort',
                                defaultValue: MotorPort.A
                            }
                        }
                    },
                    {
                        opcode: 'stopAllMotors',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.motor.stopAll',
                            default: 'detener todos los motores',
                            description: 'stop all motors'
                        })
                    },
                    '---',
                    {
                        opcode: 'motorPosition',
                        blockType: BlockType.REPORTER,
                        text: formatMessage({
                            id: 'ev3.motor.position',
                            default: 'posición del motor [PORT]',
                            description: 'get motor position in degrees'
                        }),
                        disableMonitor: true,
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'motorPort',
                                defaultValue: MotorPort.A
                            }
                        }
                    }
                ],
                menus: {
                    motorPort: {
                        items: this.MOTOR_PORT_MENU
                    }
                }
            },

            // =============================================
            // CATEGORÍA: MOVIMIENTO (differential drive)
            // =============================================
            {
                id: 'movimiento',
                name: 'Movimiento',
                color1: '#4C97FF',
                color2: '#3373CC',
                color3: '#3373CC',

                blocks: [
                    {
                        opcode: 'moveForward',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.move.forward',
                            default: 'avanzar velocidad [SPEED] %',
                            description: 'move forward at speed'
                        }),
                        arguments: {
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '50'
                            }
                        }
                    },
                    {
                        opcode: 'moveBackward',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.move.backward',
                            default: 'retroceder velocidad [SPEED] %',
                            description: 'move backward at speed'
                        }),
                        arguments: {
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '50'
                            }
                        }
                    },
                    '---',
                    {
                        opcode: 'moveForwardDistance',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.move.forwardDistance',
                            default: 'avanzar [DISTANCE] cm velocidad [SPEED] %',
                            description: 'move forward a distance in cm'
                        }),
                        arguments: {
                            DISTANCE: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '10'
                            },
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '50'
                            }
                        }
                    },
                    {
                        opcode: 'moveForwardRotations',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.move.forwardRotations',
                            default: 'avanzar [ROTATIONS] rotaciones velocidad [SPEED] %',
                            description: 'move forward a number of wheel rotations'
                        }),
                        arguments: {
                            ROTATIONS: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '1'
                            },
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '50'
                            }
                        }
                    },
                    '---',
                    {
                        opcode: 'turnLeft',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.move.turnLeft',
                            default: 'girar izquierda [DEGREES] grados velocidad [SPEED] %',
                            description: 'turn left by specified degrees'
                        }),
                        arguments: {
                            DEGREES: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '90'
                            },
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '30'
                            }
                        }
                    },
                    {
                        opcode: 'turnRight',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.move.turnRight',
                            default: 'girar derecha [DEGREES] grados velocidad [SPEED] %',
                            description: 'turn right by specified degrees'
                        }),
                        arguments: {
                            DEGREES: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '90'
                            },
                            SPEED: {
                                type: ArgumentType.NUMBER,
                                defaultValue: '30'
                            }
                        }
                    }
                ],
                menus: {}
            },

            // =============================================
            // CATEGORÍA: SENSORES
            // =============================================
            {
                id: 'sensores',
                name: 'Sensores',
                color1: '#CF63CF',
                color2: '#C94FC9',
                color3: '#C94FC9',

                blocks: [
                    {
                        opcode: 'readUltrasonic',
                        blockType: BlockType.REPORTER,
                        text: formatMessage({
                            id: 'ev3.sensor.ultrasonic',
                            default: 'sensor ultrasónico puerto [PORT] (cm)',
                            description: 'read ultrasonic sensor in cm'
                        }),
                        disableMonitor: true,
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'sensorPort',
                                defaultValue: SensorPort['1']
                            }
                        }
                    },
                    {
                        opcode: 'touchPressed',
                        blockType: BlockType.BOOLEAN,
                        text: formatMessage({
                            id: 'ev3.sensor.touch',
                            default: 'sensor táctil puerto [PORT] presionado?',
                            description: 'is touch sensor pressed'
                        }),
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'sensorPort',
                                defaultValue: SensorPort['1']
                            }
                        }
                    },
                    {
                        opcode: 'readColor',
                        blockType: BlockType.REPORTER,
                        text: formatMessage({
                            id: 'ev3.sensor.color',
                            default: 'sensor color puerto [PORT]',
                            description: 'read color sensor reflected light'
                        }),
                        disableMonitor: true,
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'sensorPort',
                                defaultValue: SensorPort['1']
                            }
                        }
                    },
                    {
                        opcode: 'readGyroAngle',
                        blockType: BlockType.REPORTER,
                        text: formatMessage({
                            id: 'ev3.sensor.gyroAngle',
                            default: 'giroscopio puerto [PORT] ángulo',
                            description: 'read gyro sensor angle'
                        }),
                        disableMonitor: true,
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'sensorPort',
                                defaultValue: SensorPort['1']
                            }
                        }
                    },
                    {
                        opcode: 'readGyroRate',
                        blockType: BlockType.REPORTER,
                        text: formatMessage({
                            id: 'ev3.sensor.gyroRate',
                            default: 'giroscopio puerto [PORT] velocidad',
                            description: 'read gyro sensor rate'
                        }),
                        disableMonitor: true,
                        arguments: {
                            PORT: {
                                type: ArgumentType.STRING,
                                menu: 'sensorPort',
                                defaultValue: SensorPort['1']
                            }
                        }
                    }
                ],
                menus: {
                    sensorPort: {
                        items: this.SENSOR_PORT_MENU
                    }
                }
            },

            // =============================================
            // CATEGORÍA: COMUNICACIÓN CON ARDUINO
            // =============================================
            {
                id: 'comunicacion',
                name: 'Arduino',
                color1: '#00979D',
                color2: '#007A7F',
                color3: '#007A7F',

                blocks: [
                    {
                        opcode: 'arduinoSend',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.arduino.send',
                            default: 'enviar a Arduino [MESSAGE]',
                            description: 'send a text message to Arduino over serial'
                        }),
                        arguments: {
                            MESSAGE: {
                                type: ArgumentType.STRING,
                                defaultValue: 'M150'
                            }
                        }
                    },
                    {
                        opcode: 'arduinoRead',
                        blockType: BlockType.REPORTER,
                        text: formatMessage({
                            id: 'ev3.arduino.read',
                            default: 'recibir de Arduino',
                            description: 'read a text line from Arduino over serial'
                        }),
                        disableMonitor: true
                    },
                    {
                        opcode: 'arduinoSendAndWait',
                        blockType: BlockType.COMMAND,
                        text: formatMessage({
                            id: 'ev3.arduino.sendAndWait',
                            default: 'enviar [MESSAGE] y esperar respuesta',
                            description: 'send a message to Arduino and wait for response'
                        }),
                        arguments: {
                            MESSAGE: {
                                type: ArgumentType.STRING,
                                defaultValue: 'M150'
                            }
                        }
                    }
                ],
                menus: {}
            }
        ];
    }
}

module.exports = OpenBlockEV3Device;
