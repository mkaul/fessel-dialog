// Service worker — offline first.
//
//   Same-origin files  → cache-first. Served from the precache without any
//                        network round-trip; network only for files missing
//                        from the cache (then cached for next time).
//   CDN_ORIGINS        → cache-first in a separate, version-independent cache.
//                        Pin exact versions in those URLs (…/lib@1.2.3/…).
//   Everything else    → not intercepted (API calls go straight to the
//                        network; give them their own AbortSignal.timeout()).
//
// Updates: `npm run bump` changes APP_VERSION here and in manifest.json.
// Any byte change of this file makes the browser install the new version
// into a new cache. It then WAITS (no skipWaiting() in install) until the
// user taps "🔄 Update" (lib/update.js sends SKIP_WAITING) or all tabs
// were closed — the app never switches versions under the user's hands.

const APP_ID = 'fessel-dialog';
const APP_VERSION = '0.2.0';

const CACHE_PREFIX = `${APP_ID}-`;
const CACHE_NAME = `${CACHE_PREFIX}v${APP_VERSION}`;
const CDN_CACHE = `${CACHE_PREFIX}cdn`;

// Every shipped file. `npm run check` verifies that each exists and that
// nothing referenced by the app is missing here.
const PRECACHE_URLS = [
  './index.html',
  './stand.html',
  './settings.html',
  './app.js',
  './stand.js',
  './settings.js',
  './data/dialog.js',
  './data/fesseln-4-5.js',
  './data/fesseln-6-10.js',
  './lib/engine.js',
  './lib/richtext.js',
  './lib/render.js',
  './lib/i18n.js',
  './lib/session.js',
  './style.css',
  './manifest.json',
  './lib/config.js',
  './lib/db.js',
  './lib/zip.js',
  './lib/merge.js',
  './lib/backup.js',
  './lib/files.js',
  './lib/ui.js',
  './lib/settings.js',
  './lib/update.js',
  './lib/header-menu.js',
  './icons/icon-32.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-1024.png',
];

// e.g. 'cdn.jsdelivr.net' — load those scripts with crossorigin="anonymous",
// otherwise responses are opaque (status 0) and can't be checked.
const CDN_ORIGINS = [];

// A stalled connection (flaky Wi-Fi, captive portal) can leave fetch()
// pending forever. Bound every network attempt.
const FETCH_TIMEOUT_MS = 4000;
const CDN_FETCH_TIMEOUT_MS = 30000;
const INSTALL_FETCH_TIMEOUT_MS = 20000;

function fetchWithTimeout(request, ms = FETCH_TIMEOUT_MS) {
  return fetch(request, { signal: AbortSignal.timeout(ms) });
}

// Safari refuses to render a navigation answered with a response that was
// itself redirected (e.g. a host rewriting index.html → ./). A fresh copy
// of the body without the "redirected" flag is accepted everywhere.
async function unredirect(response) {
  return new Response(await response.blob(), { status: response.status, statusText: response.statusText, headers: response.headers });
}

// ── Install: precache everything, bypassing the HTTP cache ──────────────────
// { cache: 'reload' } — otherwise a host with lax Cache-Control headers can
// hand us stale copies of files even though sw.js itself is new.
// All or nothing: one failed file fails the install (old version stays).
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(PRECACHE_URLS.map(async url => {
      const response = await fetchWithTimeout(new Request(url, { cache: 'reload' }), INSTALL_FETCH_TIMEOUT_MS);
      if (!response.ok) throw new Error(`Precache fehlgeschlagen: ${url} (HTTP ${response.status})`);
      await cache.put(url, response.redirected ? await unredirect(response) : response);
    }));
  })());
});

// ── Activate: drop old versions of THIS app's caches only ───────────────────
// Other apps on the same origin (e.g. GitHub Pages) have their own prefix.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME && key !== CDN_CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// ── Fetch ───────────────────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    event.respondWith(sameOrigin(request, url));
  } else if (CDN_ORIGINS.includes(url.hostname)) {
    event.respondWith(cdn(request));
  }
});

async function sameOrigin(request, url) {
  const cache = await caches.open(CACHE_NAME);
  // A directory URL ("./", the PWA start) is the app shell.
  const lookup = request.mode === 'navigate' && url.pathname.endsWith('/')
    ? new URL('index.html', url).href
    : request;
  // ignoreSearch: "page.html?x=1" deep links hit the precached "page.html".
  const cached = await cache.match(lookup, { ignoreSearch: true });
  if (cached) return cached;

  try {
    const response = await fetchWithTimeout(request);
    if (response.status === 200 && !response.redirected) cache.put(request, response.clone());
    return response;
  } catch {
    if (request.mode === 'navigate') {
      const shell = await cache.match('./index.html');
      if (shell) return shell;
    }
    return new Response('Offline – diese Datei ist nicht im Cache.', {
      status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function cdn(request) {
  const cache = await caches.open(CDN_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetchWithTimeout(request, CDN_FETCH_TIMEOUT_MS);
    if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
    return response;
  } catch {
    // A real network error (not an empty 200): <script> fires onerror and
    // import() rejects, so the page can show a proper message.
    return Response.error();
  }
}

// ── Messages from the page (lib/update.js) ──────────────────────────────────
self.addEventListener('message', event => {
  const type = event.data?.type;
  if (type === 'SKIP_WAITING') self.skipWaiting();
  else if (type === 'GET_VERSION') event.ports[0]?.postMessage(APP_VERSION);
});
