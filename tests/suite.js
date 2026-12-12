// Test definitions shared by tests/run-node.mjs (env 'any' only) and the
// in-browser self-test tests/index.html (all tests).
// Add tests for your own app logic here — keep pure logic Node-testable.
import { crc32, zip, unzip, isZip, isJunkEntry } from '../lib/zip.js';
import { planStoreMerge, sameValue } from '../lib/merge.js';
import { collectBackup, backupToZip, backupToJson, readBackupFile, planImport, applyImport } from '../lib/backup.js';
import { BACKUP_FORMAT, STORES } from '../lib/config.js';
import { encodePng, pngInfo, drawDefaultIcon } from '../tools/png.js';

// Archive written by macOS `zip -r` — folder entry, UTF-8 name "grüße.txt",
// one DEFLATE and one STORED entry.
const FIXTURE_ZIP = 'UEsDBAoAAAAAAGJcTF0AAAAAAAAAAAAAAAAHAAAAb3JkbmVyL1BLAwQUAAAACABiXExdUSBJZiAAAADgAQAAEgAAAG9yZG5lci9ncsO8w59lLnR4dPNIzMnJVwhPzSlReNQwWcG96PCew/NTFbk8RsWHhTgAUEsDBAoAAAAAAGJcTF2DFtyMAQAAAAEAAAAMAAAAb3JkbmVyL2EudHh0eFBLAQIeAwoAAAAAAGJcTF0AAAAAAAAAAAAAAAAHAAAAAAAAAAAAEADtQQAAAABvcmRuZXIvUEsBAh4DFAAAAAgAYlxMXVEgSWYgAAAA4AEAABIAAAAAAAAAAQAAAKSBJQAAAG9yZG5lci9ncsO8w59lLnR4dFBLAQIeAwoAAAAAAGJcTF2DFtyMAQAAAAEAAAAMAAAAAAAAAAEAAACkgXUAAABvcmRuZXIvYS50eHRQSwUGAAAAAAMAAwCvAAAAoAAAAAAA';

const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const text = bytes => new TextDecoder().decode(bytes);

