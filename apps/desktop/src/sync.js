const { net } = require('electron');
const database = require('./database');

const API_BASE = 'http://localhost:3000/api/v1';
let syncInterval = null;
let isSyncing = false;
let onStatusChange = null;
let onError = null;

const TABLE_API_MAP = {
  tasks: { endpoint: '/tasks', method: 'PUT', idField: 'id' },
  projects: { endpoint: '/projects', method: 'PUT', idField: 'id' },
  punchItems: { endpoint: '/punch-items', method: 'PUT', idField: 'id' },
  rfis: { endpoint: '/rfis', method: 'PUT', idField: 'id' },
  dailyReports: { endpoint: '/reports', method: 'PUT', idField: 'id' },
};

function isOnline() {
  return net.isOnline();
}

async function performSync() {
  if (isSyncing) return;
  if (!isOnline()) {
    if (onStatusChange) onStatusChange({ status: 'offline', message: 'No network connection' });
    return;
  }

  isSyncing = true;
  if (onStatusChange) onStatusChange({ status: 'syncing', message: 'Synchronizing...' });

  const pending = database.getPendingSyncs();
  let synced = 0;
  let failed = 0;

  for (const entry of pending) {
    try {
      const apiConfig = TABLE_API_MAP[entry.table];
      if (!apiConfig) { database.markSynced(entry.id); continue; }

      const record = database.getById(entry.table, entry.recordId);
      if (!record) { database.markSynced(entry.id); continue; }

      const response = await fetch(`${API_BASE}${apiConfig.endpoint}/${entry.recordId}`, {
        method: apiConfig.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });

      if (response.ok) {
        database.markSynced(entry.id);
        synced++;
      } else {
        failed++;
      }
    } catch (err) {
      failed++;
      if (onError) onError({ table: entry.table, recordId: entry.recordId, error: err.message });
    }
  }

  isSyncing = false;
  if (onStatusChange) {
    onStatusChange({
      status: failed > 0 ? 'partial' : 'synced',
      message: `Synced ${synced} records${failed > 0 ? `, ${failed} failed` : ''}`,
      synced,
      failed,
    });
  }
}

function startSync(intervalMs = 30000) {
  if (syncInterval) clearInterval(syncInterval);
  performSync();
  syncInterval = setInterval(performSync, intervalMs);
}

function stopSync() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
}

function triggerSync() {
  return performSync();
}

function setCallbacks(onStatus, onErr) {
  onStatusChange = onStatus;
  onError = onErr;
}

module.exports = { startSync, stopSync, triggerSync, setCallbacks, isOnline };
