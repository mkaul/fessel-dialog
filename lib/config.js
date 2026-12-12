// Everything that identifies this app or describes its data lives here.
// bin/create-offline-app.mjs rewrites APP_ID / APP_NAME when scaffolding a
// new project — together with the matching constants in sw.js and
// manifest.json (`npm run check` verifies all three agree).

export const APP_ID = 'fessel-dialog';
export const APP_NAME = 'Fessel-Dialog';

// Pages listed in the shared ☰ menu (lib/header-menu.js). A new page must
// also be added to PRECACHE_URLS in sw.js — `npm run check` catches it.
export const PAGES = [
  { key: 'start',    href: 'index.html',    label: '📝 Einträge' },
  { key: 'settings', href: 'settings.html', label: '⚙️ Einstellungen' },
];

// ── IndexedDB ───────────────────────────────────────────────────────────────
// Prefixed with APP_ID: several apps on one origin (e.g. GitHub Pages
// user.github.io/app-a, /app-b) share one IndexedDB namespace.
export const DB_NAME = APP_ID;

// Bump DB_VERSION whenever STORES changes. Missing stores/indexes are
// created automatically; anything else (renames, data rewrites) goes into
// upgradeDb() below.
export const DB_VERSION = 1;

// backup: true  → included in ZIP/JSON export and merged on import
// label(record) → how a record is named in the import preview
// fields        → readable field names for the import preview
export const STORES = {
  entries: {
    keyPath: 'id',
    indexes: { updatedAt: 'updatedAt' },
    backup: true,
    title: 'Einträge',
    label: r => r.title || '(ohne Titel)',
    fields: { title: 'Titel', text: 'Notiz', attachment: 'Anhang' },
  },
  // Device-local bookkeeping, never exported.
  meta: { keyPath: 'key', backup: false },
};

export function upgradeDb(db, oldVersion, tx) {
  // Example for a later schema change:
  // if (oldVersion < 2) { ...rewrite records via tx.objectStore('entries')... }
}

// ── Backup format ───────────────────────────────────────────────────────────
// Bump SCHEMA_VERSION when the shape of exported records changes, and teach
// migrateBackup() to lift older exports to the current shape. Backups from
// a NEWER schema are rejected with a hint to update the app first.
export const SCHEMA_VERSION = 1;
export const BACKUP_FORMAT = `${APP_ID}-backup`;

export function migrateBackup(envelope) {
  // if (envelope.schemaVersion < 2) { ...; envelope.schemaVersion = 2; }
  return envelope;
}

// ── Secrets (localStorage, never exported) ─────────────────────────────────
export const SECRETS = [
  {
    key: 'api-key',
    label: 'API-Schlüssel (Beispiel)',
    placeholder: 'sk-…',
    help: 'Wird nur auf diesem Gerät gespeichert und nie exportiert.',
  },
];
