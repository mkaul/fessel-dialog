// Native ZIP reader/writer — no library. Compression uses the browser's own
// CompressionStream/DecompressionStream ('deflate-raw'; Chrome 103+,
// Safari 16.4+, Firefox 113+, Node 18+).
//
// Scope: classic ZIP32 (< 4 GB, < 65535 entries), methods STORED and
// DEFLATE, no encryption. That covers everything this app writes, plus
// archives re-zipped by Finder / iOS Files / `zip`.

const LFH_SIG = 0x04034b50;  // local file header
const CDH_SIG = 0x02014b50;  // central directory header
const EOCD_SIG = 0x06054b50; // end of central directory
const FLAG_UTF8 = 0x0800;    // file names are UTF-8 (umlauts!)
const FLAG_ENCRYPTED = 0x0001;

let crcTable = null;

export function crc32(bytes, crc = 0) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  crc = ~crc;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  return ~crc >>> 0;
}

export async function toBytes(data) {
  if (data instanceof Uint8Array) return data;
  if (typeof data === 'string') return new TextEncoder().encode(data);
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
  throw new TypeError('ZIP: nicht unterstützter Datentyp');
}

async function transform(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

let deflateSupported;
function canDeflate() {
  if (deflateSupported === undefined) {
    try { new CompressionStream('deflate-raw'); deflateSupported = true; }
    catch { deflateSupported = false; }
  }
  return deflateSupported;
}

function dosDateTime(date) {
  const year = Math.max(1980, date.getFullYear());
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

function fromDosDateTime(date, time) {
  return new Date(1980 + (date >> 9), ((date >> 5) & 0xF) - 1, date & 0x1F,
    time >> 11, (time >> 5) & 0x3F, (time & 0x1F) * 2);
}

/**
 * files: [{ name, data: string|Uint8Array|ArrayBuffer|Blob, lastModified?: Date|number }]
 * Returns a Blob (application/zip). Each entry is deflated only if that
 * actually makes it smaller (JPEGs/PNGs are stored as-is).
 */
export async function zip(files, { compress = true } = {}) {
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = enc.encode(file.name);
    const raw = await toBytes(file.data);
    const crc = crc32(raw);
    let method = 0;
    let payload = raw;
    if (compress && canDeflate() && raw.length > 64) {
      const deflated = await transform(raw, new CompressionStream('deflate-raw'));
      if (deflated.length < raw.length) { method = 8; payload = deflated; }
    }
    if (payload.length > 0xFFFFFFFE || offset > 0xFFFFFFFE) throw new Error('ZIP zu groß (ZIP64 wird nicht unterstützt).');
    const { time, date } = dosDateTime(new Date(file.lastModified ?? Date.now()));

    const header = new Uint8Array(30 + nameBytes.length);
    const hv = new DataView(header.buffer);
    hv.setUint32(0, LFH_SIG, true);
    hv.setUint16(4, 20, true);
    hv.setUint16(6, FLAG_UTF8, true);
    hv.setUint16(8, method, true);
    hv.setUint16(10, time, true);
    hv.setUint16(12, date, true);
    hv.setUint32(14, crc, true);
    hv.setUint32(18, payload.length, true);
    hv.setUint32(22, raw.length, true);
    hv.setUint16(26, nameBytes.length, true);
    header.set(nameBytes, 30);

    chunks.push(header, payload);
    central.push({ nameBytes, method, time, date, crc, compressed: payload.length, size: raw.length, offset });
    offset += header.length + payload.length;
  }

  if (central.length > 0xFFFE) throw new Error('ZIP: zu viele Dateien (ZIP64 wird nicht unterstützt).');

  const cdStart = offset;
  for (const e of central) {
    const rec = new Uint8Array(46 + e.nameBytes.length);
    const v = new DataView(rec.buffer);
    v.setUint32(0, CDH_SIG, true);
    v.setUint16(4, 20, true);
    v.setUint16(6, 20, true);
    v.setUint16(8, FLAG_UTF8, true);
    v.setUint16(10, e.method, true);
    v.setUint16(12, e.time, true);
    v.setUint16(14, e.date, true);
    v.setUint32(16, e.crc, true);
    v.setUint32(20, e.compressed, true);
    v.setUint32(24, e.size, true);
    v.setUint16(28, e.nameBytes.length, true);
    v.setUint32(42, e.offset, true);
    rec.set(e.nameBytes, 46);
    chunks.push(rec);
    offset += rec.length;
  }

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, EOCD_SIG, true);
  ev.setUint16(8, central.length, true);
  ev.setUint16(10, central.length, true);
  ev.setUint32(12, offset - cdStart, true);
  ev.setUint32(16, cdStart, true);
  chunks.push(eocd);

  return new Blob(chunks, { type: 'application/zip' });
}

