import { SECRETS } from './lib/config.js';
import { requestPersistence, storageInfo } from './lib/db.js';
import { getSecret, setSecret } from './lib/settings.js';
import { h, toast, formatBytes } from './lib/ui.js';
import { mountHeaderMenu } from './lib/header-menu.js';
import { registerServiceWorker, getRegistration, getVersion, checkForUpdate } from './lib/update.js';

registerServiceWorker();
mountHeaderMenu({ current: 'settings' });

const $ = id => document.getElementById(id);

// ── Secrets ─────────────────────────────────────────────────────────────────

$('secrets').append(...SECRETS.map(secret => {
  const input = h('input', {
    type: 'password', value: getSecret(secret.key), placeholder: secret.placeholder || '',
    autocomplete: 'off', spellcheck: false, class: 'grow',
  });
  const toggle = h('button', { type: 'button', class: 'btn btn-small', 'aria-label': 'Anzeigen' }, '👁');
  toggle.addEventListener('click', () => { input.type = input.type === 'password' ? 'text' : 'password'; });
  input.addEventListener('change', () => {
    const ok = setSecret(secret.key, input.value.trim());
    toast(ok ? 'Gespeichert (nur auf diesem Gerät).' : 'Konnte nicht gespeichert werden (privater Modus?).', { type: ok ? 'success' : 'error' });
  });
  return h('label', { class: 'field' },
    h('span', {}, secret.label),
    h('div', { class: 'row' }, input, toggle),
    secret.help && h('small', { class: 'muted' }, secret.help));
}));

// ── Storage ─────────────────────────────────────────────────────────────────

const badge = (ok, yes, no) => h('span', { class: `badge ${ok ? 'badge-ok' : 'badge-warn'}` }, ok ? yes : no);

async function showStorage() {
  const { persisted, usage, quota } = await storageInfo();
  $('storage-persisted').replaceChildren(badge(persisted, 'ja', 'nein'));
  $('storage-usage').textContent = quota ? `${formatBytes(usage)} von ${formatBytes(quota)}` : 'unbekannt';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  $('standalone').replaceChildren(badge(standalone, 'ja', 'nein – im Browser-Tab'));
}

$('btn-persist').addEventListener('click', async () => {
  const granted = await requestPersistence();
  toast(granted ? 'Speicher ist dauerhaft.' : 'Vom Browser abgelehnt – App zum Home-Bildschirm hinzufügen hilft meist.',
    { type: granted ? 'success' : 'info', timeout: 5000 });
  showStorage();
});

// ── App info ────────────────────────────────────────────────────────────────

async function showAppInfo() {
  $('app-version').textContent = (await getVersion()) || '–';
  const reg = await getRegistration();
  $('sw-state').textContent = !('serviceWorker' in navigator) ? 'nicht unterstützt'
    : !reg ? 'nicht registriert'
    : [reg.active && 'aktiv', reg.waiting && 'Update wartet', reg.installing && 'installiert gerade', navigator.serviceWorker.controller ? 'steuert diese Seite' : 'steuert diese Seite noch nicht']
      .filter(Boolean).join(' · ');
  $('cache-list').textContent = 'caches' in self ? (await caches.keys()).join(', ') || '–' : '–';
}

function showOnline() {
  $('online-state').textContent = navigator.onLine ? 'online (wird nur für Updates gebraucht)' : 'offline – alles funktioniert weiter';
}

$('btn-update-settings').addEventListener('click', e => checkForUpdate(e.currentTarget));
addEventListener('online', showOnline);
addEventListener('offline', showOnline);

showStorage();
showAppInfo();
showOnline();
