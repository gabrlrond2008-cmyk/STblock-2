const Pins = {
    D0: '0', D1: '1', D2: '2', D3: '3', D4: '4', D5: '5',
    D6: '6', D7: '7', D8: '8', D9: '9', D10: '10', D11: '11',
    D12: '12', D13: '13',
    A0: 'A0', A1: 'A1', A2: 'A2', A3: 'A3', A4: 'A4', A5: 'A5'
};

const Level = { High: 'HIGH', Low: 'LOW' };

const Buadrate = {
    B4800: '4800', B9600: '9600', B19200: '19200',
    B38400: '38400', B57600: '57600', B76800: '76800', B115200: '115200'
};

const Eol = { Warp: 'warp', NoWarp: 'noWarp' };

const Mode = { Input: 'INPUT', Output: 'OUTPUT', InputPullup: 'INPUT_PULLUP' };

const InterrupMode = { Rising: 'RISING', Falling: 'FALLING', Change: 'CHANGE', Low: 'LOW' };

const DataType = { Integer: 'INTEGER', Decimal: 'DECIMAL', String: 'STRING' };

const BitwiseOp = {
    And: '&', Or: '|', Xor: '^', Not: '~', ShiftL: '<<', ShiftR: '>>'
};

const WatchdogTime = {
    MS15: 'WDTO_15MS', MS30: 'WDTO_30MS', MS60: 'WDTO_60MS',
    MS120: 'WDTO_120MS', MS250: 'WDTO_250MS', MS500: 'WDTO_500MS',
    S1: 'WDTO_1S', S2: 'WDTO_2S', S4: 'WDTO_4S', S8: 'WDTO_8S'
};

const AnalogReference = {
    Default: 'DEFAULT', Internal: 'INTERNAL', Internal1V1: 'INTERNAL1V1',
    Internal2V56: 'INTERNAL2V56', External: 'EXTERNAL'
};

module.exports = { Pins, Level, Buadrate, Eol, Mode, InterrupMode, DataType, BitwiseOp, WatchdogTime, AnalogReference };
