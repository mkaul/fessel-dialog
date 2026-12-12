// Shared ☰ menu: navigation, data export/import/reset and the update
// button — identical on every page. Built on the native Popover API (top
// layer, light dismiss and Escape for free), with a small fallback for
// browsers without it (Safari < 17).
//
// Usage:  <nav id="app-menu"></nav>
//         mountHeaderMenu({ current: 'start', pageItems: [{ label, onClick }] });
import { PAGES } from './config.js';
import { h } from './ui.js';
import { checkForUpdate, getVersion, isUpdateWaiting } from './update.js';
import { exportBackup, importBackup, resetAll } from './backup.js';

const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;

export function mountHeaderMenu({ current, root = document.getElementById('app-menu'), pageItems = [] } = {}) {
  if (!root) return null;

  const item = (label, onClick, extra = {}) =>
    h('button', { type: 'button', class: 'menu-item', onclick: onClick, ...extra }, label);
  const section = (title, ...children) =>
    h('div', { class: 'menu-section' }, title && h('div', { class: 'menu-section-title' }, title), ...children);

  const version = h('span', { class: 'menu-version' });
  const updateButton = item('🔄 Nach Update suchen', e => checkForUpdate(e.currentTarget), {
    id: 'btn-update', 'data-keep-open': '',
    title: 'Die App läuft komplett offline aus dem Cache. Nur hier wird kurz online nach einer neuen Version gesucht.',
  });

  const panel = h('div', { id: 'app-menu-panel', class: 'menu-panel', popover: supportsPopover ? 'auto' : null },
    section('Seiten', ...PAGES.map(p =>
      h('a', { class: `menu-item${p.key === current ? ' is-current' : ''}`, href: p.href, 'aria-current': p.key === current ? 'page' : null }, p.label))),
    pageItems.length > 0 && section('Diese Seite', ...pageItems.map(p => item(p.label, p.onClick))),
    section('Daten',
      item('⬇️ Exportieren (ZIP)', e => exportBackup({ format: 'zip', button: e.currentTarget }),
        { title: 'Alle Daten inkl. Anhängen als ZIP – z.B. in iCloud Drive sichern, um sie auf einem anderen Gerät zu importieren.' }),
      item('⬇️ Exportieren (JSON)', e => exportBackup({ format: 'json', button: e.currentTarget }),
        { title: 'Wie ZIP, aber als einzelne, lesbare JSON-Datei (Anhänge als Base64).' }),
      item('⬆️ Importieren (ZIP/JSON) …', e => importBackup({ button: e.currentTarget }),
        { title: 'Gleicht eine Sicherung mit dem aktuellen Stand ab. Nichts wird gelöscht – Vorschau vor dem Übernehmen.' }),
    ),
    section('Gefahrenzone', item('🗑️ Alles zurücksetzen …', resetAll, { class: 'menu-item is-danger' })),
    section(null, h('div', { class: 'menu-info' }, version), updateButton),
  );

  const toggle = h('button', {
    type: 'button', class: 'menu-toggle', 'aria-label': 'Menü', 'aria-haspopup': 'true', 'aria-expanded': 'false',
  }, '☰');

  if (supportsPopover) {
    toggle.setAttribute('popovertarget', panel.id);
    panel.addEventListener('toggle', e => toggle.setAttribute('aria-expanded', String(e.newState === 'open')));
  } else {
    panel.hidden = true;
    const setOpen = open => { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); };
    toggle.addEventListener('click', e => { e.stopPropagation(); setOpen(panel.hidden); });
    document.addEventListener('click', e => { if (!panel.hidden && !root.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  const close = () => (supportsPopover ? panel.hidePopover() : (panel.hidden = true));
  // Close after choosing anything, so the menu doesn't sit over the file
  // picker or dialog that follows — except Update, whose status shows on
  // the button itself ("✓ Aktuell").
  panel.addEventListener('click', e => {
    const target = e.target.closest('a, button');
    if (target && !target.hasAttribute('data-keep-open')) close();
  });

  root.replaceChildren(toggle, panel);

  getVersion().then(v => { version.textContent = v ? `Version ${v}` : ''; });
  isUpdateWaiting().then(waiting => {
    if (waiting) updateButton.textContent = '⬆️ Update installieren (bereit)';
  });

  return { open: () => (supportsPopover ? panel.showPopover() : (panel.hidden = false)), close };
}
