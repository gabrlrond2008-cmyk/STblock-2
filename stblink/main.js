const { app, Tray, Menu, shell, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

// Intentamos requerir los módulos. Si fallan por alguna razón, no crasheamos la app de golpe.
let OpenBlockLink, OpenblockResourceServer;
try {
    OpenBlockLink = require('openblock-link');
    OpenblockResourceServer = require('openblock-resource');
} catch(e) {
    console.error("No se pudieron cargar las dependencias de OpenBlock. Verifica NPM.", e);
}

let tray = null;
let link = null;
let resourceServer = null;

// Asegurar que solo exista una instancia corriendo a la vez
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  // Evitamos que Electron cierre la app si no hay ventanas abiertas
  app.on('window-all-closed', () => {
      // Do nothing, we are a tray app
  });

  app.whenReady().then(() => {
    if (app.dock) app.dock.hide(); // Ocultar en macOS por si acaso

    // Crear un ícono base64 de emergencia por si no hay un icon.png en la carpeta
    const fallbackIcon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAABDSURBVDhPYxgFo2AUjAIwYGBgYGdgYPgPhEBCzJ8/fwbzEQrAApiPUAATEfKAbAOmYwHMRyiAiQh5gGwg0xEGwAAZAB5wCQ34/W1EAAAAAElFTkSuQmCC');
    
    const iconPath = path.join(__dirname, 'logo ico.png');
    const trayIcon = fs.existsSync(iconPath) ? nativeImage.createFromPath(iconPath) : fallbackIcon;

    tray = new Tray(trayIcon);

    const contextMenu = Menu.buildFromTemplate([
      { label: 'STBLink está Activo', enabled: false },
      { type: 'separator' },
      { label: 'Abrir STB Academy (Web)', click: () => { shell.openExternal('https://stbacademy.net/#/stblock/'); } },
      { type: 'separator' },
      { label: 'Cerrar STBLink', role: 'quit' }
    ]);
    
    tray.setToolTip('STBLink Hardware Daemon');
    tray.setContextMenu(contextMenu);

    // Si fallaron los imports, no intentamos iniciar los servidores
    if (!OpenBlockLink || !OpenblockResourceServer) return;

    // Configurar rutas para que funcione tanto en dev como empaquetado
    // Cuando usamos extraFiles en electron-builder, las carpetas tools y external-resources se colocan junto al .exe
    const appPath = app.isPackaged ? path.dirname(app.getPath('exe')) : path.join(__dirname, '..');
    
    const userDataPath = app.getPath('userData');
    const dataPath = path.join(userDataPath, 'STBData');
    const cacheResourcesPath = path.join(dataPath, 'external-resources');

    if (!fs.existsSync(cacheResourcesPath)) {
        fs.mkdirSync(cacheResourcesPath, {recursive: true});
    }

    // Iniciar el servidor de conexión USB (Puerto 20111)
    try {
        link = new OpenBlockLink(dataPath, path.join(appPath, 'tools'));
        link.listen();
        console.log("STBLink Server Started on 20111");
    } catch (e) {
        console.error("Error iniciando OpenBlock Link:", e);
    }

    // Iniciar el servidor de recursos y compilación (Puerto 20112)
    try {
        resourceServer = new OpenblockResourceServer(
            cacheResourcesPath,
            path.join(appPath, 'external-resources'),
            'es' // Configurar idioma en español por defecto
        );
        resourceServer.listen();
        console.log("STBResource Server Started on 20112");
    } catch (e) {
        console.error("Error iniciando Resource Server:", e);
    }

    // ==========================================
    // Iniciar Proxies HTTPS/WSS (Estilo mLink)
    // ==========================================
    const https = require('https');
    const httpProxy = require('http-proxy');

    const certPath = path.join(__dirname, 'cert.pem');
    const keyPath = path.join(__dirname, 'key.pem');

    if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
        console.log("Certificados SSL encontrados. Iniciando Proxies Seguros...");
        const sslOptions = {
            key: fs.readFileSync(keyPath, 'utf8'),
            cert: fs.readFileSync(certPath, 'utf8')
        };

        // Proxy for STBLink (WebSocket proxy) 20113 -> 20111
        const proxyLink = httpProxy.createProxyServer({ target: 'ws://127.0.0.1:20111', ws: true });
        proxyLink.on('error', (err) => {
            // Ignorar errores de desconexión abrupta
        });
        const httpsServerLink = https.createServer(sslOptions);
        httpsServerLink.on('upgrade', (req, socket, head) => {
            proxyLink.ws(req, socket, head);
        });
        httpsServerLink.listen(20113, () => console.log('WSS Proxy Link Started on 20113'));

        // Proxy for STBResource (HTTP proxy) 20114 -> 20112
        const proxyResource = httpProxy.createProxyServer({ target: 'http://127.0.0.1:20112' });
        proxyResource.on('error', (err) => {
             // Ignorar
        });
        const httpsServerResource = https.createServer(sslOptions, (req, res) => {
            // Forzar CORS en el proxy HTTPS para que la web lo acepte
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', '*');
            if (req.method === 'OPTIONS') {
                res.writeHead(200);
                res.end();
                return;
            }
            proxyResource.web(req, res);
        });
        httpsServerResource.listen(20114, () => console.log('HTTPS Proxy Resource Started on 20114'));
    }

  });
}
