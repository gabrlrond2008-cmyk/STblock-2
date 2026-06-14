import { spawn } from 'child_process';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { app } from 'electron';

class VelxioBackendLink {
    constructor() {
        this.process = null;
        this.rootPath = this.resolveRootPath();
        this.velxioPath = path.join(this.rootPath, 'velxio-backend');
        this.arduinoCliPath = path.join(
            this.rootPath,
            'tools',
            'Arduino',
            process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli'
        );
        this.arduinoCliConfigPath = path.join(this.rootPath, 'tools', 'Arduino', 'arduino-cli.yaml');
    }

    resolveRootPath() {
        const appPath = app.getAppPath();
        const resourcesPath = process.resourcesPath || '';
        const candidates = [
            appPath,
            path.resolve(appPath, '..'),
            path.resolve(appPath, '../..'),
            resourcesPath,
            path.resolve(resourcesPath, '..'),
            path.resolve(resourcesPath, '../app.asar.unpacked'),
            path.resolve(resourcesPath, '../app.asar.unpacked/app'),
            path.resolve(__dirname, '../..'),
            path.resolve(__dirname, '../../..')
        ];

        const resolved = candidates.find(candidate => {
            if (!candidate) return false;
            return fs.existsSync(path.join(candidate, 'velxio-backend')) &&
                fs.existsSync(path.join(candidate, 'tools', 'Arduino'));
        });

        return resolved || appPath;
    }

    start() {
        console.log('Starting Velxio Python Backend...');
        console.log(`[Velxio] rootPath=${this.rootPath}`);
        console.log(`[Velxio] velxioPath=${this.velxioPath}`);
        console.log(`[Velxio] arduinoCliPath=${this.arduinoCliPath}`);
        console.log(`[Velxio] arduinoCliConfigPath=${this.arduinoCliConfigPath}`);

        const pythonCmd = (() => {
            for (const cmd of ['python', 'python3', 'py']) {
                try {
                    execSync(`${cmd} --version`, { stdio: 'pipe', timeout: 3000 });
                    return cmd;
                } catch {}
            }
            return null;
        })();
        if (!pythonCmd) {
            console.warn('[Velxio] Python no está instalado. El backend de simulación no estará disponible.');
            console.warn('[Velxio] Descarga Python desde https://www.python.org/downloads/');
            return;
        }

        if (!fs.existsSync(this.velxioPath)) {
            console.error(`[Velxio] Backend path not found: ${this.velxioPath}`);
            return;
        }
        if (!fs.existsSync(this.arduinoCliPath)) {
            console.error(`[Velxio] Arduino CLI not found: ${this.arduinoCliPath}`);
            return;
        }
        
        this.process = spawn(pythonCmd, ['-m', 'uvicorn', 'app.main:app', '--port', '8000'], {
            cwd: this.velxioPath,
            shell: false,
            detached: true,
            windowsHide: true,
            env: {
                ...process.env,
                ARDUINO_CLI_PATH: this.arduinoCliPath,
                ARDUINO_CLI_CONFIG_PATH: this.arduinoCliConfigPath
            }
        });

        this.process.stdout.on('data', (data) => {
            console.log(`[Velxio] ${data}`);
        });

        this.process.stderr.on('data', (data) => {
            console.error(`[Velxio ERR] ${data}`);
        });

        this.process.on('error', error => {
            console.error(`[Velxio ERR] Failed to start backend: ${error.message}`);
        });

        this.process.on('exit', (code, signal) => {
            console.log(`[Velxio] Backend exited code=${code} signal=${signal}`);
            this.process = null;
        });
    }

    stop() {
        if (this.process) {
            console.log('Stopping Velxio Python Backend...');
            this.process.kill();
            this.process = null;
        }
    }
}

export default VelxioBackendLink;
