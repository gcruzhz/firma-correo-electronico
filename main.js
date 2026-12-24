// Creador de Firma LAPI 1.0.4 — app de escritorio (Electron, Windows portable).
// Genera la firma institucional LAPI y la instala en Outlook clásico,
// la copia para Outlook web/nuevo Outlook o la descarga en ZIP/PNG.
'use strict';

const { app, BrowserWindow, ipcMain, shell, dialog, clipboard, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const FirmaLapi = require('./www/firma.js');

const RECURSOS = ['logo.png', 'icono-telefono.png', 'icono-correo.png',
  'icono-web.png', 'lapicito.gif', 'curva.png', 'distintivos.png'];
const ASSETS = path.join(__dirname, 'www', 'assets');
const isSmoke = !!process.env.FIRMA_LAPI_SMOKE;

if (typeof process.getuid === 'function' && process.getuid() === 0) {
  app.commandLine.appendSwitch('no-sandbox');
}
app.commandLine.appendSwitch('disable-dev-shm-usage');

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 1100,
    minHeight: 720,
    title: 'Creador de Firma LAPI',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.setMenuBarVisibility(false);
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url).catch(() => {});
    return { action: 'deny' };
  });
  win.loadFile(path.join(__dirname, 'www', 'index.html'));

  if (isSmoke) {
    win.webContents.on('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const info = await win.webContents.executeJavaScript(
            '(' + function () {
              // Datos de ejemplo del diseño aprobado para la captura.
              var valores = {
                nombre: 'Adriana', apellido: 'Alarcón',
                puesto: 'Gerente de Marca\ny Producción Creativa',
                telefono: '5531439917', correo: 'adriana.alarcon@lapi.com.mx',
              };
              Object.keys(valores).forEach(function (k) {
                var el = document.getElementById(k);
                el.value = valores[k];
                el.dispatchEvent(new Event('input', { bubbles: true }));
              });
              var firma = document.getElementById('firma');
              var r = firma.getBoundingClientRect();
              return {
                title: document.title,
                hasApp: !!window.FirmaApp,
                firmaText: (firma.innerText || '').replace(/\s+/g, ' ').slice(0, 200),
                rect: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
                botones: Array.prototype.map.call(document.querySelectorAll('button'), function (b) { return b.textContent.trim(); }),
              };
            }.toString() + ')()', true);
          console.log('[Firma LAPI] SMOKE ' + JSON.stringify(info));
          if (process.env.FIRMA_LAPI_SIGNATURES_DIR) {
            const extra = await win.webContents.executeJavaScript(
              '(' + async function () {
                var d = { nombre: 'Adriana', apellido: 'Alarcón', puesto: 'Gerente de Marca\ny Producción Creativa', telefono: '5531439917', correo: 'adriana.alarcon@lapi.com.mx' };
                var html = window.FirmaLapi.documentoHtml(d, function (n) { return 'Firma%20LAPI_files/' + n; }, { outlook: true });
                var ruta = await window.FirmaApp.instalar(html, window.FirmaLapi.firmaTxt(d));
                await window.FirmaApp.copiar(window.FirmaLapi.firmaHtml(d, function (n) { return 'assets/' + n; }), window.FirmaLapi.firmaTxt(d));
                return { instalada: ruta };
              }.toString() + ')()', true);
            console.log('[Firma LAPI] SMOKE instalar/copiar ' + JSON.stringify(extra));
          }
          await new Promise((r) => setTimeout(r, 800));
          const shot = await win.webContents.capturePage();
          const shotPath = process.env.FIRMA_LAPI_SMOKE_SHOT || '/tmp/firma-lapi-smoke.png';
          fs.writeFileSync(shotPath, shot.toPNG());
          const firmaImg = await win.webContents.capturePage(info.rect);
          const firmaPath = process.env.FIRMA_LAPI_SMOKE_FIRMA || '/tmp/firma-lapi-preview.png';
          fs.writeFileSync(firmaPath, firmaImg.toPNG());
          console.log('[Firma LAPI] SMOKE capturas: ' + shotPath + ' / ' + firmaPath);
          app.exit(0);
        } catch (e) {
          console.error('[Firma LAPI] SMOKE falló:', e && e.message ? e.message : e);
          app.exit(2);
        }
      }, 2500);
    });
  }
  return win;
}

// --- Instalar en Outlook clásico ---
function carpetaFirmas() {
  if (process.env.FIRMA_LAPI_SIGNATURES_DIR) return process.env.FIRMA_LAPI_SIGNATURES_DIR;
  const appData = process.env.APPDATA || app.getPath('appData');
  return path.join(appData, 'Microsoft', 'Signatures');
}