export function isZip(bytes) {
  return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4B &&
    ((bytes[2] === 3 && bytes[3] === 4) || (bytes[2] === 5 && bytes[3] === 6));
}

// macOS resource forks, AppleDouble files, Finder metadata, folders.
export function isJunkEntry(name) {
  const base = name.split('/').pop();
  return name.startsWith('__MACOSX/') || base === '' || base.startsWith('._') || base === '.DS_Store';
}

/**
 * input: Blob | ArrayBuffer | Uint8Array
 * Returns [{ name, bytes: Uint8Array, lastModified: Date }] (folders skipped).
 * Every entry's CRC and size are verified — a truncated file (e.g. an iCloud
 * download that hasn't finished) fails loudly instead of importing garbage.
 */
export async function unzip(input) {
  const bytes = await toBytes(input);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let eocd = -1;
  for (let i = bytes.length - 22, stop = Math.max(0, bytes.length - 22 - 0xFFFF); i >= stop; i--) {
    if (view.getUint32(i, true) === EOCD_SIG) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Keine gültige ZIP-Datei (Verzeichnis am Dateiende fehlt – evtl. unvollständig heruntergeladen).');

  const count = view.getUint16(eocd + 10, true);
  let p = view.getUint32(eocd + 16, true);
  if (count === 0xFFFF || p === 0xFFFFFFFF) throw new Error('ZIP64-Archive werden nicht unterstützt.');

  const utf8 = new TextDecoder('utf-8');
  const entries = [];
  for (let i = 0; i < count; i++) {
    if (p + 46 > bytes.length || view.getUint32(p, true) !== CDH_SIG) throw new Error('ZIP-Verzeichnis beschädigt.');
    const flags = view.getUint16(p + 8, true);
    const method = view.getUint16(p + 10, true);
    const time = view.getUint16(p + 12, true);
    const date = view.getUint16(p + 14, true);
    const crc = view.getUint32(p + 16, true);
    const compressed = view.getUint32(p + 20, true);
    const size = view.getUint32(p + 24, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const local = view.getUint32(p + 42, true);
    // Names without the UTF-8 flag are officially CP437, but macOS and most
    // modern tools write UTF-8 anyway — decoding as UTF-8 is the pragmatic choice.
    const name = utf8.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    entries.push({ name, flags, method, time, date, crc, compressed, size, local });
    p += 46 + nameLen + extraLen + commentLen;
  }

  const files = [];
  for (const e of entries) {
    if (e.name.endsWith('/')) continue;
    if (e.flags & FLAG_ENCRYPTED) throw new Error(`"${e.name}" ist verschlüsselt – nicht unterstützt.`);
    if (view.getUint32(e.local, true) !== LFH_SIG) throw new Error(`ZIP beschädigt bei "${e.name}".`);
    const start = e.local + 30 + view.getUint16(e.local + 26, true) + view.getUint16(e.local + 28, true);
    if (start + e.compressed > bytes.length) throw new Error(`"${e.name}" ist unvollständig – Datei evtl. noch nicht fertig heruntergeladen.`);
    const payload = bytes.subarray(start, start + e.compressed);

    let data;
    if (e.method === 0) data = payload;
    else if (e.method === 8) data = await transform(payload, new DecompressionStream('deflate-raw'));
    else throw new Error(`Komprimierungsmethode ${e.method} bei "${e.name}" wird nicht unterstützt.`);

    if (data.length !== e.size || crc32(data) !== e.crc) {
      throw new Error(`Prüfsumme falsch bei "${e.name}" – ZIP beschädigt oder unvollständig.`);
    }
    files.push({ name: e.name, bytes: data, lastModified: fromDosDateTime(e.date, e.time) });
  }
  return files;
}
