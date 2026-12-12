// Demo app "Einträge": a list of notes with optional file attachments,
// stored in IndexedDB. Replace with your own app — the parts worth keeping
// are the three calls at the top and the db.onChange() re-render.
import { db, requestPersistence } from './lib/db.js';
import { h, toast, confirmDialog, formatDateTime, formatBytes } from './lib/ui.js';
import { mountHeaderMenu } from './lib/header-menu.js';
import { registerServiceWorker } from './lib/update.js';

registerServiceWorker();
mountHeaderMenu({ current: 'start' });

const form = document.getElementById('entry-form');
const fileInput = document.getElementById('entry-file');
const fileName = document.getElementById('entry-file-name');
const list = document.getElementById('entry-list');
const empty = document.getElementById('empty');
const count = document.getElementById('entry-count');
const search = document.getElementById('search');
const editDialog = document.getElementById('edit-dialog');
const editForm = document.getElementById('edit-form');

let entries = [];
let objectUrls = [];

// Store a plain Blob (not the File) plus name/type/size: Blobs round-trip
// through IndexedDB and the ZIP export identically in every browser.
function toAttachment(file) {
  if (!file || !file.size) return null;
  return { name: file.name, type: file.type, size: file.size, blob: file.slice(0, file.size, file.type) };
}

async function load() {
  entries = await db.getAll('entries');
  render();
}

function render() {
  objectUrls.forEach(URL.revokeObjectURL);
  objectUrls = [];

  const q = search.value.trim().toLowerCase();
  const visible = entries
    .filter(e => !q || `${e.title}\n${e.text}`.toLowerCase().includes(q))
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

  list.replaceChildren(...visible.map(entryItem));
  count.textContent = entries.length ? `(${visible.length}${q ? ` von ${entries.length}` : ''})` : '';
  empty.hidden = entries.length > 0;
}

function attachmentView(att) {
  if (!att?.blob) return null;
  const url = URL.createObjectURL(att.blob);
  objectUrls.push(url);
  const link = h('a', { href: url, download: att.name }, `📎 ${att.name} (${formatBytes(att.size)})`);
  return h('div', { class: 'entry-attachment stack' },
    att.type.startsWith('image/') && h('img', { src: url, alt: att.name, loading: 'lazy' }),
    link);
}

function entryItem(entry) {
  return h('li', { class: 'card entry' },
    h('div', { class: 'entry-head' },
      h('span', { class: 'entry-title' }, entry.title),
      h('span', { class: 'entry-date', title: `angelegt ${formatDateTime(entry.createdAt)}` }, formatDateTime(entry.updatedAt))),
    entry.text && h('div', { class: 'entry-text' }, entry.text),
    attachmentView(entry.attachment),
    h('div', { class: 'entry-actions' },
      h('button', { type: 'button', class: 'btn btn-small', onclick: () => editEntry(entry) }, '✏️ Bearbeiten'),
      h('button', { type: 'button', class: 'btn btn-small', onclick: () => deleteEntry(entry) }, '🗑️ Löschen')),
  );
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = new FormData(form);
  const now = new Date().toISOString();
  await db.put('entries', {
    id: crypto.randomUUID(),
    title: data.get('title').trim(),
    text: data.get('text').trim(),
    attachment: toAttachment(data.get('file')),
    createdAt: now,
    updatedAt: now,
  });
  form.reset();
  fileName.textContent = '';
  // Ask once data exists: protects it from automatic eviction.
  requestPersistence();
  toast('Gespeichert.', { type: 'success', timeout: 1500 });
});

fileInput.addEventListener('change', () => {
  const f = fileInput.files[0];
  fileName.textContent = f ? `${f.name} (${formatBytes(f.size)})` : '';
});

function editEntry(entry) {
  editForm.reset();
  editForm.elements.title.value = entry.title;
  editForm.elements.text.value = entry.text || '';
  document.getElementById('remove-attachment-row').hidden = !entry.attachment;
  editDialog.returnValue = '';
  editDialog.showModal();
  editDialog.addEventListener('close', async () => {
    if (editDialog.returnValue !== 'save') return;
    const data = new FormData(editForm);
    const replacement = toAttachment(data.get('file'));
    await db.put('entries', {
      ...entry,
      title: data.get('title').trim(),
      text: data.get('text').trim(),
      attachment: replacement || (data.get('removeAttachment') ? null : entry.attachment),
      updatedAt: new Date().toISOString(),
    });
    toast('Gespeichert.', { type: 'success', timeout: 1500 });
  }, { once: true });
}

async function deleteEntry(entry) {
  const ok = await confirmDialog({
    title: 'Eintrag löschen?',
    body: h('div', {},
      h('p', {}, `„${entry.title}“ wird auf diesem Gerät gelöscht.`),
      h('p', { class: 'muted small' }, 'Ein Import löscht nie etwas: Hat ein anderes Gerät den Eintrag noch, kommt er beim nächsten Import von dort zurück.')),
    confirmLabel: 'Löschen',
    danger: true,
  });
  if (!ok) return;
  await db.delete('entries', entry.id);
}

search.addEventListener('input', render);

// Re-render after writes from this page, the ☰ import, or another tab.
db.onChange(load);
load().catch(err => {
  console.error(err);
  toast(`Daten konnten nicht geladen werden: ${err.message}`, { type: 'error', timeout: 8000 });
});
