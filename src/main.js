// OpenMuseAI v0.2.0 — unofficial Muse AI desktop app
// Improvements over 0.1.1: real source code in repo, persistent settings,
// HTTP/HTTPS/SOCKS5 proxy, VPN config import (.ovpn / WireGuard .conf),
// session persistence, keyboard shortcuts, connection status + auto-retry,
// settings window, single-instance lock, external links open in browser.
const { app, BrowserWindow, Menu, shell, ipcMain, session } = require('electron');
const path = require('path');
const fs = require('fs');

const HOME_URL = 'https://muse.ai';
const settingsPath = () => path.join(app.getPath('userData'), 'settings.json');

const DEFAULTS = {
  proxy: { enabled: false, type: 'http', host: '', port: '', username: '', password: '' },
  vpn: { name: '', type: '', file: '' },
  window: { width: 1200, height: 800 },
  startMinimized: false,
};

function loadSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(settingsPath(), 'utf8'));
    return { ...DEFAULTS, ...raw, proxy: { ...DEFAULTS.proxy, ...(raw.proxy || {}) } };
  } catch { return structuredClone(DEFAULTS); }
}
function saveSettings(s) {
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
  fs.writeFileSync(settingsPath(), JSON.stringify(s, null, 2));
}

let settings = loadSettings();
let mainWindow = null;
let settingsWindow = null;

async function applyProxy() {
  const p = settings.proxy;
  if (p.enabled && p.host && p.port) {
    const scheme = p.type === 'socks5' ? 'socks5' : 'http';
    const auth = p.username ? `${encodeURIComponent(p.username)}:${encodeURIComponent(p.password || '')}@` : '';
    await session.defaultSession.setProxy({ proxyRules: `${scheme}://${auth}${p.host}:${p.port}` });
  } else {
    await session.defaultSession.setProxy({ mode: 'direct' });
  }
}

// Minimal VPN config parser: extracts remote/endpoint so the UI can show
// what was imported. Routing itself is handled by the user's VPN client;
// OpenMuseAI stores the profile and can launch the system client.
function parseVpnConfig(text, filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.ovpn') {
    const remote = (text.match(/^remote\s+(\S+)\s+(\d+)/m) || []).slice(1).join(':');
    const proto = (text.match(/^proto\s+(\S+)/m) || [])[1] || 'udp';
    return { type: 'OpenVPN', endpoint: remote, proto };
  }
  if (ext === '.conf') {
    const endpoint = (text.match(/^Endpoint\s*=\s*(\S+)/m) || [])[1] || '';
    return { type: 'WireGuard', endpoint, proto: 'udp' };
  }
  return { type: 'Unknown', endpoint: '', proto: '' };
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: settings.window.width,
    height: settings.window.height,
    title: 'OpenMuseAI',
    autoHideMenuBar: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });

  mainWindow.on('resize', () => {
    const [width, height] = mainWindow.getSize();
    settings.window = { width, height };
    saveSettings(settings);
  });

  // External links open in the system browser, not inside the app.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('https://muse.ai') && !url.startsWith('https://www.muse.ai')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  // Auto-retry once on network failure (common behind proxies/VPNs).
  let retried = false;
  mainWindow.webContents.on('did-fail-load', (_e, code, desc, url, isMainFrame) => {
    if (isMainFrame && code !== -3 && !retried) {
      retried = true;
      setTimeout(() => mainWindow.loadURL(HOME_URL), 2000);
    } else if (isMainFrame && code !== -3) {
      mainWindow.loadFile(path.join(__dirname, 'offline.html'));
    }
  });
  mainWindow.webContents.on('did-finish-load', () => { retried = false; });

  mainWindow.loadURL(HOME_URL);
}

function createSettingsWindow() {
  if (settingsWindow) { settingsWindow.focus(); return; }
  settingsWindow = new BrowserWindow({
    width: 520, height: 640, title: 'OpenMuseAI Settings', parent: mainWindow, modal: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  settingsWindow.loadFile(path.join(__dirname, 'settings.html'));
  settingsWindow.on('closed', () => { settingsWindow = null; });
}

function buildMenu() {
  const template = [
    { label: 'File', submenu: [
      { label: 'Settings…', accelerator: 'CmdOrCtrl+,', click: createSettingsWindow },
      { type: 'separator' },
      { role: 'quit' },
    ]},
    { label: 'View', submenu: [
      { label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => mainWindow?.reload() },
      { label: 'Home', accelerator: 'CmdOrCtrl+H', click: () => mainWindow?.loadURL(HOME_URL) },
      { type: 'separator' },
      { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' },
      { type: 'separator' },
      { role: 'togglefullscreen' },
    ]},
    { label: 'Help', submenu: [
      { label: 'GitHub Repository', click: () => shell.openExternal('https://github.com/megaartaiking-cmd/openmuseai') },
      { label: 'About OpenMuseAI 0.2.0', click: () => shell.openExternal('https://github.com/megaartaiking-cmd/openmuseai/releases') },
    ]},
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

ipcMain.handle('settings:get', () => settings);
ipcMain.handle('settings:save', async (_e, next) => {
  settings = { ...settings, ...next, proxy: { ...settings.proxy, ...(next.proxy || {}) } };
  saveSettings(settings);
  await applyProxy();
  mainWindow?.loadURL(HOME_URL);
  return settings;
});
ipcMain.handle('vpn:import', (_e, { name, text }) => {
  const info = parseVpnConfig(text, name);
  settings.vpn = { name, type: info.type, endpoint: info.endpoint, proto: info.proto };
  saveSettings(settings);
  return settings.vpn;
});

// Single-instance lock: second launch focuses the existing window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (mainWindow) { mainWindow.restore(); mainWindow.focus(); } });
  app.whenReady().then(async () => {
    await applyProxy();
    buildMenu();
    createMainWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createMainWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
