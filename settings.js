import { requestPersistence, storageInfo } from './lib/db.js';
import { getLang, setLang, getFeedbackMode, setFeedbackMode, applyStatic } from './lib/i18n.js';
import { h, toast, formatBytes } from './lib/ui.js';
import { mountHeaderMenu } from './lib/header-menu.js';
import { registerServiceWorker, getRegistration, getVersion, checkForUpdate } from './lib/update.js';

registerServiceWorker();
mountHeaderMenu({ current: 'settings', onLang: l => onLang(l) });

const $ = id => document.getElementById(id);

// ── Dialogue settings ───────────────────────────────────────────────────────

function initChoices() {
  const lang = getLang();
  document.querySelector(`input[name="lang"][value="${lang}"]`).checked = true;
  document.querySelector(`input[name="feedback"][value="${getFeedbackMode()}"]`).checked = true;
}
document.getElementById('lang-choice').addEventListener('change', e => {
  setLang(e.target.value);
  applyStatic(document, e.target.value);
  mountHeaderMenu({ current: 'settings', onLang: onLang });
  toast(e.target.value === 'en' ? 'Language: English' : 'Sprache: Deutsch', { type: 'success', timeout: 1500 });
});
document.getElementById('feedback-choice').addEventListener('change', e => {
  setFeedbackMode(e.target.value);
  toast(getLang() === 'en' ? 'Saved.' : 'Gespeichert.', { type: 'success', timeout: 1500 });
});
function onLang(l) { applyStatic(document, l); initChoices(); }
applyStatic(document, getLang());
initChoices();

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