export const assert = {
  ok(cond, msg = 'erwartet: wahr') { if (!cond) throw new Error(msg); },
  equal(actual, expected, msg = '') {
    if (actual !== expected) throw new Error(`${msg} erwartet ${JSON.stringify(expected)}, bekommen ${JSON.stringify(actual)}`.trim());
  },
  deepEqual(actual, expected, msg = '') {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${msg} erwartet ${JSON.stringify(expected)}, bekommen ${JSON.stringify(actual)}`.trim());
  },
  async rejects(fn, pattern) {
    try { await fn(); } catch (err) {
      if (pattern && !pattern.test(err.message)) throw new Error(`falsche Fehlermeldung: ${err.message}`);
      return;
    }
    throw new Error('erwartet: Fehler');
  },
};

// In-memory stand-in for lib/db.js (same API subset backup.js uses).
export function memoryDb(initial = {}) {
  const stores = new Map(Object.keys(STORES).map(s => [s, new Map()]));
  for (const [store, records] of Object.entries(initial)) {
    for (const r of records) stores.get(store).set(r[STORES[store].keyPath], r);
  }
  return {
    async getAll(store) { return [...stores.get(store).values()]; },
    async count(store) { return stores.get(store).size; },
    async putMany(store, records) { for (const r of records) stores.get(store).set(r[STORES[store].keyPath], r); },
  };
}

const entry = (id, fields = {}) => ({ id, title: `Eintrag ${id}`, text: '', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', ...fields });

export const tests = [
  // ── ZIP ──────────────────────────────────────────────────────────────────
  { name: 'crc32: Standard-Prüfwert', async run() {
    assert.equal(crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
  } },

  { name: 'zip → unzip: Text, Umlaute, Binär, leer, groß (deflate)', async run() {
    const binary = Uint8Array.from({ length: 300 }, (_, i) => (i * 37) & 255);
    const big = 'Wiederholung '.repeat(2000);
    const blob = await zip([
      { name: 'data.json', data: '{"a":1}' },
      { name: 'Ordner/Grüße äöü ß.txt', data: 'Umlaute: äöüÄÖÜß €' },
      { name: 'bin/x.bin', data: binary },
      { name: 'leer.txt', data: '' },
      { name: 'gross.txt', data: big },
    ]);
    assert.equal(blob.type, 'application/zip');
    const bytes = new Uint8Array(await blob.arrayBuffer());
    assert.ok(isZip(bytes), 'Magic Bytes');
    assert.ok(bytes.length < big.length / 5, 'großer Text wurde komprimiert');
    const files = await unzip(blob);
    assert.deepEqual(files.map(f => f.name), ['data.json', 'Ordner/Grüße äöü ß.txt', 'bin/x.bin', 'leer.txt', 'gross.txt']);
    assert.equal(text(files[1].bytes), 'Umlaute: äöüÄÖÜß €');
    assert.deepEqual([...files[2].bytes], [...binary]);
    assert.equal(files[3].bytes.length, 0);
    assert.equal(text(files[4].bytes), big);
  } },

  { name: 'unzip: Archiv von macOS `zip` (Ordner, UTF-8, deflate+stored)', async run() {
    const files = await unzip(b64(FIXTURE_ZIP));
    assert.deepEqual(files.map(f => f.name.normalize('NFC')), ['ordner/grüße.txt', 'ordner/a.txt']);
    assert.equal(text(files[0].bytes), 'Hallo Welt – Grüße!\n'.repeat(20));
    assert.equal(text(files[1].bytes), 'x');
  } },

  { name: 'unzip: beschädigte / abgeschnittene Datei wird erkannt', async run() {
    const bytes = new Uint8Array(await (await zip([{ name: 'a.txt', data: 'Hallo Welt, Hallo Welt' }], { compress: false })).arrayBuffer());
    const corrupt = bytes.slice();
    corrupt[35] ^= 0xFF; // inside the payload
    await assert.rejects(() => unzip(corrupt), /Prüfsumme/);
    await assert.rejects(() => unzip(bytes.slice(0, bytes.length - 30)), /ZIP/);
    await assert.rejects(() => unzip(new TextEncoder().encode('kein zip')), /ZIP/);
  } },

  { name: 'isJunkEntry: macOS-Metadaten', async run() {
    assert.ok(isJunkEntry('__MACOSX/x/._data.json'));
    assert.ok(isJunkEntry('ordner/.DS_Store'));
    assert.ok(isJunkEntry('ordner/._data.json'));
    assert.ok(!isJunkEntry('ordner/data.json'));
  } },

  // ── Merge ────────────────────────────────────────────────────────────────
  { name: 'merge: neu / ergänzen / ändern / nie leeren', async run() {
    const local = [entry('a', { text: 'lokal' }), entry('b', { text: '' }), entry('c', { title: 'C', text: 'bleibt' })];
    const imported = [
      entry('a', { text: 'importiert', updatedAt: '2026-02-01T00:00:00.000Z' }),
      entry('b', { text: 'ergänzt' }),
      entry('c', { title: 'C', text: '' }),             // blank → never blanks local
      entry('d', { text: 'neu' }),
    ];
    const { adds, changes, unchanged } = planStoreMerge(local, imported, { keyPath: 'id' });
    assert.deepEqual(adds.map(a => a.key), ['d']);
    assert.deepEqual(changes.map(c => [c.key, c.filled, c.updated]), [['a', [], ['text']], ['b', ['text'], []]]);
    assert.equal(unchanged, 1);
    assert.equal(changes[0].record.text, 'importiert');
    assert.equal(changes[0].record.updatedAt, '2026-02-01T00:00:00.000Z');
    assert.equal(changes[0].localNewer, false);
  } },

  { name: 'merge: lokal neuer wird erkannt', async run() {
    const local = [entry('a', { text: 'neu', updatedAt: '2026-03-01T00:00:00.000Z' })];
    const imported = [entry('a', { text: 'alt', updatedAt: '2026-01-01T00:00:00.000Z' })];
    const [change] = planStoreMerge(local, imported, { keyPath: 'id' }).changes;
    assert.ok(change.localNewer);
    assert.equal(change.record.updatedAt, '2026-03-01T00:00:00.000Z', 'Zeitstempel bleibt der neuere');
  } },

  { name: 'merge: idempotent (zweiter Durchlauf ohne Änderungen)', async run() {
    const local = [entry('a', { text: 'x' })];
    const imported = [entry('a', { text: 'y', updatedAt: '2026-05-01T00:00:00.000Z' }), entry('b')];
    const plan = planStoreMerge(local, imported, { keyPath: 'id' });
    const after = [...plan.adds, ...plan.changes].map(i => i.record);
    const again = planStoreMerge(after, imported, { keyPath: 'id' });
    assert.equal(again.adds.length + again.changes.length, 0);
  } },

  { name: 'sameValue: Objekte, Arrays, Blobs', async run() {
    assert.ok(sameValue({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }));
    assert.ok(!sameValue({ a: 1 }, { a: 1, b: 2 }));
    assert.ok(!sameValue([1], { 0: 1 }));
    assert.ok(sameValue(new Blob(['abc'], { type: 'text/plain' }), new Blob(['xyz'], { type: 'text/plain' })));
    assert.ok(!sameValue(new Blob(['abc']), new Blob(['abcd'])));
  } },

  // ── Backup ───────────────────────────────────────────────────────────────
  { name: 'Backup: ZIP-Rundreise mit Anhang', async run() {
    const png = new Blob([new Uint8Array([137, 80, 78, 71, 1, 2, 3])], { type: 'image/png' });
    const source = memoryDb({ entries: [entry('a', { attachment: { name: 'bild.png', type: 'image/png', size: png.size, blob: png } }), entry('b')] });
    const envelope = await collectBackup(source, { appVersion: '9.9.9' });
    assert.equal(envelope.format, BACKUP_FORMAT);
    const file = new File([await backupToZip(envelope)], 'backup.zip');

    const restored = await readBackupFile(file);
    const target = memoryDb();
    const sections = await planImport(restored, target);
    assert.equal(sections[0].items.length, 2);
    assert.equal(await applyImport(sections, target), 2);

    const [a] = (await target.getAll('entries')).filter(r => r.id === 'a');
    assert.ok(a.attachment.blob instanceof Blob, 'Anhang ist wieder ein Blob');
    assert.equal(a.attachment.blob.type, 'image/png');
    assert.deepEqual([...new Uint8Array(await a.attachment.blob.arrayBuffer())], [137, 80, 78, 71, 1, 2, 3]);

    const again = await planImport(await readBackupFile(file), target);
    assert.equal(again[0].items.length, 0, 'zweiter Import ändert nichts');
  } },

  { name: 'Backup: JSON-Rundreise (Anhang als Base64)', async run() {
    const blob = new Blob(['Anhang äöü'], { type: 'text/plain' });
    const source = memoryDb({ entries: [entry('a', { attachment: { name: 'a.txt', type: 'text/plain', size: blob.size, blob } })] });
    const json = await backupToJson(await collectBackup(source));
    const parsed = JSON.parse(await json.text());
    assert.equal(typeof parsed.stores.entries[0].attachment.blob.$blob.base64, 'string');
    const restored = await readBackupFile(new File([json], 'x.json'));
    assert.equal(await restored.stores.entries[0].attachment.blob.text(), 'Anhang äöü');
  } },

  { name: 'Backup: von Finder neu gezippt (Unterordner + __MACOSX)', async run() {
    const blob = new Blob(['xyz'], { type: 'text/plain' });
    const original = await backupToZip(await collectBackup(memoryDb({ entries: [entry('a', { attachment: { name: 'a.txt', type: 'text/plain', size: 3, blob } })] })));
    const rezipped = await zip([
      ...(await unzip(original)).map(f => ({ name: `Sicherung/${f.name}`, data: f.bytes })),
      { name: '__MACOSX/Sicherung/._data.json', data: 'junk' },
      { name: 'Sicherung/.DS_Store', data: 'junk' },
    ]);
    const restored = await readBackupFile(new File([rezipped], 'Sicherung.zip'));
    assert.equal(await restored.stores.entries[0].attachment.blob.text(), 'xyz');
  } },

  { name: 'Backup: fremde, neuere und kaputte Dateien werden abgelehnt', async run() {
    const foreign = new File([JSON.stringify({ format: 'andere-app-backup', app: 'Andere App', schemaVersion: 1, stores: {} })], 'x.json');
    await assert.rejects(() => readBackupFile(foreign), /Andere App/);
    const newer = new File([JSON.stringify({ format: BACKUP_FORMAT, schemaVersion: 999, stores: {} })], 'x.json');
    await assert.rejects(() => readBackupFile(newer), /neueren App-Version/);
    await assert.rejects(() => readBackupFile(new File(['kaputt'], 'x.json')), /weder/);
  } },

  // ── Icons ────────────────────────────────────────────────────────────────
  { name: 'PNG-Encoder: gültiges RGB-PNG ohne Alpha', async run() {
    const png = await encodePng(16, 16, drawDefaultIcon(16));
    const info = pngInfo(png);
    assert.deepEqual([info.width, info.height, info.hasAlpha], [16, 16, false]);
  } },

  // ── Browser only ─────────────────────────────────────────────────────────
  { name: 'PNG-Encoder: Browser kann das Bild dekodieren', env: 'browser', async run() {
    const png = await encodePng(8, 8, drawDefaultIcon(8));
    const bitmap = await createImageBitmap(new Blob([png], { type: 'image/png' }));
    assert.deepEqual([bitmap.width, bitmap.height], [8, 8]);
  } },

  { name: 'IndexedDB: CRUD, Blobs, Änderungs-Events, Löschen', env: 'browser', async run() {
    const { createDb } = await import('../lib/db.js');
    const testDb = createDb({ name: `${BACKUP_FORMAT}-selftest` });
    await testDb.destroy().catch(() => {});
    const events = [];
    testDb.onChange(e => events.push(e.store));
    const blob = new Blob(['inhalt'], { type: 'text/plain' });
    await testDb.put('entries', entry('a', { attachment: { name: 'x.txt', type: 'text/plain', size: 6, blob } }));
    await testDb.putMany('entries', [entry('b'), entry('c')]);
    assert.equal(await testDb.count('entries'), 3);
    const a = await testDb.get('entries', 'a');
    assert.equal(await a.attachment.blob.text(), 'inhalt');
    await testDb.delete('entries', 'b');
    assert.deepEqual((await testDb.getAll('entries')).map(r => r.id).sort(), ['a', 'c']);
    assert.deepEqual(events, ['entries', 'entries', 'entries']);

    // Full backup round trip against real IndexedDB.
    const zipBlob = await backupToZip(await collectBackup(testDb));
    await testDb.clear('entries');
    const sections = await planImport(await readBackupFile(new File([zipBlob], 'b.zip')), testDb);
    await applyImport(sections, testDb);
    assert.equal(await (await testDb.get('entries', 'a')).attachment.blob.text(), 'inhalt');

    await testDb.destroy();
  } },

  { name: 'localStorage: Präfix, Secrets nicht im Backup', env: 'browser', async run() {
    const { settings, getSecret, setSecret } = await import('../lib/settings.js');
    const before = getSecret('selftest');
    setSecret('selftest', 'sk-geheim');
    assert.equal(getSecret('selftest'), 'sk-geheim');
    assert.ok(settings.keys().includes('secret:selftest'));
    const json = await backupToJson(await collectBackup(memoryDb()));
    assert.ok(!(await json.text()).includes('sk-geheim'), 'Secret darf nicht im Export stehen');
    setSecret('selftest', before);
    assert.ok(!settings.keys().includes('secret:selftest'));
  } },

  { name: 'Service Worker: registriert, Version = manifest.json', env: 'browser', async run() {
    if (!('serviceWorker' in navigator)) throw new Error('Service Worker nicht unterstützt');
    const { registerServiceWorker, getVersion } = await import('../lib/update.js');
    const reg = await registerServiceWorker();
    assert.ok(reg, 'Registrierung');
    await navigator.serviceWorker.ready;
    const manifest = await (await fetch('../manifest.json', { cache: 'no-store' })).json();
    assert.equal(await getVersion(), manifest.version);
  } },
];

export async function runTests({ env = 'any', onResult = () => {} } = {}) {
  const results = [];
  for (const t of tests) {
    if (t.env === 'browser' && env !== 'browser') continue;
    const start = performance.now();
    try { await t.run(); results.push({ name: t.name, ok: true, ms: performance.now() - start }); }
    catch (err) { results.push({ name: t.name, ok: false, error: err?.message || String(err), ms: performance.now() - start }); }
    onResult(results.at(-1));
  }
  return results;
}