ipcMain.handle('firma-instalar', async (event, html, txt) => {
  const base = carpetaFirmas();
  const archivos = path.join(base, 'Firma LAPI_files');
  try {
    fs.mkdirSync(archivos, { recursive: true });
    for (const nombre of RECURSOS) {
      fs.copyFileSync(path.join(ASSETS, nombre), path.join(archivos, nombre));
    }
    // Outlook clásico/Word espera filelist.xml en la carpeta _files para
    // resolver e incrustar las imágenes al enviar (sin él salen sin imagen).
    fs.writeFileSync(path.join(archivos, 'filelist.xml'), FirmaLapi.filelistXml(), 'utf8');
    fs.writeFileSync(path.join(base, 'Firma LAPI.htm'), String(html), 'utf8');
    fs.writeFileSync(path.join(base, 'Firma LAPI.txt'), String(txt), 'utf8');
  } catch (e) {
    throw new Error('No se pudo escribir la firma en ' + base + ' (' + e.message +
      '). Revisa que Outlook esté cerrado o usa «Descargar firma (ZIP)».');
  }
  return path.join(base, 'Firma LAPI.htm');
});

// --- Copiar para Outlook web / nuevo Outlook ---
ipcMain.handle('firma-copiar', async (event, html, txt) => {
  clipboard.write({ html: String(html), text: String(txt) });
  return true;
});

// --- ZIP sin dependencias (método stored, sin compresión) ---
const CRC_TABLA = (() => {
  const tabla = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabla[n] = c;
  }
  return tabla;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLA[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function crearZip(entradas) {
  // entradas: [{nombre, datos(Buffer)}] — nombres con / como separador.
  const partes = [];
  const centrales = [];
  let offset = 0;
  const ahora = new Date();
  const horaDos = ((ahora.getHours() & 31) << 11) | ((ahora.getMinutes() & 63) << 5) | ((ahora.getSeconds() >> 1) & 31);
  const fechaDos = (((Math.max(1980, ahora.getFullYear()) - 1980) & 127) << 9) |
    (((ahora.getMonth() + 1) & 15) << 5) | (ahora.getDate() & 31);
  for (const e of entradas) {
    const nombre = Buffer.from(e.nombre, 'utf8');
    const crc = crc32(e.datos);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // nombres en UTF-8
    local.writeUInt16LE(0, 8); // stored
    local.writeUInt16LE(horaDos, 10);
    local.writeUInt16LE(fechaDos, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(e.datos.length, 18);
    local.writeUInt32LE(e.datos.length, 22);
    local.writeUInt16LE(nombre.length, 26);
    local.writeUInt16LE(0, 28);
    partes.push(local, nombre, e.datos);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(horaDos, 12);
    central.writeUInt16LE(fechaDos, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(e.datos.length, 20);
    central.writeUInt32LE(e.datos.length, 24);
    central.writeUInt16LE(nombre.length, 28);
    central.writeUInt32LE(offset, 42);
    centrales.push(central, nombre);
    offset += local.length + nombre.length + e.datos.length;
  }
  const dirCentral = Buffer.concat(centrales);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(entradas.length, 8);
  fin.writeUInt16LE(entradas.length, 10);
  fin.writeUInt32LE(dirCentral.length, 12);
  fin.writeUInt32LE(offset, 16);
  return Buffer.concat([...partes, dirCentral, fin]);
}

ipcMain.handle('firma-descargar-zip', async (event, html, txt, instrucciones) => {
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Descargar firma LAPI',
    defaultPath: path.join(app.getPath('downloads'), 'Firma LAPI.zip'),
    filters: [{ name: 'Archivo ZIP', extensions: ['zip'] }],
  });
  if (canceled || !filePath) return null;
  const entradas = [
    { nombre: 'firma.html', datos: Buffer.from(String(html), 'utf8') },
    { nombre: 'firma.txt', datos: Buffer.from(String(txt), 'utf8') },
    { nombre: 'instrucciones.txt', datos: Buffer.from(String(instrucciones), 'utf8') },
  ];
  for (const nombre of RECURSOS) {
    entradas.push({ nombre: 'imagenes/' + nombre, datos: fs.readFileSync(path.join(ASSETS, nombre)) });
  }
  fs.writeFileSync(filePath, crearZip(entradas));
  return filePath;
});

// --- Descargar PNG de la vista previa ---
ipcMain.handle('firma-descargar-png', async (event, rect) => {
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Descargar firma como imagen PNG',
    defaultPath: path.join(app.getPath('downloads'), 'Firma LAPI.png'),
    filters: [{ name: 'Imagen PNG', extensions: ['png'] }],
  });
  if (canceled || !filePath) return null;
  const captura = await win.webContents.capturePage({
    x: Math.max(0, rect.x), y: Math.max(0, rect.y),
    width: rect.width, height: rect.height,
  });
  const grande = captura.resize({ width: rect.width * 2 });
  fs.writeFileSync(filePath, grande.toPNG());
  return filePath;
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
