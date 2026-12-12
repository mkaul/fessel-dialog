// Service-worker registration and the manual update flow.
//
// Philosophy: the app runs from its cache, offline by default. Nothing
// here polls, nags or shows "new version available" banners. The ONLY
// deliberate trip online is the "🔄 Update" button:
//   registration.update() → new sw.js installs (precaches every file) →
//   waits → SKIP_WAITING → controllerchange → reload.
// Browsers also check sw.js on their own during navigation; such an update
// is installed but stays *waiting* (sw.js has no skipWaiting() in install)
// until the user taps Update or every tab of the app has been closed.

import { tr } from './i18n.js';
const swSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

// Pages that were already controlled reload when a new worker takes over.
// On the very first visit the worker claims an uncontrolled page — no
// reload needed (or wanted) then.
const hadController = swSupported && !!navigator.serviceWorker.controller;
let updateRequested = false;
let reloading = false;

const SW_URL = new URL('../sw.js', import.meta.url);
const MANIFEST_URL = new URL('../manifest.json', import.meta.url);

export function registerServiceWorker() {
  if (!swSupported) return Promise.resolve(null);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if ((hadController || updateRequested) && !reloading) {
      reloading = true;
      location.reload();
    }
  });
  // updateViaCache: 'none' — the browser's HTTP cache must never hide a new sw.js.
  return navigator.serviceWorker.register(SW_URL, { updateViaCache: 'none' })
    .catch(err => { console.warn('Service Worker nicht registriert:', err); return null; });
}

export function getRegistration() {
  return swSupported ? navigator.serviceWorker.getRegistration(SW_URL) : Promise.resolve(undefined);
}

function askWorker(worker, type, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
    channel.port1.onmessage = e => { clearTimeout(timer); resolve(e.data); };
    worker.postMessage({ type }, [channel.port2]);
  });
}

/** Version of the running code: asked from the active worker, else manifest.json. */
export async function getVersion() {
  if (swSupported && navigator.serviceWorker.controller) {
    try { return await askWorker(navigator.serviceWorker.controller, 'GET_VERSION'); } catch { /* fall through */ }
  }
  try { return (await (await fetch(MANIFEST_URL)).json()).version || ''; } catch { return ''; }
}

// Version from manifest.json, which the service worker serves from the cache of
// the active version, so it is shown offline too and matches the running app.
export async function getManifestVersion() {
  try { return (await (await fetch(MANIFEST_URL)).json()).version || ''; } catch { return ''; }
}

/** True if a new version is already installed and only waits for the button. */
export async function isUpdateWaiting() {
  return !!(await getRegistration())?.waiting;
}

function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
}

function waitForInstalled(worker, timeoutMs) {
  return new Promise((resolve, reject) => {
    const check = () => {
      if (worker.state === 'installed' || worker.state === 'activated') { cleanup(); resolve(); }
      else if (worker.state === 'redundant') { cleanup(); reject(new Error('install-failed')); }
    };
    const timer = setTimeout(() => { cleanup(); reject(new Error('install-timeout')); }, timeoutMs);
    const cleanup = () => { clearTimeout(timer); worker.removeEventListener('statechange', check); };
    worker.addEventListener('statechange', check);
    check();
  });
}

function activate(worker) {
  updateRequested = true;
  worker.postMessage({ type: 'SKIP_WAITING' });
}

function setLabel(button, text, state, revertMs) {
  if (!button) return;
  button.dataset.defaultLabel ??= button.textContent;
  button.textContent = text;
  button.dataset.state = state || '';
  if (revertMs) {
    setTimeout(() => {
      button.disabled = false;
      button.textContent = button.dataset.defaultLabel;
      button.dataset.state = '';
    }, revertMs);
  }
}

/**
 * The update button's click handler. Returns 'updating' | 'current' |
 * 'offline' | 'unsupported'. Status is shown on the button itself.
 */
export async function checkForUpdate(button) {
  if (!swSupported) { setLabel(button, tr('✕ Nicht unterstützt', '✕ Not supported'), 'error', 2500); return 'unsupported'; }
  if (button) button.disabled = true;
  setLabel(button, tr('⏳ Prüfe …', '⏳ Checking …'));
  try {
    const reg = await getRegistration();
    if (!reg) throw new Error('no-registration');

    // A version found earlier by the browser is already waiting.
    if (reg.waiting) { activate(reg.waiting); return 'updating'; }

    await withTimeout(reg.update(), 10_000);
    if (reg.waiting) { activate(reg.waiting); return 'updating'; }

    if (reg.installing) {
      setLabel(button, tr('⏳ Installiere …', '⏳ Installing …'));
      await waitForInstalled(reg.installing, 60_000);
      activate(reg.waiting || reg.active);
      return 'updating';
    }

    setLabel(button, tr('✓ Aktuell', '✓ Up to date'), 'current', 2500);
    return 'current';
  } catch (err) {
    console.warn('Update-Prüfung fehlgeschlagen:', err);
    setLabel(button, tr('✕ Offline', '✕ Offline'), 'error', 2500);
    return 'offline';
  }
}
