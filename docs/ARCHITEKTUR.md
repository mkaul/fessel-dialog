# Architektur

## Überblick

```
 ┌───────────── Gerät A ─────────────┐                  ┌───────────── Gerät B ─────────────┐
 │  index.html / settings.html       │                  │                                   │
 │   └ app.js ── lib/db.js ── IndexedDB (Daten, Blobs)  │                                   │
 │            └ lib/settings.js ── localStorage (Keys)  │                                   │
 │   ☰ lib/header-menu.js                               │                                   │
 │      ├ Export ─ lib/backup.js ─ lib/zip.js ─┐        │        ┌─ Import ─ Vorschau ─ Merge │
 │      └ Update ─ lib/update.js ─┐            │        │        │                           │
 │  sw.js  (Cache Storage)        │            ▼        │        │                           │
 └────────────────────────────────┼──── iCloud Drive / Dateien / AirDrop ───────────────────┘
                                  ▼
                       Webserver (nur für Updates)
```

## Service Worker (sw.js)

| Anfrage | Strategie |
|---|---|
| eigene Dateien (GET) | **cache-first** aus dem versionierten Cache `APP_ID-vX.Y.Z`. Fehlt etwas, wird es einmal geholt (Timeout 4 s) und gecacht. Navigation zu `./` → `index.html` |
| `CDN_ORIGINS` | cache-first im versionsunabhängigen Cache `APP_ID-cdn` (URLs exakt versionieren) |
| alles andere, nicht-GET | nicht abgefangen, geht direkt ans Netz |

**Update-Ablauf**

```
npm run bump  →  sw.js ändert sich (APP_VERSION)
Nutzer: ☰ → „Nach Update suchen“
  reg.update()  ──►  neuer SW installiert (Precache aller Dateien, cache: 'reload')
                ──►  wartet  (kein skipWaiting im install!)
  postMessage SKIP_WAITING ──► activate: alte APP_ID-v* Caches löschen, clients.claim()
  controllerchange ──► location.reload()  → neue Version
```

Findet der Browser ein Update selbst (er prüft `sw.js` bei Navigationen), wird es nur
installiert. Es wartet, bis der Button gedrückt oder die App vollständig geschlossen wird.
Das Menü zeigt dann „⬆️ Update installieren (bereit)".

## Daten

- `lib/config.js` → `STORES` beschreibt die Object Stores: `keyPath`, Indizes, ob gesichert wird,
  Bezeichnungen für die Vorschau. `lib/db.js` legt fehlende Stores und Indizes beim Upgrade selbst an.
- Jeder Schreibvorgang löst `db.onChange` aus, in diesem Tab und über `BroadcastChannel` in allen
  anderen Tabs. Listen rendern sich nach einem Import oder einer Änderung in einem anderen Fenster neu.
- `requestPersistence()` wird nach dem ersten Speichern aufgerufen.
- Secrets: `setSecret()`/`getSecret()` speichern in localStorage unter `APP_ID:secret:*`. Sie sind nie Teil eines Backups.

## Backup-Format

```jsonc
// data.json (im ZIP) bzw. die JSON-Exportdatei
{
  "format": "<APP_ID>-backup",      // Erkennung nach Inhalt, fremde Backups werden abgelehnt
  "schemaVersion": 1,               // neuer als die App → Ablehnung mit Update-Hinweis
  "app": "Offline App", "appVersion": "1.0.0", "exportedAt": "2026-10-12T09:30:00.000Z",
  "stores": {
    "entries": [
      { "id": "…", "title": "…", "updatedAt": "…",
        "attachment": { "name": "foto.jpg", "type": "image/jpeg", "size": 12345,
          "blob": { "$blob": { "path": "blobs/0001-blob.jpg", "type": "image/jpeg", "size": 12345 } } } }
    ]
  }
}
```

Jeder `Blob` an beliebiger Stelle in einem Datensatz wird beim ZIP-Export eine eigene Datei unter
`blobs/`. Beim JSON-Export wird er als `{ "$blob": { "base64": … } }` eingebettet. Der Import baut
daraus wieder Blobs. Archive, die Finder neu gezippt hat (mit zusätzlicher Ordnerebene), funktionieren auch.

## Merge-Regeln (lib/merge.js)

| Situation | Ergebnis | in der Vorschau |
|---|---|---|
| Schlüssel lokal unbekannt | hinzufügen | `+` angehakt |
| Feld lokal leer, im Import gefüllt | ergänzen | `~ ergänzt: …` angehakt |
| Feld unterschiedlich | Importwert übernehmen | `~ geändert: …` angehakt |
| … und lokales `updatedAt` neuer | Importwert übernehmen, falls angehakt | **nicht** angehakt |
| Feld im Import leer/fehlt | lokaler Wert bleibt | – |
| Datensatz fehlt im Import | lokaler Datensatz bleibt | – |

`updatedAt` wird beim Merge nicht verglichen, sondern auf den neueren der beiden Werte gesetzt.
Ein zweiter Import derselben Datei ergibt deshalb „keine Unterschiede".

## Erweitern

**Neuer Datentyp:** in `STORES` eintragen (mit `backup: true`, `title`, `label`, `fields`) und
`DB_VERSION` +1. Mehr ist für Speichern, Export, Import und Reset nicht nötig.

**Neue Seite:** HTML-Kopf von `settings.html` kopieren, Modul anlegen, beides in `PRECACHE_URLS`
und die Seite in `PAGES` eintragen.

**API-Aufruf (z.B. LLM):** Schlüssel in `SECRETS` deklarieren, mit `getSecret()` lesen und
`fetch(url, { signal: AbortSignal.timeout(60_000) })` aufrufen. Offline eine verständliche Meldung
zeigen statt „Failed to fetch".

**Externe Library (nur wenn nötig):** exakte Version in der URL, Host in `CDN_ORIGINS`,
`crossorigin="anonymous"`. Optional mit in `PRECACHE_URLS` aufnehmen, falls sie schon beim ersten Start offline da sein muss.

## Tests

| Befehl | Was |
|---|---|
| `npm test` | tests/suite.js in Node: ZIP (inkl. Fixture von macOS `zip`, Beschädigung), Merge, Backup-Rundreisen ZIP/JSON/Finder-Re-Zip, PNG |
| `npm run test:browser` | Headless Chrome mit frischem Profil auf einer Kopie der App: Selbsttest (zusätzlich IndexedDB, localStorage, Service Worker), Seiten ohne Konsolenfehler, **E2E**: Eintrag anlegen → Server aus → App und Daten da → neue Version auf dem Server → wartet → Update-Button → neue Version, Daten erhalten, alter Cache weg |
| `/tests/` im Browser | Selbsttest auf dem Zielgerät, z.B. iPhone |
