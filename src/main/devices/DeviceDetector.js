const { execFile } = require('child_process');
const { resolveDeviceId } = require('./pnpid-to-device');

const POLL_INTERVAL_MS = 3000;

class DeviceDetector {
    constructor () {
        this._timer = null;
        this._knownDevicePaths = new Set();
        this._onDetect = null;
        this._running = false;
    }

    start (onDetect) {
        if (this._running) return;
        this._running = true;
        this._onDetect = onDetect;
        this._poll();
        this._timer = setInterval(() => this._poll(), POLL_INTERVAL_MS);
    }

    stop () {
        this._running = false;
        if (this._timer) {
            clearInterval(this._timer);
            this._timer = null;
        }
        this._knownDevicePaths.clear();
        this._onDetect = null;
    }

    _poll () {
        if (!this._running) return;

        const child = execFile('powershell', [
            '-NoProfile', '-NonInteractive',
            '-Command', this._getPsCommand()
        ], {
            timeout: 8000,
            windowsHide: true,
            maxBuffer: 64 * 1024
        }, (err, stdout) => {
            if (err) return;
            this._parseDevices(stdout);
        });
    }

    _getPsCommand () {
        // PS double-quoted string keeps backslashes literal (unlike JS/Python).
        // We need the regex to match USB\VID_ (single backslash in input).
        // JS source \\\\ = JS string \\ = PS "USB\\VID_" = regex \\ (escaped \) → matches single \
        const filter = 'Where-Object { $_.PNPDeviceID -match "USB\\\\VID_" }';
        return [
            'Get-CimInstance -ClassName Win32_PnPEntity -ErrorAction SilentlyContinue',
            '|', filter,
            '| Select-Object PNPDeviceID, DeviceID',
            '| ConvertTo-Json -Compress'
        ].join(' ');
    }

    _parseDevices (json) {
        let devices;
        try {
            devices = JSON.parse(json);
        } catch (_) {
            return;
        }
        if (!Array.isArray(devices)) {
            if (devices && typeof devices === 'object') {
                devices = [devices];
            } else {
                return;
            }
        }

        for (const dev of devices) {
            const rawPnpId = (dev.PNPDeviceID || '').trim();

            // Extract VID/PID from PNPDeviceID (e.g., USB\VID_2341&PID_0043\123\0001)
            const vidPidMatch = rawPnpId.match(/VID_([0-9A-F]{4})&PID_([0-9A-F]{4})/i);
            if (!vidPidMatch) continue;

            const normalizedPnpId =
                `USB\\VID_${vidPidMatch[1].toUpperCase()}&PID_${vidPidMatch[2].toUpperCase()}`;
            const devicePath = dev.DeviceID || normalizedPnpId;

            if (this._knownDevicePaths.has(devicePath)) continue;
            this._knownDevicePaths.add(devicePath);

            const result = resolveDeviceId(normalizedPnpId);
            if (!result.deviceId) continue;

            if (this._onDetect) {
                this._onDetect({
                    deviceId: result.deviceId,
                    name: result.name,
                    pnpid: normalizedPnpId,
                    candidates: result.candidates
                });
            }
        }
    }

    forgetDevice (devicePath) {
        this._knownDevicePaths.delete(devicePath);
    }

    reset () {
        this._knownDevicePaths.clear();
    }
}

module.exports = DeviceDetector;
