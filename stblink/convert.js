const fs = require('fs');
(async () => {
    try {
        const pngToIco = (await import('png-to-ico')).default || (await import('png-to-ico'));
        // Try to handle both ESM default and CommonJS
        const converter = typeof pngToIco === 'function' ? pngToIco : pngToIco.default || pngToIco;
        const buf = await converter('logo ico.png');
        fs.writeFileSync('logo.ico', buf);
        console.log("Conversión completada a logo.ico");
    } catch(e) {
        console.error("Error convirtiendo:", e);
    }
})();
