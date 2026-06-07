const fs = require('fs');
const path = require('path');

function searchDir(dir, pattern) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            if (file !== 'node_modules' && file !== '.git') {
                searchDir(fullPath, pattern);
            }
        } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
            const content = fs.readFileSync(fullPath, 'utf8');
            if (content.includes(pattern)) {
                console.log(`Encontrado en: ${fullPath}`);
                // Mostrar líneas que contienen la coincidencia
                const lines = content.split('\n');
                lines.forEach((line, idx) => {
                    if (line.includes(pattern)) {
                        console.log(`  Línea ${idx + 1}: ${line.trim()}`);
                    }
                });
            }
        }
    }
}

const targetDir = path.join(__dirname, '..', 'node_modules', 'openblock-vm', 'src');
console.log(`Buscando "${process.argv[2]}" en ${targetDir}...`);
searchDir(targetDir, process.argv[2]);
