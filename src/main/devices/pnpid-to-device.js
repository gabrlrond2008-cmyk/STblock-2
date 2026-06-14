const pnpidToDeviceIds = {
    // ── Arduino Uno ──────────────────────────────────────────
    'USB\\VID_2341&PID_0043': ['arduinoUno'],
    'USB\\VID_2341&PID_0001': ['arduinoUno'],
    'USB\\VID_2A03&PID_0043': ['arduinoUno'],
    'USB\\VID_2341&PID_0243': ['arduinoUno'],

    // ── Arduino Leonardo (official) ──────────────────────────
    'USB\\VID_2341&PID_0036': ['arduinoLeonardo', 'makeyMakey'],
    'USB\\VID_2341&PID_8036': ['arduinoLeonardo', 'makeyMakey'],
    'USB\\VID_2A03&PID_0036': ['arduinoLeonardo', 'makeyMakey'],
    'USB\\VID_2A03&PID_8036': ['arduinoLeonardo', 'makeyMakey'],

    // ── Makey Makey (unique VID/PID) ─────────────────────────
    'USB\\VID_1B4F&PID_2B74': ['makeyMakey'],
    'USB\\VID_1B4F&PID_2B75': ['makeyMakey'],

    // ── Arduino Mega 2560 ────────────────────────────────────
    'USB\\VID_2341&PID_0010': ['arduinoMega2560', 'stbBoardV2'],
    'USB\\VID_2341&PID_0042': ['arduinoMega2560', 'stbBoardV2'],
    'USB\\VID_2A03&PID_0010': ['arduinoMega2560', 'stbBoardV2'],
    'USB\\VID_2A03&PID_0042': ['arduinoMega2560', 'stbBoardV2'],
    'USB\\VID_2341&PID_0210': ['arduinoMega2560', 'stbBoardV2'],
    'USB\\VID_2341&PID_0242': ['arduinoMega2560', 'stbBoardV2'],

    // ── Arduino Uno R4 Minima ────────────────────────────────
    'USB\\VID_2341&PID_0069': ['arduinoUnoR4Minima'],
    'USB\\VID_2341&PID_0369': ['arduinoUnoR4Minima'],

    // ── Arduino Uno R4 WiFi ──────────────────────────────────
    'USB\\VID_2341&PID_1002': ['arduinoUnoR4Wifi'],
    'USB\\VID_2341&PID_006D': ['arduinoUnoR4Wifi'],

    // ── CH340 / CH341 (generic USB-Serial) ───────────────────
    'USB\\VID_1A86&PID_7523': [
        'arduinoUno', 'arduinoNano', 'arduinoMega2560',
        'arduinoEsp32', 'arduinoEsp32S3', 'arduinoEsp8266',
        'arduinoEsp8266NodeMCU', 'arduinoK210',
        'stbBoardV2', 'stBoardExtension'
    ],

    // ── CH343 ────────────────────────────────────────────────
    'USB\\VID_1A86&PID_55D3': ['arduinoEsp32S3'],

    // ── CH9102 ───────────────────────────────────────────────
    'USB\\VID_1A86&PID_55D4': ['arduinoEsp32', 'arduinoEsp32S3'],

    // ── CP2102 ───────────────────────────────────────────────
    'USB\\VID_10C4&PID_EA60': ['arduinoEsp32', 'arduinoEsp32S3', 'arduinoEsp8266', 'arduinoEsp8266NodeMCU'],

    // ── FTDI ─────────────────────────────────────────────────
    'USB\\VID_0403&PID_6001': ['arduinoEsp8266'],
    'USB\\VID_0403&PID_6010': ['arduinoK210Maixduino'],

    // ── PL2303 ───────────────────────────────────────────────
    'USB\\VID_067B&PID_2303': [],

    // ── Raspberry Pi Pico ────────────────────────────────────
    'USB\\VID_2E8A&PID_000A': ['arduinoRaspberryPiPico'],
    'USB\\VID_2E8A&PID_010A': ['arduinoRaspberryPiPico'],
    'USB\\VID_2E8A&PID_400A': ['arduinoRaspberryPiPico'],
    'USB\\VID_2E8A&PID_410A': ['arduinoRaspberryPiPico'],
    'USB\\VID_2E8A&PID_800A': ['arduinoRaspberryPiPico'],
    'USB\\VID_2E8A&PID_810A': ['arduinoRaspberryPiPico'],
    'USB\\VID_2E8A&PID_C00A': ['arduinoRaspberryPiPico'],
    'USB\\VID_2E8A&PID_C10A': ['arduinoRaspberryPiPico'],

    // ── Raspberry Pi Pico W ──────────────────────────────────
    'USB\\VID_2E8A&PID_F00A': ['arduinoRaspberryPiPicoW'],
    'USB\\VID_2E8A&PID_F10A': ['arduinoRaspberryPiPicoW'],

    // ── Raspberry Pi Pico 2 ──────────────────────────────────
    'USB\\VID_2E8A&PID_000F': ['arduinoRaspberryPiPico2'],
    'USB\\VID_2E8A&PID_010F': ['arduinoRaspberryPiPico2'],
    'USB\\VID_2E8A&PID_400F': ['arduinoRaspberryPiPico2'],
    'USB\\VID_2E8A&PID_410F': ['arduinoRaspberryPiPico2'],
    'USB\\VID_2E8A&PID_800F': ['arduinoRaspberryPiPico2'],
    'USB\\VID_2E8A&PID_810F': ['arduinoRaspberryPiPico2'],
    'USB\\VID_2E8A&PID_C00F': ['arduinoRaspberryPiPico2'],
    'USB\\VID_2E8A&PID_C10F': ['arduinoRaspberryPiPico2'],

    // ── Raspberry Pi Pico 2 W ────────────────────────────────
    'USB\\VID_2E8A&PID_F00F': ['arduinoRaspberryPiPico2W'],
    'USB\\VID_2E8A&PID_F10F': ['arduinoRaspberryPiPico2W'],

    // ── Raspberry Pi Pico MicroPython ────────────────────────
    'USB\\VID_2E8A&PID_0005': [],

    // ── Micro:bit ────────────────────────────────────────────
    'USB\\VID_0D28&PID_0204': ['microbit'],

    // ── EV3 ──────────────────────────────────────────────────
    'USB\\VID_0694&PID_0005': ['ev3'],
};

