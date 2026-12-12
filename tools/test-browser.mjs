#!/usr/bin/env node
// Runs in headless Chrome (fresh profile), against a temporary copy of the
// app so the update scenario can change files:
//   1. tests/index.html self-test
//   2. index.html, settings.html, icon generator load without console errors
//   3. E2E: answer in the dialogue → server OFF → reload: app + session still there
//      → server ON with bumped version → new version waits (no silent
//      switch) → "Update" button → reload into the new version
//   npm run test:browser          (CHROME=/path/to/chrome to override)
import { spawn } from 'node:child_process';
import { mkdtemp, rm, cp, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = await mkdtemp(path.join(tmpdir(), 'fessel-dialog-copy-'));
await cp(source, root, { recursive: true, filter: f => !/[\\/](\.git|node_modules)$/.test(f) });
const CANDIDATES = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);
const chromePath = CANDIDATES.find(p => existsSync(p));
if (!chromePath) { console.error('Chrome nicht gefunden – Pfad per CHROME=… angeben.'); process.exit(2); }

const swSource = await readFile(path.join(root, 'sw.js'), 'utf8');
const APP_ID = /const APP_ID = '([^']+)'/.exec(swSource)[1];
const v1 = /const APP_VERSION = '([^']+)'/.exec(swSource)[1];
const v2 = v1.replace(/\d+$/, n => Number(n) + 1);

let server = await startServer({ root, port: 0, quiet: true });
const port = server.address().port;
const base = `http://127.0.0.1:${port}/`;
// closeAllConnections: keep-alive sockets would otherwise keep "the
// network" reachable for Chrome after close().
const stopServer = () => new Promise(r => { server.close(r); server.closeAllConnections(); });
const profile = await mkdtemp(path.join(tmpdir(), 'fessel-dialog-chrome-'));

const chrome = spawn(chromePath, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });

const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  chrome.stderr.on('data', d => {
    buf += d;
    const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf);
    if (m) resolve(m[1]);
  });
  chrome.on('exit', code => reject(new Error(`Chrome beendet (${code})`)));
  setTimeout(() => reject(new Error('Chrome startet nicht')), 15000);
});

// Minimal Chrome DevTools Protocol client (Node 22+ has a global WebSocket).
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let nextId = 0;
const pending = new Map();
const eventHandlers = [];
ws.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  else eventHandlers.forEach(fn => fn(msg));
});
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, msg => (msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result)));
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Runtime.enable', {}, sessionId);
await send('Page.enable', {}, sessionId);

const problems = [];
eventHandlers.push(msg => {
  if (msg.sessionId !== sessionId) return;
  if (msg.method === 'Runtime.exceptionThrown') problems.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') problems.push(msg.params.args.map(a => a.value ?? a.description).join(' '));
});

const evaluate = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId)).result.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(url) {
  await send('Page.navigate', { url }, sessionId);
  for (let i = 0; i < 50 && (await evaluate('document.readyState').catch(() => '')) !== 'complete'; i++) await sleep(100);
}

