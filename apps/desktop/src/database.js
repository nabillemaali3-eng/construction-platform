const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const DB_DIR = 'constructpro-data';
let store = {};

function initDatabase() {
  const dbPath = path.join(app.getPath('userData'), DB_DIR);
  if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath, { recursive: true });
  loadStore();
  return store;
}

function storePath() {
  return path.join(app.getPath('userData'), DB_DIR, 'store.json');
}

function loadStore() {
  try {
    const raw = fs.readFileSync(storePath(), 'utf-8');
    store = JSON.parse(raw);
  } catch {
    store = {};
  }
  if (!store._tables) store._tables = {};
  if (!store._syncLog) store._syncLog = [];
}

function saveStore() {
  fs.writeFileSync(storePath(), JSON.stringify(store, null, 2), 'utf-8');
}

function ensureTable(table) {
  if (!store._tables[table]) store._tables[table] = {};
}

function getAll(table) {
  ensureTable(table);
  const records = Object.values(store._tables[table]);
  records.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return records;
}

function getById(table, id) {
  ensureTable(table);
  return store._tables[table][id] || null;
}

function save(table, record) {
  ensureTable(table);
  if (!record.id) record.id = crypto.randomUUID();
  record.updatedAt = record.updatedAt || new Date().toISOString();
  store._tables[table][record.id] = record;
  addSyncLog(table, record.id, record.id ? 'update' : 'create');
  saveStore();
  return { ...record };
}

function remove(table, id) {
  ensureTable(table);
  delete store._tables[table][id];
  addSyncLog(table, id, 'delete');
  saveStore();
}

function addSyncLog(table, recordId, action) {
  store._syncLog.push({
    id: store._syncLog.length + 1,
    table,
    recordId,
    action,
    syncedAt: new Date().toISOString(),
    status: 'pending',
  });
}

function getPendingSyncs() {
  return store._syncLog.filter((entry) => entry.status === 'pending');
}

function markSynced(id) {
  const entry = store._syncLog.find((e) => e.id === id);
  if (entry) {
    entry.status = 'synced';
    entry.syncedAt = new Date().toISOString();
    saveStore();
  }
}

function close() {
  saveStore();
}

module.exports = { initDatabase, getAll, getById, save, remove, getPendingSyncs, markSynced, close };
