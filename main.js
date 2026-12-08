const { app, BrowserWindow, Menu, shell, session, dialog } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

// A fixed local address keeps the student signed in between launches.
const PORT = 47615;
const ORIGIN = `http://localhost:${PORT}`;
const SIGN_IN_HOSTS = ['nmhfaoxzsnilppeedcov.supabase.co', 'accounts.google.com'];
let win;

function serve() {
  const page = path.join(__dirname, 'app', 'index.html');
  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (url !== '/' && url !== '/index.html') { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    fs.createReadStream(page).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(PORT, 'localhost', resolve);
  });
}

const isOurs = url => url === ORIGIN || url.startsWith(ORIGIN + '/');
const openOutside = url => { if (/^(https?|mailto|tg|whatsapp):/i.test(url)) shell.openExternal(url); };

function createWindow() {
  win = new BrowserWindow({
    width: 1366, height: 800, minWidth: 1040, minHeight: 640,
    title: 'CHALLENGER — Study Workspace',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#0b1220',
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.on('page-title-updated', e => e.preventDefault());

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url === 'about:blank' || url.startsWith('blob:')) return { action: 'allow' };
    openOutside(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    let host = '';
    try { host = new URL(url).hostname; } catch {}
    if (isOurs(url) || SIGN_IN_HOSTS.includes(host)) return;
    e.preventDefault();
    openOutside(url);
  });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    else if (input.key === 'F5') win.loadURL(ORIGIN + '/');
    else return;
    e.preventDefault();
  });
  win.loadURL(ORIGIN + '/');
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    // Camera, microphone and notifications only for the app's own page.
    session.defaultSession.setPermissionRequestHandler((wc, permission, done, details) =>
      done(isOurs(details.requestingUrl || '')));
    try { await serve(); }
    catch (err) { dialog.showErrorBox('CHALLENGER could not start', err.message); return app.quit(); }
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}
