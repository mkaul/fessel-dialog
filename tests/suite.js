// Test definitions shared by tests/run-node.mjs (env 'any' only) and the
// in-browser self-test tests/index.html (all tests).
// Add tests for your own app logic here — keep pure logic Node-testable.
import { crc32, zip, unzip, isZip, isJunkEntry } from '../lib/zip.js';
import { planStoreMerge, sameValue } from '../lib/merge.js';
import { collectBackup, backupToZip, backupToJson, readBackupFile, planImport, applyImport } from '../lib/backup.js';
import { BACKUP_FORMAT, STORES } from '../lib/config.js';
import { encodePng, pngInfo, drawDefaultIcon } from '../tools/png.js';
import dialog from '../data/dialog.js';
import { newState, choose, viewNode, validateDialog, summarize, undo, replay, evalCond, MAX_VISITS } from '../lib/engine.js';
import { refURL, parseRich, parseInline, nearMissURL } from '../lib/richtext.js';
import { tr, loc } from '../lib/i18n.js';

// Walk the dialogue choosing answers with `pick(view, state)` until the end.
function walk(pick, { maxSteps = 400, lang = 'de' } = {}) {
  let s = newState(dialog);
  const seen = [];
  for (let i = 0; i < maxSteps && !s.finished; i++) {
    const v = viewNode(dialog, s, lang);
    seen.push(v);
    const opt = v.kind === 'question' ? pick(v, s) : 'next';
    s = choose(dialog, s, opt, `2026-12-12T10:${String(i % 60).padStart(2, '0')}:00.000Z`, lang).state;
  }
  return { state: s, seen };
}
const rightOf = id => dialog.nodes[id].options.find(o => o.verdict === 'right' || o.verdict === 'open').id;

