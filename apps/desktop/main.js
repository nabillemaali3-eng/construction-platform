const { app, BrowserWindow, Tray, Menu, nativeImage, net } = require('electron');
const path = require('path');
const database = require('./src/database');
const sync = require('./src/sync');
const { setupIpcHandlers } = require('./src/ipc');

let mainWindow = null;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'ConstructPro',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.webContents.on('did-finish-load', () => {
    injectOfflineSupport();
  });
}

function injectOfflineSupport() {
  if (!mainWindow || mainWindow.isDestroyed()) return;

  const script = `
    (function() {
      const online = navigator.onLine;
      window.__electronOnline = online;

      window.addEventListener('online', () => {
        window.__electronOnline = true;
        if (window.electronAPI && window.electronAPI.onOnlineStatus) {
          window.electronAPI.onOnlineStatus(true);
        }
      });

      window.addEventListener('offline', () => {
        window.__electronOnline = false;
        if (window.electronAPI && window.electronAPI.onOnlineStatus) {
          window.electronAPI.onOnlineStatus(false);
        }
      });

      // Intercept fetch for offline caching
      const originalFetch = window.fetch;
      window.fetch = async function(input, init) {
        if (!window.__electronOnline && window.electronAPI) {
          const url = typeof input === 'string' ? input : input.url;
          const match = url.match(/\\/api\\/v1\\/([^\\/]+)(?:\\/([^\\/]+))?/);
          if (match) {
            const table = match[1];
            const id = match[2];
            if (init?.method === 'GET' || !init?.method) {
              const data = id
                ? await window.electronAPI.getOfflineData(table, { id })
                : await window.electronAPI.getAllOfflineData(table);
              if (data) return new Response(JSON.stringify({ data }), { status: 200 });
            }
          }
        }
        return originalFetch.apply(this, arguments);
      };
    })();
  `;

  mainWindow.webContents.executeJavaScript(script).catch(() => {});
}

function createAppMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: 'File',
      submenu: [
        { label: 'New Window', accelerator: 'CmdOrCtrl+N', click: () => createWindow() },
        { type: 'separator' },
        { label: 'Sync Now', accelerator: 'CmdOrCtrl+Shift+S', click: () => sync.triggerSync() },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About ConstructPro',
          click: () => {
            const { dialog } = require('electron');
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About ConstructPro',
              message: `ConstructPro Desktop v${app.getVersion()}`,
              detail: 'Construction Operations Management Platform',
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function createTray() {
  const iconSize = process.platform === 'darwin' ? 16 : 32;
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show ConstructPro', click: () => { mainWindow.show(); mainWindow.focus(); } },
    { label: 'Sync Now', click: () => sync.triggerSync() },
    { type: 'separator' },
    {
      label: 'Online Status',
      enabled: false,
      click: () => {},
    },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } },
  ]);

  tray.setToolTip('ConstructPro');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => { mainWindow.show(); mainWindow.focus(); });
}

app.whenReady().then(() => {
  database.initDatabase();
  setupIpcHandlers(mainWindow);
  createAppMenu();
  createWindow();
  createTray();

  sync.startSync(30000);

  setInterval(() => {
    const online = net.isOnline();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('network:online', online);
    }
  }, 5000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    else if (mainWindow) { mainWindow.show(); mainWindow.focus(); }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  sync.stopSync();
  database.close();
});
