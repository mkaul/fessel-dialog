// Export / import / reset — the server-free sync between devices:
//   Device A: ☰ → Export (ZIP) → share sheet → "In Dateien sichern" → iCloud Drive
//   Device B: ☰ → Import → pick that file → review diff → apply
// Import always MERGES (see merge.js) and never deletes, so exporting and
// importing in either direction, any number of times, is safe.
//
// Backup format: one JSON envelope
//   { format, schemaVersion, app, appVersion, exportedAt, stores: { name: [records] } }
// In a ZIP it is data.json and every Blob inside a record is stored as its
// own file under blobs/, referenced as { "$blob": { path, type, size } }.
// In a plain JSON export the Blob is inlined as { "$blob": { base64, type, size } }.
//
// Files are recognised by CONTENT (ZIP magic bytes / the envelope's
// `format` field), never by file name or extension — an archive re-zipped
// by Finder (with an extra folder level, __MACOSX/, .DS_Store) still works.
import { APP_NAME, STORES, SCHEMA_VERSION, BACKUP_FORMAT, migrateBackup } from './config.js';
import { db as defaultDb, requestPersistence } from './db.js';
import { zip, unzip, isZip, isJunkEntry } from './zip.js';
import { planStoreMerge } from './merge.js';
import { saveFile, pickFile } from './files.js';
import { settings } from './settings.js';
import { h, toast, confirmDialog, busy, todayIso } from './ui.js';
import { getVersion } from './update.js';

// ── Pure-ish building blocks (testable without UI) ──────────────────────────

export async function collectBackup(db = defaultDb, { appVersion = '' } = {}) {
  const stores = {};
  for (const [name, def] of Object.entries(STORES)) {
    if (def.backup) stores[name] = await db.getAll(name);
  }
  return {
    format: BACKUP_FORMAT,
    schemaVersion: SCHEMA_VERSION,
    app: APP_NAME,
    appVersion,
    exportedAt: new Date().toISOString(),
    stores,
  };
}

// Deep-maps every Blob inside plain objects/arrays through `fn` (sequential,
// so blob numbering is deterministic).
async function mapBlobs(value, fn) {
  if (typeof Blob !== 'undefined' && value instanceof Blob) return fn(value);
  if (Array.isArray(value)) {
    const out = [];
    for (const v of value) out.push(await mapBlobs(v, fn));
    return out;
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    if (value.$blob && Object.keys(value).length === 1) return fn(value);
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = await mapBlobs(v, fn);
    return out;
  }
  return value;
}

const EXT_BY_TYPE = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic', 'application/pdf': '.pdf', 'text/plain': '.txt', 'application/json': '.json' };

function blobFileName(blob, n) {
  const base = blob.name ? blob.name.replace(/[^\w.\-äöüÄÖÜß ]+/g, '_').slice(-80) : `blob${EXT_BY_TYPE[blob.type] || ''}`;
  return `blobs/${String(n).padStart(4, '0')}-${base}`;
}

function bytesToBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function base64ToBytes(b64) {
  const s = atob(b64);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

export async function backupToZip(envelope) {
  const files = [];
  let n = 0;
  const stores = await mapBlobs(envelope.stores, blob => {
    if (!(blob instanceof Blob)) return blob;
    const path = blobFileName(blob, ++n);
    files.push({ name: path, data: blob });
    return { $blob: { path, type: blob.type, size: blob.size } };
  });
  files.unshift({ name: 'data.json', data: JSON.stringify({ ...envelope, stores }, null, 2) });
  return zip(files);
}

export async function backupToJson(envelope) {
  const stores = await mapBlobs(envelope.stores, async blob => {
    if (!(blob instanceof Blob)) return blob;
    return { $blob: { type: blob.type, size: blob.size, base64: bytesToBase64(new Uint8Array(await blob.arrayBuffer())) } };
  });
  return new Blob([JSON.stringify({ ...envelope, stores }, null, 2)], { type: 'application/json' });
}

function parseJson(bytes) {
  return JSON.parse(new TextDecoder('utf-8').decode(bytes).replace(/^﻿/, ''));
}

function isEnvelope(obj) {
  return obj && typeof obj === 'object' && obj.stores && typeof obj.stores === 'object' && typeof obj.format === 'string';
}

function checkEnvelope(obj) {
  if (obj.format !== BACKUP_FORMAT) {
    throw new Error(`Diese Datei ist eine Sicherung von „${obj.app || obj.format}“, nicht von ${APP_NAME}.`);
  }
  if (obj.schemaVersion > SCHEMA_VERSION) {
    throw new Error('Diese Sicherung stammt von einer neueren App-Version. Bitte zuerst die App aktualisieren (☰ → Update).');
  }
  return migrateBackup(obj);
}

/** File|Blob (ZIP or JSON) → envelope with Blobs restored. */
export async function readBackupFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());

  if (isZip(bytes)) {
    const entries = (await unzip(bytes)).filter(e => !isJunkEntry(e.name));
    const byPath = new Map(entries.map(e => [e.name, e]));
    let envelope = null;
    let base = '';
    let foreign = null;
    for (const e of entries) {
      if (!/\.json$/i.test(e.name)) continue;
      let obj;
      try { obj = parseJson(e.bytes); } catch { continue; }
      if (!isEnvelope(obj)) continue;
      if (obj.format !== BACKUP_FORMAT) { foreign ??= obj; continue; }
      envelope = obj;
      // Finder / Files re-zipping adds a folder level: resolve blob paths
      // relative to wherever data.json actually sits.
      base = e.name.includes('/') ? e.name.slice(0, e.name.lastIndexOf('/') + 1) : '';
      break;
    }
    if (!envelope && foreign) checkEnvelope(foreign); // throws a helpful message
    if (!envelope) throw new Error(`Die ZIP-Datei enthält keine Sicherung von ${APP_NAME}.`);
    envelope = checkEnvelope(envelope);
    envelope.stores = await mapBlobs(envelope.stores, ref => {
      const { path, type } = ref.$blob;
      const entry = byPath.get(base + path);
      if (!entry) throw new Error(`Anhang „${path}“ fehlt in der ZIP-Datei.`);
      return new Blob([entry.bytes], { type: type || '' });
    });
    return envelope;
  }

  let obj;
  try { obj = parseJson(bytes); }
  catch { throw new Error('Die Datei ist weder eine ZIP- noch eine JSON-Sicherung.'); }
  if (!isEnvelope(obj)) throw new Error(`Die JSON-Datei ist keine Sicherung von ${APP_NAME}.`);
  const envelope = checkEnvelope(obj);
  envelope.stores = await mapBlobs(envelope.stores, ref => {
    const { base64, type } = ref.$blob;
    if (typeof base64 !== 'string') throw new Error('Anhang ohne Inhalt in der JSON-Datei.');
    return new Blob([base64ToBytes(base64)], { type: type || '' });
  });
  return envelope;
}

/**
 * Compares the envelope against the database. Returns sections:
 *   [{ store, title, items: [{ kind: 'add'|'change', key, record, label, detail, checked }], unchanged }]
 */
export async function planImport(envelope, db = defaultDb) {
  const sections = [];
  for (const [store, def] of Object.entries(STORES)) {
    if (!def.backup || !Array.isArray(envelope.stores[store])) continue;
    const local = await db.getAll(store);
    const { adds, changes, unchanged } = planStoreMerge(local, envelope.stores[store], { keyPath: def.keyPath });
    const label = def.label || (r => String(r[def.keyPath]));
    const names = fields => fields.map(f => def.fields?.[f] || f).join(', ');
    sections.push({
      store,
      title: def.title || store,
      unchanged,
      items: [
        ...adds.map(a => ({ kind: 'add', key: a.key, record: a.record, label: label(a.record), detail: 'neu', checked: true })),
        ...changes.map(c => ({
          kind: 'change', key: c.key, record: c.record, label: label(c.record),
          detail: [
            c.filled.length && `ergänzt: ${names(c.filled)}`,
            c.updated.length && `geändert: ${names(c.updated)}`,
            c.localNewer && c.updated.length && 'lokal neuer – nicht vorausgewählt',
          ].filter(Boolean).join(' · '),
          checked: !(c.localNewer && c.updated.length),
        })),
      ],
    });
  }
  return sections;
}

/** Writes all checked items. Returns the number of records written. */
export async function applyImport(sections, db = defaultDb) {
  let written = 0;
  for (const s of sections) {
    const records = s.items.filter(i => i.checked).map(i => i.record);
    if (records.length) await db.putMany(s.store, records);
    written += records.length;
  }
  return written;
}

// ── Interactive flows (wired to the ☰ menu) ─────────────────────────────────

