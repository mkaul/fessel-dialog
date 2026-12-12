// Small settings and secrets (API keys) in localStorage — synchronous,
// available before IndexedDB has opened, and deliberately NOT part of the
// backup: a backup file lands in iCloud Drive and may be shared, an API key
// must never travel with it.
//
// Keys are prefixed with APP_ID (several apps can share one origin).
// Every access is wrapped: localStorage throws in some private modes and
// when the quota is full.
import { APP_ID } from './config.js';

const PREFIX = `${APP_ID}:`;
const SECRET_PREFIX = 'secret:';

function storage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

export const settings = {
  get(key, fallback = null) {
    let raw = null;
    try { raw = storage()?.getItem(PREFIX + key) ?? null; } catch { /* unavailable */ }
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch { return raw; }
  },

  // Returns false if the value could not be stored.
  set(key, value) {
    try { storage().setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch { return false; }
  },

  remove(key) {
    try { storage()?.removeItem(PREFIX + key); } catch { /* unavailable */ }
  },

  keys() {
    const s = storage();
    if (!s) return [];
    const keys = [];
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k?.startsWith(PREFIX)) keys.push(k.slice(PREFIX.length));
    }
    return keys;
  },

  clear() {
    this.keys().forEach(k => this.remove(k));
  },
};

export function getSecret(key) {
  return settings.get(SECRET_PREFIX + key, '');
}

export function setSecret(key, value) {
  return value ? settings.set(SECRET_PREFIX + key, value) : (settings.remove(SECRET_PREFIX + key), true);
}
