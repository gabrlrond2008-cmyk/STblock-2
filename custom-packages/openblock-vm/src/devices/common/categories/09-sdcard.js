module.exports = function(self, {formatMessage, BlockType, ArgumentType, ProgramModeType}) {
    return {
        id: 'sdcard',
        name: formatMessage({
            id: 'arduinoUno.category.sdcard',
            default: 'SD Card',
            description: 'The name of the arduino SD card category'
        }),
        color1: '#FF8C1A',
        color2: '#E67E17',
        color3: '#CC7015',
        blocks: [
            {
                opcode: 'sdBegin',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.begin',
                    default: 'iniciar SD en pin CS [PIN]',
                    description: 'initialize SD card'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {PIN: {type: ArgumentType.STRING, menu: 'sdCsPins', defaultValue: '10'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdExists',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.exists',
                    default: 'SD archivo [FILENAME] existe',
                    description: 'check if file exists'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {FILENAME: {type: ArgumentType.STRING, defaultValue: 'data.txt'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'sdOpen',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.open',
                    default: 'SD abrir archivo [FILENAME] modo [MODE]',
                    description: 'open file on SD card'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {
                    FILENAME: {type: ArgumentType.STRING, defaultValue: 'data.txt'},
                    MODE: {type: ArgumentType.STRING, menu: 'fileMode', defaultValue: 'FILE_WRITE'}
                },
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdClose',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.close',
                    default: 'SD cerrar archivo',
                    description: 'close file on SD card'
                }),
                blockType: BlockType.COMMAND,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'sdWrite',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.write',
                    default: 'SD escribir [DATA]',
                    description: 'write to file'
                }),
                blockType: BlockType.COMMAND,
                arguments: {DATA: {type: ArgumentType.STRING, defaultValue: 'datos'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdWriteLine',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.writeLine',
                    default: 'SD escribir l\u00EDnea [DATA]',
                    description: 'write line to file'
                }),
                blockType: BlockType.COMMAND,
                arguments: {DATA: {type: ArgumentType.STRING, defaultValue: 'datos'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdReadLine',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.readLine',
                    default: 'SD leer l\u00EDnea',
                    description: 'read line from file'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdReadAll',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.readAll',
                    default: 'SD leer todo el archivo',
                    description: 'read all file content'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdAvailable',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.available',
                    default: 'SD hay datos disponibles',
                    description: 'check if data available to read'
                }),
                blockType: BlockType.BOOLEAN,
                programMode: [ProgramModeType.UPLOAD]
            },
            '---',
            {
                opcode: 'sdRemove',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.remove',
                    default: 'SD eliminar archivo [FILENAME]',
                    description: 'delete file from SD'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {FILENAME: {type: ArgumentType.STRING, defaultValue: 'old.txt'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdMkdir',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.mkdir',
                    default: 'SD crear directorio [DIRNAME]',
                    description: 'create directory on SD'
                }),
                blockType: BlockType.BOOLEAN,
                arguments: {DIRNAME: {type: ArgumentType.STRING, defaultValue: 'logs'}},
                programMode: [ProgramModeType.UPLOAD]
            },
            {
                opcode: 'sdFileSize',
                text: formatMessage({
                    id: 'arduinoUno.sdcard.fileSize',
                    default: 'SD tama\u00F1o del archivo abierto',
                    description: 'get file size'
                }),
                blockType: BlockType.REPORTER,
                disableMonitor: true,
                programMode: [ProgramModeType.UPLOAD]
            }
        ],
        menus: {
            fileMode: {items: self.FILE_MODE_MENU},
            sdCsPins: {items: self.SD_CS_PINS_MENU}
        }
    };
};
