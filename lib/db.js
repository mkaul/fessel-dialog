// Small promise wrapper around IndexedDB. Schema comes from config.js;
// missing object stores and indexes are created on upgrade automatically.
//
// Every write notifies change listeners in this tab AND (via
// BroadcastChannel) in every other open tab of this app, so lists can
// re-render after an import or an edit elsewhere.
import { tr } from './i18n.js';
import { DB_NAME, DB_VERSION, STORES, upgradeDb } from './config.js';

function promisify(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new DOMException('Transaktion abgebrochen', 'AbortError'));
  });
}

export function createDb({ name = DB_NAME, version = DB_VERSION, stores = STORES, upgrade = upgradeDb } = {}) {
  let dbPromise = null;
  let channel = null;
  const listeners = new Set();

  // Created lazily: an idle BroadcastChannel would keep a Node test process
  // alive, and pages that never write or listen don't need one.
  function getChannel() {
    if (!channel && typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(`${name}:changes`);
      channel.onmessage = e => listeners.forEach(fn => fn(e.data));
    }
    return channel;
  }

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(name, version);
      req.onupgradeneeded = e => {
        const db = req.result;
        const tx = req.transaction;
        for (const [storeName, def] of Object.entries(stores)) {
          const store = db.objectStoreNames.contains(storeName)
            ? tx.objectStore(storeName)
            : db.createObjectStore(storeName, { keyPath: def.keyPath, autoIncrement: !!def.autoIncrement });
          for (const [indexName, keyPath] of Object.entries(def.indexes || {})) {
            if (!store.indexNames.contains(indexName)) store.createIndex(indexName, keyPath, { unique: false });
          }
        }
        if (upgrade) upgrade(db, e.oldVersion, tx);
      };
      req.onsuccess = () => {
        const db = req.result;
        // Another tab wants to upgrade or delete this database: let go at
        // once instead of blocking it ("please close all other tabs").
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      req.onerror = () => { dbPromise = null; reject(req.error); };
    });
    return dbPromise;
  }

  function notify(store) {
    const msg = { store, at: Date.now() };
    listeners.forEach(fn => fn(msg));
    try { getChannel()?.postMessage(msg); } catch (_) { /* channel closed */ }
  }

  async function read(store, fn) {
    const db = await open();
    return promisify(fn(db.transaction(store, 'readonly').objectStore(store)));
  }

  async function close() {
    if (dbPromise) (await dbPromise.catch(() => null))?.close();
    dbPromise = null;
  }

  async function write(store, fn) {
    const db = await open();
    const tx = db.transaction(store, 'readwrite');
    fn(tx.objectStore(store));
    await txDone(tx);
    notify(store);
  }

  return {
    name,
    open,
    get: (store, key) => read(store, s => s.get(key)),
    getAll: (store) => read(store, s => s.getAll()),
    count: (store) => read(store, s => s.count()),
    put: (store, value) => write(store, s => s.put(value)).then(() => value),
    putMany: (store, values) => write(store, s => values.forEach(v => s.put(v))),
    delete: (store, key) => write(store, s => s.delete(key)),
    clear: (store) => write(store, s => s.clear()),

    // fn({ store, at }) — called for writes in this tab and in other tabs.
    onChange(fn) {
      listeners.add(fn);
      getChannel();
      return () => listeners.delete(fn);
    },

    close,

    // Deletes the whole database. Other tabs release their connection via
    // onversionchange above; 'blocked' only lingers for foreign code.
    async destroy() {
      await close();
      await new Promise((resolve, reject) => {
        const req = indexedDB.deleteDatabase(name);
        const timer = setTimeout(() => reject(new Error(
          tr(`Die Datenbank "${name}" ist noch in einem anderen Tab geöffnet. Bitte andere Tabs schließen und erneut versuchen.`, `The database "${name}" is still open in another tab. Please close other tabs and try again.`)
        )), 5000);
        req.onsuccess = () => { clearTimeout(timer); resolve(); };
        req.onerror = () => { clearTimeout(timer); reject(req.error); };
      });
      notify('*');
    },
  };
}

export const db = createDb();

// ── Storage durability ──────────────────────────────────────────────────────
// Without persistence, Safari evicts all script-writable storage of a site
// that wasn't used for 7 days (not for Home-Screen apps), and every browser
// may evict "best-effort" storage under disk pressure.

export async function requestPersistence() {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

export async function storageInfo() {
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;
  const { usage = 0, quota = 0 } = navigator.storage?.estimate ? await navigator.storage.estimate() : {};
  return { persisted, usage, quota };
}
