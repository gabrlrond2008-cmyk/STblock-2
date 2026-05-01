const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const blocksDir = path.join(rootDir, 'node_modules', 'openblock-blocks');
const generatorDir = path.join(blocksDir, 'generators');
const arduinoModulesDir = path.join(generatorDir, 'arduino');
const outputFile = path.join(blocksDir, 'arduino_compressed.js');

const moduleOrder = [
    'event.js',
    'control.js',
    'data.js',
    'math.js',
    'operator.js',
    'text.js',
    'colour.js',
    'procedures.js',
    'matrix.js',
    'esp8266.js',
    'esp32.js',
    'raspberryPiPico.js',
    'k210.js',
    'arduino.js'
];

const stripClosureImports = content =>
    content
        .replace(/^\s*goog\.provide\(.*?\);\s*$/gm, '')
        .replace(/^\s*goog\.require\(.*?\);\s*$/gm, '')
        .replace(/\r\n/g, '\n')
        .trim();

const files = [
    path.join(generatorDir, 'arduino.js'),
    ...moduleOrder.map(fileName => path.join(arduinoModulesDir, fileName))
];

for (const file of files) {
    if (!fs.existsSync(file)) {
        throw new Error(`No existe el archivo requerido para construir arduino_compressed.js: ${path.relative(rootDir, file)}`);
    }
}

const merged = files
    .map(file => stripClosureImports(fs.readFileSync(file, 'utf8')))
    .join('\n\n');

const output = `let Blockly = require('openblock-blocks');\n${merged}\n`;
fs.writeFileSync(outputFile, output, 'utf8');

console.log(`built ${path.relative(rootDir, outputFile)}`);
