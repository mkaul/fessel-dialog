#!/usr/bin/env node
// Consistency check — run before every release (`npm run check`).
//   ✓ APP_ID identical in sw.js, lib/config.js and manifest.json "id"
//   ✓ APP_VERSION in sw.js === manifest.json "version"
//   ✓ every PRECACHE_URLS entry exists
//   ✓ every shipped file is precached (else it's missing offline)
//   ✓ every local reference (src/href/import) from a precached file is precached
//   ✓ manifest icons exist, have the declared size and no alpha channel
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pngInfo } from './png.js';

// Development-only files: not shipped, not precached.
const DEV_DIRS = new Set(['tools', 'tests', 'bin', 'docs', 'node_modules', '.git', '.github', '.vscode', '.claude']);
const DEV_FILES = new Set(['package.json', 'package-lock.json', 'sw.js', '.gitignore', '.DS_Store', '.nojekyll', 'CNAME']);
const isDevFile = rel => DEV_DIRS.has(rel.split('/')[0]) || DEV_FILES.has(rel) || /\.md$/i.test(rel) || rel.split('/').pop().startsWith('.');

async function walk(dir, root = dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full).split(path.sep).join('/');
    if (entry.isDirectory()) { if (!DEV_DIRS.has(rel.split('/')[0])) out.push(...await walk(full, root)); }
    else out.push(rel);
  }
  return out;
}

function localRefs(source, ext) {
  const refs = [];
  const add = r => { if (r && !/^(?:[a-z]+:|\/\/|#|data:|mailto:)/i.test(r)) refs.push(r.split(/[?#]/)[0]); };
  if (ext === '.html') {
    for (const m of source.matchAll(/\s(?:src|href)\s*=\s*["']([^"']+)["']/gi)) add(m[1]);
    for (const m of source.matchAll(/<script\b[^>]*type=["']module["'][^>]*>([\s\S]*?)<\/script>/gi)) refs.push(...localRefs(m[1], '.js'));
  } else if (ext === '.js' || ext === '.mjs') {
    for (const m of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']([^"']+)["']/g)) add(m[1]);
  } else if (ext === '.css') {
    for (const m of source.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) add(m[1]);
  }
  return refs.filter(r => r !== '');
}

export async function runCheck(root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')) {
  const errors = [];
  const warnings = [];
  const read = rel => readFile(path.join(root, rel), 'utf8');

  const sw = await read('sw.js');
  const config = await read('lib/config.js');
  const manifest = JSON.parse(await read('manifest.json'));

  const swId = /const APP_ID = '([^']+)'/.exec(sw)?.[1];
  const swVersion = /const APP_VERSION = '([^']+)'/.exec(sw)?.[1];
  const configId = /export const APP_ID = '([^']+)'/.exec(config)?.[1];
  const precacheBlock = /const PRECACHE_URLS = \[([\s\S]*?)\];/.exec(sw)?.[1] ?? '';
  const precache = [...precacheBlock.matchAll(/'([^']+)'/g)].map(m => m[1].replace(/^\.\//, ''));

  if (!swId || !swVersion) errors.push('sw.js: APP_ID / APP_VERSION nicht gefunden');
  if (swId !== configId) errors.push(`APP_ID unterschiedlich: sw.js "${swId}" ≠ lib/config.js "${configId}"`);
  if (manifest.id !== swId) errors.push(`manifest.json "id" ("${manifest.id}") ≠ APP_ID ("${swId}")`);
  if (manifest.version !== swVersion) errors.push(`Version unterschiedlich: manifest.json ${manifest.version} ≠ sw.js ${swVersion} → npm run bump`);
  if (!/^\d+\.\d+\.\d+$/.test(swVersion || '')) errors.push(`Version "${swVersion}" ist kein x.y.z`);

  const precached = new Set(precache);
  for (const rel of precache) if (!existsSync(path.join(root, rel))) errors.push(`PRECACHE_URLS: ${rel} existiert nicht`);
  if (precached.has('sw.js')) errors.push('sw.js darf nicht in PRECACHE_URLS stehen');

  for (const rel of await walk(root)) {
    if (!isDevFile(rel) && !precached.has(rel)) errors.push(`${rel} wird ausgeliefert, fehlt aber in PRECACHE_URLS (offline nicht verfügbar)`);
  }

  for (const rel of precache) {
    const ext = path.extname(rel).toLowerCase();
    if (!['.html', '.js', '.mjs', '.css'].includes(ext) || !existsSync(path.join(root, rel))) continue;
    for (const ref of localRefs(await read(rel), ext)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), ref));
      if (target.startsWith('..')) { warnings.push(`${rel}: Verweis außerhalb der App: ${ref}`); continue; }
      if (target === 'sw.js' || isDevFile(target)) continue;
      const resolved = target.endsWith('/') || target === '.' ? path.posix.join(target, 'index.html') : target;
      if (!precached.has(resolved)) errors.push(`${rel} verweist auf ${ref} – nicht in PRECACHE_URLS`);
    }
  }

  for (const icon of manifest.icons || []) {
    const file = path.join(root, icon.src);
    if (!existsSync(file)) { errors.push(`Manifest-Icon fehlt: ${icon.src}`); continue; }
    const info = pngInfo(new Uint8Array(await readFile(file)));
    if (!info) { errors.push(`${icon.src} ist kein PNG`); continue; }
    if (icon.sizes !== `${info.width}x${info.height}`) errors.push(`${icon.src}: Manifest sagt ${icon.sizes}, Datei ist ${info.width}x${info.height}`);
    if (info.hasAlpha) warnings.push(`${icon.src} hat einen Alphakanal – iOS/macOS Tahoe zeigen transparente Bereiche falsch an`);
  }

  return { errors, warnings, version: swVersion, id: swId, precacheCount: precache.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, warnings, version, id, precacheCount } = await runCheck(process.argv[2] && path.resolve(process.argv[2]));
  warnings.forEach(w => console.warn('⚠️ ', w));
  errors.forEach(e => console.error('✗ ', e));
  if (errors.length) { console.error(`\n${errors.length} Fehler.`); process.exit(1); }
  console.log(`✓ ${id} v${version}: ${precacheCount} Dateien im Precache, alles konsistent.`);
}
