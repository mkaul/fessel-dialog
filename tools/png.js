// Minimal PNG encoder (RGB, 8 bit, no alpha) — runs in the browser and in
// Node 18+, using the native CompressionStream('deflate') for IDAT.
//
// Why no alpha: app icons must be fully opaque. Transparent corners or a
// transparent margin end up as black/odd frames on iOS and since macOS 26
// (Tahoe), which applies its own rounded mask to every web-app icon.
import { crc32 } from '../lib/zip.js';

async function zlib(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function chunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** rgb: Uint8Array of width*height*3 → PNG bytes (Uint8Array). */
export async function encodePng(width, height, rgb) {
  const stride = width * 3;
  const raw = new Uint8Array((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    raw.set(rgb.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  const ihdr = new Uint8Array(13);
  const v = new DataView(ihdr.buffer);
  v.setUint32(0, width);
  v.setUint32(4, height);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // colour type: truecolour (RGB)
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    chunk('IHDR', ihdr),
    chunk('IDAT', await zlib(raw)),
    chunk('IEND', new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

/** Canvas ImageData (RGBA) → RGB, alpha composited onto `background`. */
export function rgbaToRgb({ data, width, height }, background = [0, 0, 0]) {
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
    const a = data[i + 3] / 255;
    for (let c = 0; c < 3; c++) rgb[j + c] = Math.round(data[i + c] * a + background[c] * (1 - a));
  }
  return rgb;
}

/** Reads width, height and colour type from a PNG's IHDR. */
export function pngInfo(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint32(0) !== 0x89504E47) return null;
  return { width: v.getUint32(16), height: v.getUint32(20), colorType: bytes[25], hasAlpha: bytes[25] === 4 || bytes[25] === 6 };
}

export function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) throw new Error(`Ungültige Farbe: ${hex} (erwartet #rrggbb)`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * The template's default icon, drawn without canvas: full-bleed diagonal
 * gradient with a white ring and dot, kept inside the maskable safe zone
 * (centre 80 %), so one image serves "any" and "maskable".
 */
export function drawDefaultIcon(size, from = '#3b82f6', to = '#6366f1') {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const rgb = new Uint8Array(size * size * 3);
  const c = (size - 1) / 2;
  const ringR = size * 0.27;
  const ringW = size * 0.075;
  const dotR = size * 0.1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const t = (x + y) / (2 * (size - 1));
      const d = Math.hypot(x - c, y - c);
      // Signed distance to the shape, 1px anti-aliasing band.
      const sd = Math.min(Math.abs(d - ringR) - ringW / 2, d - dotR);
      const cover = Math.max(0, Math.min(1, 0.5 - sd));
      const i = (y * size + x) * 3;
      for (let k = 0; k < 3; k++) {
        const bg = a[k] + (b[k] - a[k]) * t;
        rgb[i + k] = Math.round(bg * (1 - cover) + 255 * cover);
      }
    }
  }
  return rgb;
}

export const ICON_SIZES = [32, 180, 192, 512, 1024];