export async function exportBackup({ format = 'zip', button = null } = {}) {
  try {
    await busy(button, '⏳ Sammle Daten …', async () => {
      const envelope = await collectBackup(defaultDb, { appVersion: await getVersion() });
      const total = Object.values(envelope.stores).reduce((n, records) => n + records.length, 0);
      if (total === 0) { toast('Keine Daten zum Exportieren vorhanden.'); return; }
      const blob = format === 'json' ? await backupToJson(envelope) : await backupToZip(envelope);
      const result = await saveFile(blob, `${BACKUP_FORMAT}-${todayIso()}.${format}`);
      if (result !== 'cancelled') toast(`${total} Datensätze exportiert.`, { type: 'success' });
    });
  } catch (err) {
    console.error(err);
    toast(`Export fehlgeschlagen: ${err.message}`, { type: 'error', timeout: 6000 });
  }
}

function previewBody(sections) {
  const totalItems = sections.reduce((n, s) => n + s.items.length, 0);
  if (totalItems === 0) return h('p', { class: 'muted' }, 'Keine Unterschiede zum aktuellen Stand – alles ist bereits vorhanden.');
  return h('div', { class: 'import-preview' },
    h('p', { class: 'muted' }, 'Nichts wird gelöscht – nur ergänzt oder aktualisiert. Einzelne Zeilen lassen sich abwählen.'),
    ...sections.filter(s => s.items.length).map(s =>
      h('section', {},
        h('h3', {}, `${s.title} `, h('span', { class: 'muted' }, `(${s.items.length}, ${s.unchanged} unverändert)`)),
        h('ul', {}, ...s.items.map(item =>
          h('li', {},
            h('label', { class: `check check-${item.kind}` },
              h('input', { type: 'checkbox', checked: item.checked, onchange: e => { item.checked = e.target.checked; } }),
              h('span', {}, h('strong', {}, item.kind === 'add' ? '+ ' : '~ '), item.label,
                h('small', { class: 'muted' }, ` – ${item.detail}`)),
            ),
          ),
        )),
      ),
    ),
  );
}

// `file` skips the picker (drag & drop, tests).
export async function importBackup({ button = null, file = null } = {}) {
  file ??= await pickFile({ accept: '.zip,.json,application/zip,application/json' });
  if (!file) return;
  try {
    const sections = await busy(button, '⏳ Lese Sicherung …', async () => planImport(await readBackupFile(file)));
    const all = sections.flatMap(s => s.items);
    const countChecked = () => all.filter(i => i.checked).length;

    const confirmed = await confirmDialog({
      title: `Import-Vorschau: ${file.name}`,
      body: previewBody(sections),
      confirmLabel: all.length ? `Übernehmen (${countChecked()})` : 'Schließen',
      cancelLabel: all.length ? 'Abbrechen' : null,
      wide: true,
      setup: ({ dialog, confirmButton }) => {
        dialog.addEventListener('change', () => {
          const n = countChecked();
          confirmButton.textContent = `Übernehmen (${n})`;
          confirmButton.disabled = n === 0;
        });
      },
    });
    if (!confirmed || countChecked() === 0) return;

    const written = await busy(button, '⏳ Übernehme …', () => applyImport(sections));
    requestPersistence();
    toast(`${written} Datensätze übernommen.`, { type: 'success' });
  } catch (err) {
    console.error(err);
    toast(`Import fehlgeschlagen: ${err.message}`, { type: 'error', timeout: 8000 });
  }
}

const RESET_PHRASE = 'LÖSCHEN';

export async function resetAll() {
  try {
    const lines = [];
    for (const [store, def] of Object.entries(STORES)) {
      const n = await defaultDb.count(store);
      if (n) lines.push(`${def.title || store}: ${n} Datensätze`);
    }
    const settingCount = settings.keys().length;
    if (settingCount) lines.push(`${settingCount} Einstellungen/Schlüssel auf diesem Gerät (inkl. API-Schlüssel)`);

    const confirmed = await confirmDialog({
      title: '⚠️ Alles zurücksetzen',
      body: h('div', {},
        h('p', {}, 'Löscht unwiderruflich alle Daten dieser App auf diesem Gerät. Vorher am besten exportieren.'),
        lines.length ? h('ul', {}, ...lines.map(l => h('li', {}, l))) : h('p', { class: 'muted' }, 'Es sind keine Daten vorhanden.'),
      ),
      confirmLabel: 'Endgültig löschen',
      danger: true,
      requirePhrase: RESET_PHRASE,
    });
    if (!confirmed) return;

    await defaultDb.destroy();
    settings.clear();
    location.reload();
  } catch (err) {
    console.error(err);
    toast(`Zurücksetzen fehlgeschlagen: ${err.message}`, { type: 'error', timeout: 8000 });
  }
}
