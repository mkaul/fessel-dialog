// Tiny DOM/UI helpers built on native elements (<dialog>, aria-live) —
// no framework. Module top level has no side effects (importable in Node).

import { tr } from './i18n.js';

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null) continue;
    if (key === 'class') el.className = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2), value);
    else if (typeof value === 'boolean') {
      if (key in el) el[key] = value;
      else if (value) el.setAttribute(key, '');
    }
    else if (key in el && typeof value !== 'string') el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter(c => c != null && c !== false));
  return el;
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Local calendar date — toISOString() is UTC and shows "yesterday" shortly
// after midnight in timezones east of UTC.
export function todayIso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatBytes(n) {
  if (!n) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / 1024 ** i).toLocaleString(tr('de-DE', 'en-GB'), { maximumFractionDigits: i ? 1 : 0 })} ${units[i]}`;
}

// ── Toasts ──────────────────────────────────────────────────────────────────

export function toast(message, { type = 'info', timeout = 3500 } = {}) {
  let region = document.getElementById('toast-region');
  if (!region) {
    region = h('div', { id: 'toast-region', class: 'toast-region', role: 'status', 'aria-live': 'polite' });
    document.body.append(region);
  }
  const el = h('div', { class: `toast toast-${type}` }, message);
  region.append(el);
  setTimeout(() => { el.classList.add('toast-hide'); setTimeout(() => el.remove(), 300); }, timeout);
}

// ── Dialogs ─────────────────────────────────────────────────────────────────

/**
 * Modal confirm built on native <dialog>: focus trap, Escape and top layer
 * come for free. Resolves true (confirmed) or false (cancel/Escape/backdrop).
 *   body:          string or Node
 *   requirePhrase: confirm stays disabled until this exact text is typed
 *   setup({ dialog, confirmButton }): hook to wire custom body content
 */
export function confirmDialog({
  title, body = '', confirmLabel = 'OK', cancelLabel = tr('Abbrechen', 'Cancel'),
  danger = false, requirePhrase = null, setup = null, wide = false,
} = {}) {
  return new Promise(resolve => {
    const confirmButton = h('button', { type: 'submit', value: 'confirm', class: `btn ${danger ? 'btn-danger' : 'btn-primary'}` }, confirmLabel);
    const phraseInput = requirePhrase && h('input', { type: 'text', autocomplete: 'off', spellcheck: false, 'aria-label': tr('Bestätigung', 'Confirmation') });

    const dialog = h('dialog', { class: `dialog${danger ? ' dialog-danger' : ''}${wide ? ' dialog-wide' : ''}` },
      h('form', { method: 'dialog', class: 'dialog-inner' },
        h('h2', { class: 'dialog-title' }, title),
        h('div', { class: 'dialog-body' },
          typeof body === 'string' ? h('p', {}, body) : body,
          phraseInput && h('label', { class: 'field' },
            h('span', {}, tr(`Zum Bestätigen „${requirePhrase}“ eingeben:`, `Type “${requirePhrase}” to confirm:`)), phraseInput),
        ),
        h('div', { class: 'dialog-actions' },
          cancelLabel && h('button', { type: 'submit', value: 'cancel', class: 'btn', formnovalidate: true }, cancelLabel),
          confirmButton,
        ),
      ),
    );

    if (phraseInput) {
      const update = () => { confirmButton.disabled = phraseInput.value.trim() !== requirePhrase; };
      phraseInput.addEventListener('input', update);
      update();
    }
    // Click on the backdrop = the dialog element itself (content sits in
    // .dialog-inner, which fills the dialog).
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close('cancel'); });
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'confirm');
    });

    setup?.({ dialog, confirmButton });
    document.body.append(dialog);
    dialog.showModal();
    (phraseInput || confirmButton).focus();
  });
}

// Disables `button` and shows `label` while fn runs, then restores it.
export async function busy(button, label, fn) {
  if (!button) return fn();
  const original = button.textContent;
  button.disabled = true;
  button.textContent = label;
  try { return await fn(); }
  finally { button.disabled = false; button.textContent = original; }
}
