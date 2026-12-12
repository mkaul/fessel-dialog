import { requestPersistence, storageInfo } from './lib/db.js';
import { getLang, setLang, getFeedbackMode, setFeedbackMode, applyStatic, tr } from './lib/i18n.js';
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
function onLang(l) { applyStatic(document, l); initChoices(); showStorage(); showAppInfo(); showOnline(); }
applyStatic(document, getLang());
initChoices();

// ── Storage ─────────────────────────────────────────────────────────────────

const badge = (ok, yes, no) => h('span', { class: `badge ${ok ? 'badge-ok' : 'badge-warn'}` }, ok ? yes : no);

async function showStorage() {
  const { persisted, usage, quota } = await storageInfo();
  $('storage-persisted').replaceChildren(badge(persisted, tr('ja', 'yes'), tr('nein', 'no')));
  $('storage-usage').textContent = quota ? `${formatBytes(usage)} ${tr('von', 'of')} ${formatBytes(quota)}` : tr('unbekannt', 'unknown');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  $('standalone').replaceChildren(badge(standalone, tr('ja', 'yes'), tr('nein – im Browser-Tab', 'no – in a browser tab')));
}

$('btn-persist').addEventListener('click', async () => {
  const granted = await requestPersistence();
  toast(granted ? tr('Speicher ist dauerhaft.', 'Storage is persistent.') : tr('Vom Browser abgelehnt – App zum Home-Bildschirm hinzufügen hilft meist.', 'Declined by the browser – adding the app to the home screen usually helps.'),
    { type: granted ? 'success' : 'info', timeout: 5000 });
  showStorage();
});

// ── App info ────────────────────────────────────────────────────────────────

async function showAppInfo() {
  $('app-version').textContent = (await getVersion()) || '–';
  const reg = await getRegistration();
  $('sw-state').textContent = !('serviceWorker' in navigator) ? tr('nicht unterstützt', 'not supported')
    : !reg ? tr('nicht registriert', 'not registered')
    : [reg.active && tr('aktiv', 'active'), reg.waiting && tr('Update wartet', 'update waiting'), reg.installing && tr('installiert gerade', 'installing'), navigator.serviceWorker.controller ? tr('steuert diese Seite', 'controls this page') : tr('steuert diese Seite noch nicht', 'does not control this page yet')]
      .filter(Boolean).join(' · ');
  $('cache-list').textContent = 'caches' in self ? (await caches.keys()).join(', ') || '–' : '–';
}

function showOnline() {
  $('online-state').textContent = navigator.onLine ? tr('online (wird nur für Updates gebraucht)', 'online (only needed for updates)') : tr('offline – alles funktioniert weiter', 'offline – everything keeps working');
}

$('btn-update-settings').addEventListener('click', e => checkForUpdate(e.currentTarget));
addEventListener('online', showOnline);
addEventListener('offline', showOnline);

showStorage();
showAppInfo();
showOnline();