const defaultFallback = {
    'USB\\VID_1A86&PID_7523': 'arduinoUno',
    'USB\\VID_1A86&PID_55D4': 'arduinoEsp32',
    'USB\\VID_10C4&PID_EA60': 'arduinoEsp32',
};

const nameMap = {
    arduinoUno:               'Arduino Uno',
    arduinoNano:              'Arduino Nano',
    arduinoLeonardo:          'Arduino Leonardo',
    arduinoMega2560:          'Arduino Mega 2560',
    arduinoUnoR4Minima:       'Arduino Uno R4 Minima',
    arduinoUnoR4Wifi:         'Arduino Uno R4 WiFi',
    arduinoEsp32:             'ESP32',
    arduinoEsp32S3:           'ESP32 S3',
    arduinoEsp8266:           'ESP8266',
    arduinoEsp8266NodeMCU:    'ESP8266 NodeMCU',
    arduinoK210:              'K210',
    arduinoK210Maixduino:     'K210 Maixduino',
    arduinoRaspberryPiPico:   'Raspberry Pi Pico',
    arduinoRaspberryPiPicoW:  'Raspberry Pi Pico W',
    arduinoRaspberryPiPico2:  'Raspberry Pi Pico 2',
    arduinoRaspberryPiPico2W: 'Raspberry Pi Pico 2 W',
    microbit:                 'Micro:bit',
    makeyMakey:               'Makey Makey',
    stbBoardV2:               'STBoard V2',
    stBoardExtension:         'STBoard Extension',
    ev3:                      'EV3',
};

/**
 * Resolve a PNPID string (e.g. "USB\VID_2341&PID_0043") to a device ID.
 * Returns { deviceId, name, candidates } where:
 *   - deviceId is set if the PNPID maps to exactly one known device
 *   - If ambiguous (e.g. CH340), deviceId is the fallback + candidates array
 *   - If unknown, deviceId is null
 */
function resolveDeviceId (pnpid) {
    const normalized = pnpid.toUpperCase().replace(/\//g, '\\');
    const candidates = pnpidToDeviceIds[normalized];

    if (!candidates || candidates.length === 0) {
        return { deviceId: null, name: null, candidates: [] };
    }

    if (candidates.length === 1) {
        const deviceId = candidates[0];
        return { deviceId, name: nameMap[deviceId] || deviceId, candidates: [deviceId] };
    }

    const fallback = defaultFallback[normalized] || candidates[0];
    return { deviceId: fallback, name: nameMap[fallback] || fallback, candidates };
}

module.exports = { pnpidToDeviceIds, nameMap, resolveDeviceId };
