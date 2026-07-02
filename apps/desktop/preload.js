const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Offline storage
  getOfflineData: (table, query) => ipcRenderer.invoke('db:get', table, query),
  saveOfflineData: (table, data) => ipcRenderer.invoke('db:save', table, data),
  deleteOfflineData: (table, id) => ipcRenderer.invoke('db:delete', table, id),
  getAllOfflineData: (table) => ipcRenderer.invoke('db:getAll', table),

  // Connection
  getConnectionStatus: () => ipcRenderer.invoke('network:status'),
  isOnline: navigator.onLine,

  // Sync
  syncNow: () => ipcRenderer.invoke('sync:trigger'),
  onSyncStatus: (callback) => {
    const handler = (_event, status) => callback(status);
    ipcRenderer.on('sync:status', handler);
    return () => ipcRenderer.removeListener('sync:status', handler);
  },
  onSyncError: (callback) => {
    const handler = (_event, error) => callback(error);
    ipcRenderer.on('sync:error', handler);
    return () => ipcRenderer.removeListener('sync:error', handler);
  },

  // Notifications
  showNotification: (title, body) => ipcRenderer.invoke('notification:show', title, body),

  // App info
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  getPlatform: () => ipcRenderer.invoke('app:platform'),

  // Online status
  onOnlineStatus: (callback) => {
    const handler = (_event, online) => callback(online);
    ipcRenderer.on('network:online', handler);
    return () => ipcRenderer.removeListener('network:online', handler);
  },
});