let exitCode = 0;
try {
  // 1. App pages load without errors (and install the service worker).
  for (const page of ['index.html', 'stand.html', 'settings.html', 'index.html?lang=en', 'stand.html?lang=en', 'tools/icon-generator.html']) {
    problems.length = 0;
    await open(base + page);
    await sleep(800);
    if (problems.length) { exitCode = 1; console.log(`✗ ${page}: ${problems.join(' | ')}`); }
    else console.log(`✓ ${page} lädt ohne Fehler`);
  }

  // 2. Self-test page.
  await open(base + 'tests/');
  let status = '';
  for (let i = 0; i < 300 && !status; i++) {
    status = await evaluate(`document.getElementById('summary')?.dataset.status || ''`);
    if (!status) await sleep(100);
  }
  const rows = await evaluate(`[...document.querySelectorAll('.result')].map(r => r.innerText.replace(/\\s+/g, ' ').trim())`);
  rows.forEach(r => console.log(r.replace('✅', '✓').replace('❌', '✗')));
  if (status !== 'pass') exitCode = 1;
  console.log(status === 'pass' ? 'Selbsttest: alle bestanden.\n' : `Selbsttest fehlgeschlagen (${status || 'Timeout'}).\n`);

  // 3. E2E: offline + update flow.
  const step = (ok, label) => { console.log(`${ok ? '✓' : '✗'} E2E: ${label}`); if (!ok) exitCode = 1; return ok; };
  const waitFor = async (expression, ms = 10000) => {
    for (let t = 0; t < ms; t += 100) {
      const v = await evaluate(expression).catch(() => null);
      if (v) return v;
      await sleep(100);
    }
    return null;
  };
  const menuVersion = `document.querySelector('.menu-version')?.textContent || ''`;
  const titleVersion = `document.querySelector('.app-title .app-version')?.textContent || ''`;

  const title = `document.querySelector('.node-title')?.textContent || ''`;
  await open(base + 'index.html');
  await evaluate(`localStorage.setItem('${APP_ID}:lang', '"de"')`);
  await open(base + 'index.html');
  step(await waitFor('!!navigator.serviceWorker.controller'), 'Service Worker steuert die Seite');
  await waitFor(`${title} === 'Zehn Fesseln, Schritt für Schritt'`);
  await evaluate(`document.querySelector('#node-actions .btn-primary').click()`);
  await waitFor(`${title} === 'Was ist eine Fessel?' && document.querySelectorAll('.option:not([disabled])').length === 4`);
  await sleep(200); // let a re-render after saving the session settle
  await evaluate(`document.querySelectorAll('.option')[2].click()`);
  step(await waitFor(`document.querySelector('.feedback .verdict')?.textContent === 'Trifft'`), 'Antwort ausgewertet (Rückmeldung „Trifft“)');
  await evaluate(`document.getElementById('btn-next').click()`);
  step(await waitFor(`${title} === 'Was fällt weg?'`), 'Sprung zur ersten Fessel');

  await stopServer();
  problems.length = 0;
  await open(base + 'index.html');
  step(await waitFor(`${title} === 'Was fällt weg?'`), 'Server aus: App startet aus dem Cache, Sitzung aus IndexedDB da');
  await open(base);
  step(await waitFor(`!!document.querySelector('.node-title')`), 'Server aus: Start-URL "./" liefert die App');
  await open(base + 'stand.html');
  step(await waitFor(`document.querySelector('#current .tag-insight') !== null`), 'Server aus: Seite „Stand“ zeigt die Einsicht');
  await open(base + 'settings.html');
  step(await waitFor(`document.getElementById('app-version')?.textContent === '${v1}'`), `Server aus: Einstellungen laden, Version ${v1}`);
  step(await waitFor(`${titleVersion} === 'v${v1}'`), `Server aus: Titelzeile zeigt v${v1} aus dem Manifest`);
  step(problems.length === 0, `Server aus: keine Fehler in der Konsole${problems.length ? ' – ' + problems.join(' | ') : ''}`);
  const uncached = await evaluate(`fetch('nicht-im-cache.txt').then(r => r.status, () => 'network-error')`);
  step(uncached === 503, `Gegenprobe: Server ist wirklich aus (nicht gecachte Datei → ${uncached})`);

  // New release on the server.
  const swFile = path.join(root, 'sw.js');
  const manifestFile = path.join(root, 'manifest.json');
  await writeFile(swFile, (await readFile(swFile, 'utf8')).replace(`APP_VERSION = '${v1}'`, `APP_VERSION = '${v2}'`));
  await writeFile(manifestFile, (await readFile(manifestFile, 'utf8')).replace(`"version": "${v1}"`, `"version": "${v2}"`));
  server = await startServer({ root, port, quiet: true });

  await open(base + 'index.html');
  await evaluate(`navigator.serviceWorker.getRegistration().then(r => r.update())`).catch(() => {});
  const waiting = await waitFor(`navigator.serviceWorker.getRegistration().then(r => !!r.waiting)`);
  step(waiting, 'Neue Version installiert, wartet');
  await open(base + 'index.html');
  step(await waitFor(`${menuVersion} === 'Version ${v1}'`), `Kein stiller Versionswechsel beim Neuladen (weiter ${v1})`);
  step(await waitFor(`${titleVersion} === 'v${v1}'`), `Titelzeile bleibt bei v${v1}, solange das Update wartet`);
  step(await waitFor(`document.getElementById('btn-update')?.textContent.includes('bereit')`), 'Menü zeigt "Update installieren (bereit)"');

  await evaluate(`document.getElementById('btn-update').click()`);
  await sleep(500);
  step(await waitFor(`${menuVersion} === 'Version ${v2}'`, 15000), `Update-Button: neu geladen in Version ${v2}`);
  step(await waitFor(`${titleVersion} === 'v${v2}'`), `Titelzeile zeigt nach dem Update v${v2}`);
  step(await waitFor(`${title} === 'Was fällt weg?'`), 'Daten nach Update unverändert');
  const caches = await evaluate(`caches.keys()`);
  step(JSON.stringify(caches) === JSON.stringify([`${APP_ID}-v${v2}`]), `Alter Cache entfernt (${caches.join(', ')})`);

  console.log(exitCode ? '\nBrowser: Fehler (siehe ✗).' : '\nBrowser: alles bestanden.');
} catch (err) {
  console.error(err);
  exitCode = 1;
} finally {
  ws.close();
  chrome.kill();
  await stopServer();
  await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
  await rm(root, { recursive: true, force: true }).catch(() => {});
}
process.exit(exitCode);
