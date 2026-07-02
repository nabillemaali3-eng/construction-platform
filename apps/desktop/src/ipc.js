const { ipcMain, Notification, app } = require('electron');
const { net } = require('electron');
const database = require('./database');
const sync = require('./sync');

function setupIpcHandlers(mainWindow) {
  // Database operations
  ipcMain.handle('db:getAll', (_event, table) => {
    return database.getAll(table);
  });

  ipcMain.handle('db:get', (_event, table, query) => {
    if (query?.id) return database.getById(table, query.id);
    return database.getAll(table);
  });

  ipcMain.handle('db:save', (_event, table, data) => {
    return database.save(table, data);
  });

  ipcMain.handle('db:delete', (_event, table, id) => {
    database.remove(table, id);
    return { success: true };
  });

  // Network status
  ipcMain.handle('network:status', () => {
    return { online: net.isOnline() };
  });

  // Sync
  ipcMain.handle('sync:trigger', async () => {
    await sync.triggerSync();
    return { success: true };
  });

  // Notifications
  ipcMain.handle('notification:show', (_event, title, body) => {
    const notification = new Notification({ title, body });
    notification.show();
    notification.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
      }
    });
    return { success: true };
  });

  // App info
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('app:platform', () => process.platform);

  // Sync status forwarding
  sync.setCallbacks(
    (status) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('sync:status', status);
      }
    },
    (error) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('sync:error', error);
      }
    },
  );
}

module.exports = { setupIpcHandlers };