// Deterministic PRNG for the random walks (mulberry32).
function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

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
    const source = memoryDb({ sessions: [entry('a', { attachment: { name: 'bild.png', type: 'image/png', size: png.size, blob: png } }), entry('b')] });
    const envelope = await collectBackup(source, { appVersion: '9.9.9' });
    assert.equal(envelope.format, BACKUP_FORMAT);
    const file = new File([await backupToZip(envelope)], 'backup.zip');

    const restored = await readBackupFile(file);
    const target = memoryDb();
    const sections = await planImport(restored, target);
    assert.equal(sections[0].items.length, 2);
    assert.equal(await applyImport(sections, target), 2);

    const [a] = (await target.getAll('sessions')).filter(r => r.id === 'a');
    assert.ok(a.attachment.blob instanceof Blob, 'Anhang ist wieder ein Blob');
    assert.equal(a.attachment.blob.type, 'image/png');
    assert.deepEqual([...new Uint8Array(await a.attachment.blob.arrayBuffer())], [137, 80, 78, 71, 1, 2, 3]);

    const again = await planImport(await readBackupFile(file), target);
    assert.equal(again[0].items.length, 0, 'zweiter Import ändert nichts');
  } },

  { name: 'Backup: JSON-Rundreise (Anhang als Base64)', async run() {
    const blob = new Blob(['Anhang äöü'], { type: 'text/plain' });
    const source = memoryDb({ sessions: [entry('a', { attachment: { name: 'a.txt', type: 'text/plain', size: blob.size, blob } })] });
    const json = await backupToJson(await collectBackup(source));
    const parsed = JSON.parse(await json.text());
    assert.equal(typeof parsed.stores.sessions[0].attachment.blob.$blob.base64, 'string');
    const restored = await readBackupFile(new File([json], 'x.json'));
    assert.equal(await restored.stores.sessions[0].attachment.blob.text(), 'Anhang äöü');
  } },

  { name: 'Backup: von Finder neu gezippt (Unterordner + __MACOSX)', async run() {
    const blob = new Blob(['xyz'], { type: 'text/plain' });
    const original = await backupToZip(await collectBackup(memoryDb({ sessions: [entry('a', { attachment: { name: 'a.txt', type: 'text/plain', size: 3, blob } })] })));
    const rezipped = await zip([
      ...(await unzip(original)).map(f => ({ name: `Sicherung/${f.name}`, data: f.bytes })),
      { name: '__MACOSX/Sicherung/._data.json', data: 'junk' },
      { name: 'Sicherung/.DS_Store', data: 'junk' },
    ]);
    const restored = await readBackupFile(new File([rezipped], 'Sicherung.zip'));
    assert.equal(await restored.stores.sessions[0].attachment.blob.text(), 'xyz');
  } },

  { name: 'Backup: fremde, neuere und kaputte Dateien werden abgelehnt', async run() {
    const foreign = new File([JSON.stringify({ format: 'andere-app-backup', app: 'Andere App', schemaVersion: 1, stores: {} })], 'x.json');
    await assert.rejects(() => readBackupFile(foreign), /Andere App/);
    const newer = new File([JSON.stringify({ format: BACKUP_FORMAT, schemaVersion: 999, stores: {} })], 'x.json');
    await assert.rejects(() => readBackupFile(newer), /neueren App-Version|newer app version/);
    await assert.rejects(() => readBackupFile(new File(['kaputt'], 'x.json')), /weder|neither/);
  } },

  // ── Dialogue content and engine ──────────────────────────────────────────
  { name: 'Dialog: Graph ist gültig (Ziele, Erreichbarkeit, Kreise mit Ausweg, DE+EN)', async run() {
    const { errors, nodeCount } = validateDialog(dialog);
    assert.deepEqual(errors, []);
    assert.ok(nodeCount >= 30, `nur ${nodeCount} Knoten`);
  } },

  { name: 'Dialog: richtige Antworten führen durch alle zehn Fesseln zum Ende', async run() {
    const { state, seen } = walk(v => rightOf(v.id));
    assert.ok(state.finished, 'Ende erreicht');
    const ids = new Set(seen.map(v => v.id));
    for (const must of ['f1-was', 'f1-gewahrsein', 'f1-khemaka', 'f2-sechzehn', 'f3-was', 'f3-mitte', 'stufe-strom',
      'f4-einsicht', 'f45-weg', 'f6-dhammarag', 'f7-mn1', 'f8-khemaka', 'f9-nahrung', 'f10-floss',
      ...Array.from({ length: 10 }, (_, i) => `f${i + 1}-bilanz`)])
      assert.ok(ids.has(must), `${must} nicht besucht`);
    for (let f = 1; f <= 10; f++) assert.ok(summarize(dialog, state, f).answered >= 3, `Fessel ${f}: zu wenige Fragen`);
    assert.ok(seen.every(v => !v.mirror), 'ohne Fehler keine Rückkehr');
    const sum = summarize(dialog, state);
    assert.equal(sum.verdicts.miss, 0);
    assert.ok(sum.insights.length >= 40, `nur ${sum.insights.length} Einsichten`);
  } },

  { name: 'Dialog: Rückkehr zeigt Spiegel, Variante und vorige Antwort', async run() {
    let s = newState(dialog);
    s = choose(dialog, s, 'next').state;                 // start → p-natur
    s = choose(dialog, s, 'a').state;                    // → p-saeugling
    s = choose(dialog, s, 'a').state;                    // Prä/Trans → back to p-natur
    assert.equal(s.current, 'p-natur');
    const v = viewNode(dialog, s, 'de');
    assert.equal(v.mirror.visit, 2);
    assert.equal(v.mirror.last.id, 'a');
    assert.ok(v.lead.includes('Säugling'), 'Variante zum Säugling');
    assert.ok(v.options.find(o => o.id === 'a').previous, 'vorige Antwort markiert');
    assert.ok(v.mirror.missed.some(t => t.id === 'p-praetrans'), 'Fehlsicht seit dem letzten Besuch');
    const en = viewNode(dialog, s, 'en');
    assert.ok(en.lead.includes('infant') && en.question.startsWith('What is a fetter'));
  } },

  { name: 'Dialog: Kreis endet nach höchstens MAX_VISITS über den Ausweg', async run() {
    let s = newState(dialog);
    s = choose(dialog, s, 'next').state;
    for (let i = 0; i < 10 && s.current !== 'f1-was'; i++) s = choose(dialog, s, 'a').state;
    assert.equal(s.current, 'f1-was', 'Ausweg aus der Schleife p-natur ⇄ p-saeugling');
    assert.ok(s.visits['p-natur'] <= MAX_VISITS && s.visits['p-saeugling'] <= MAX_VISITS);
  } },

  { name: 'Dialog: Umweg über den Zweifel kehrt zur zweiten Fessel zurück', async run() {
    // f2-sechzehn c → f1-gewahrsein; the right answer there leads back into fetter 2.
    const { seen } = walk((v, s) => (v.id === 'f2-sechzehn' && !s.tags['f2-gewahrsein-antwort'] ? 'c' : rightOf(v.id)));
    const i = seen.findIndex(v => v.id === 'f2-sechzehn');
    assert.equal(seen[i + 1].id, 'f1-gewahrsein');
    assert.ok(seen[i + 1].lead.includes('Zweifel'), 'Variante nennt den Umweg');
    assert.equal(seen[i + 2].id, 'f2-nahrung');
  } },

  { name: 'Dialog: 300 Zufallsläufe enden ohne Fehler und ohne Endlosschleife', async run() {
    for (let seed = 1; seed <= 300; seed++) {
      const r = rng(seed);
      const { state } = walk(v => v.options[Math.floor(r() * v.options.length)].id, { lang: seed % 2 ? 'de' : 'en' });
      assert.ok(state.finished, `Lauf ${seed} endet nicht`);
      assert.ok(Object.values(state.visits).every(n => n <= MAX_VISITS), `Lauf ${seed}: Knoten öfter als ${MAX_VISITS}× besucht`);
    }
  } },

  { name: 'Dialog: Rücknahme (undo) = Neuaufbau ohne letzten Schritt', async run() {
    const r = rng(7);
    let s = newState(dialog);
    for (let i = 0; i < 12; i++) {
      const v = viewNode(dialog, s);
      s = choose(dialog, s, v.kind === 'question' ? v.options[Math.floor(r() * v.options.length)].id : 'next').state;
    }
    const before = replay(dialog, s.history.slice(0, -1));
    assert.deepEqual(undo(dialog, s), before);
    assert.equal(undo(dialog, newState(dialog)).current, 'start');
  } },

  { name: 'Dialog: Bedingungen has/any/not/visit/unvisited/classMin', async run() {
    const s = { current: 'x', visits: { x: 2, y: 1 }, tags: { 'f1-kein-selbst': 2, 'f1-zwanzig': 1 }, history: [] };
    assert.ok(evalCond({ has: ['f1-zwanzig'], not: ['f1-gefuehl'], visit: 2, visited: ['y'], unvisited: ['z'] }, s, dialog));
    assert.ok(evalCond({ classMin: { B: 2 } }, s, dialog));
    assert.ok(!evalCond({ classMin: { B: 3 } }, s, dialog));
    assert.ok(!evalCond({ any: ['f1-gefuehl'] }, s, dialog));
    assert.ok(!evalCond({ unvisited: ['y'] }, s, dialog));
  } },

  { name: 'Engine: allgemeine Abschnitte und eigene Bewertungsarten (für andere Dialoge)', async run() {
    const L = t => ({ de: t, en: t });
    const d = {
      format: 'fessel-dialog/1', start: 'q', sections: { A: { name: L('Abschnitt A') } }, classes: {}, verdicts: ['match', 'far'],
      tags: { 'mine-A': { section: 'A', kind: 'open', label: L('meine Sicht') } },
      nodes: {
        q: { section: 'A', kind: 'question', title: L('Frage'), q: L('?'), options: [
          { id: 'x', verdict: 'match', tags: ['mine-A'], text: L('x'), fb: L('gleich'), next: 'e' },
          { id: 'y', verdict: 'far', text: L('y'), fb: L('anders'), next: 'e' }] },
        e: { kind: 'end', title: L('Ende') },
      },
    };
    assert.deepEqual(validateDialog(d).errors, []);
    const v = viewNode(d, newState(d));
    assert.equal(v.section, 'A');
    assert.equal(v.sectionName, 'Abschnitt A');
    const s = choose(d, newState(d), 'x').state;
    const sum = summarize(d, s, 'A');
    assert.equal(sum.verdicts.match, 1);
    assert.equal(sum.answered, 1);
    assert.equal(sum.open[0].id, 'mine-A');
    const bad = structuredClone(d); bad.nodes.q.options[1].verdict = 'quatsch';
    assert.ok(validateDialog(bad).errors.some(e => e.includes('quatsch')));
  } },

  { name: 'Dialog: Validierung findet fehlende Ziele und Kreise ohne Ausweg', async run() {
    const L = t => ({ de: t, en: t });
    const bad = {
      format: 'fessel-dialog/1', start: 'a', fetters: {}, classes: {}, tags: {},
      nodes: {
        a: { kind: 'question', title: L('A'), q: L('?'), options: [
          { id: '1', verdict: 'miss', text: L('x'), fb: L('y'), next: 'b' },
          { id: '2', verdict: 'right', text: L('x'), fb: L('y'), next: 'fehlt' }] },
        b: { kind: 'info', title: L('B'), next: 'a' },
      },
    };
    const { errors } = validateDialog(bad);
    assert.ok(errors.some(e => e.includes('„fehlt“')), 'fehlendes Ziel');
    assert.ok(errors.some(e => e.includes('Kreis') && e.includes('exit')), 'Kreis ohne exit');
    assert.ok(errors.some(e => e.includes('Endknoten')), 'kein Ende');
  } },

  { name: 'i18n: tr/loc und zweisprachige Sitzungsbezeichnung für die Import-Vorschau', async run() {
    assert.equal(tr('Ja', 'Yes', 'en'), 'Yes');
    assert.equal(tr('Ja', 'Yes', 'de'), 'Ja');
    assert.equal(loc({ de: 'Sitzungen', en: 'Sessions' }, 'en'), 'Sessions');
    assert.equal(loc('nur deutsch', 'en'), 'nur deutsch');
    const label = STORES.sessions.label({ createdAt: '2026-12-12T09:00:00.000Z', state: { finished: true } });
    assert.ok(label.de.startsWith('Sitzung vom') && label.de.endsWith('(abgeschlossen)'));
    assert.ok(label.en.startsWith('Session of') && label.en.endsWith('(finished)'));
  } },

  { name: 'Text: Kanonstellen, Links, Kursiv', async run() {
    assert.equal(refURL('MN', '44', null, 'de'), 'https://www.palikanon.com/majjhima/zumwinkel/m044z.html');
    assert.equal(refURL('SN', '22', '89', 'de'), 'https://www.palikanon.com/samyutta/sam22_090.html#s22_89');
    assert.equal(refURL('SN', '22', '89', 'en'), 'https://suttacentral.net/sn22.89/en/sujato');
    assert.equal(refURL('Sn', '4', '9', 'en'), 'https://suttacentral.net/snp4.9/en/sujato');
    const [para] = parseRich('Siehe MN 2 und [Simply The Seen](https://www.simplytheseen.com/) über *anattā*.', 'en');
    assert.deepEqual(para.map(t => t.type), ['text', 'link', 'text', 'link', 'text', 'em', 'text']);
    assert.equal(para[1].href, 'https://suttacentral.net/mn2/en/sujato');
    assert.equal(parseRich('a\n\nb').length, 2);
    assert.equal(parseInline('DNA 12').length, 1, 'kein Treffer mitten im Wort');
    assert.equal(nearMissURL('glas', 'en'), 'https://mkaul.github.io/near-misses/map-buddha.html?lang=en#glas');
    // AN and Sn: the German link goes to the palikanon index, so an English link to the sutta follows.
    const an = parseInline('nach AN 3.65 prüfen', 'de');
    assert.deepEqual(an.map(t => t.text), ['nach ', 'AN 3.65', 'EN', ' prüfen']);
    assert.equal(an[1].href, 'https://www.palikanon.com/angutt/a03_000_idx.html');
    assert.equal(an[2].href, 'https://suttacentral.net/an3.65/en/sujato');
    assert.ok(an[2].alt);
    assert.equal(parseInline('Sn 4.9', 'de')[1].href, 'https://suttacentral.net/snp4.9/en/sujato');
    assert.equal(parseInline('MN 44', 'de').length, 1, 'MN hat eigene deutsche Seiten, kein Zusatzlink');
    assert.equal(parseInline('AN 3.65', 'en').length, 1, 'auf Englisch nur ein Link');
  } },

  { name: 'Dialog: alle Texte ohne Markup-Fehler (Sternchen, Klammern)', async run() {
    const all = [];
    const add = (l, where) => l && ['de', 'en'].forEach(k => all.push([l[k], `${where}.${k}`]));
    for (const [id, n] of Object.entries(dialog.nodes)) {
      add(n.title, id); add(n.text, id); add(n.q, id);
      (n.variants || []).forEach((v, i) => add(v.lead, `${id}.v${i}`));
      (n.options || []).forEach(o => { add(o.text, `${id}.${o.id}`); add(o.fb, `${id}.${o.id}.fb`); });
    }
    for (const [text, where] of all) {
      const rendered = parseRich(text).flat().map(t => t.text).join('');
      assert.ok(!rendered.includes('*'), `${where}: ungeschlossenes *`);
      assert.ok(!/\]\(/.test(rendered), `${where}: kaputter Link`);
      assert.ok(!/\{\w+\}/.test(rendered) || where.includes('.v'), `${where}: Platzhalter außerhalb einer Variante`);
    }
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
    await testDb.put('sessions', entry('a', { attachment: { name: 'x.txt', type: 'text/plain', size: 6, blob } }));
    await testDb.putMany('sessions', [entry('b'), entry('c')]);
    assert.equal(await testDb.count('sessions'), 3);
    const a = await testDb.get('sessions', 'a');
    assert.equal(await a.attachment.blob.text(), 'inhalt');
    await testDb.delete('sessions', 'b');
    assert.deepEqual((await testDb.getAll('sessions')).map(r => r.id).sort(), ['a', 'c']);
    assert.deepEqual(events, ['sessions', 'sessions', 'sessions']);

    // Full backup round trip against real IndexedDB.
    const zipBlob = await backupToZip(await collectBackup(testDb));
    await testDb.clear('sessions');
    const sections = await planImport(await readBackupFile(new File([zipBlob], 'b.zip')), testDb);
    await applyImport(sections, testDb);
    assert.equal(await (await testDb.get('sessions', 'a')).attachment.blob.text(), 'inhalt');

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
