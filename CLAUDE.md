# CLAUDE.md – Regeln für dieses Projekt

Offline-first Web-App ohne Abhängigkeiten und ohne Build. UI-Sprache Deutsch, Code-Kommentare Englisch.
Architektur: docs/ARCHITEKTUR.md · Hintergrund: docs/STAERKEN.md

## Fessel-Dialog

- Inhalt nur in `data/`: `dialog.js` (Rahmen, Klassen, Fessel 1–3, Ende), `fesseln-4-5.js`, `fesseln-6-10.js`
  (Format `fessel-dialog/1`, siehe README). Jeder Text braucht `de` und `en`.
- Logik nur in `lib/engine.js` (rein, Node-testbar). Die Seiten rendern, was die Engine liefert.
- Nach jeder Inhaltsänderung `npm run check` (Graph) und `npm test` (u. a. 300 Zufallsläufe).
- Maßstab der Rückmeldungen ist der Pāli-Kanon. Abweichungen von Simply The Seen ausdrücklich kennzeichnen.
  Kanonstellen vor dem Eintragen gegen eine Übersetzung prüfen.
- Klassen A–G und `map`-IDs folgen der Near-Misses-Karte `map-buddha.html`; neue IDs in `tools/check-dialog.mjs` nachtragen.

## Grundsätze (nicht verhandelbar)

1. **Offline zuerst.** Die App darf im Normalbetrieb nie auf das Netz warten. Online geht sie nur über
   den Update-Button (lib/update.js) und über ausdrückliche Nutzeraktionen wie einen API-Aufruf.
   Kein Polling, keine „Neue Version"-Banner, keine automatische Aktivierung neuer Versionen.
2. **Native APIs vor Libraries.** Bevor eine Abhängigkeit dazukommt, prüfen, ob der Browser es kann
   (CompressionStream, `<dialog>`, popover, Intl, structuredClone, crypto.randomUUID, File System Access …).
   Ist eine CDN-Library unvermeidlich: exakte Version pinnen, Host in `CDN_ORIGINS` (sw.js) eintragen,
   `crossorigin="anonymous"` setzen.
3. **Keine Web-Fonts und keine externen Stylesheets** (Systemschrift).
4. **Import löscht nie.** Neue Datensätze werden hinzugefügt, leere Felder ergänzt, abweichende aktualisiert.
   Ist der lokale Stand neuer, wird die Änderung vorgeschlagen, ist aber abgewählt. Vor dem Schreiben kommt
   immer die Vorschau. Löschen ist nur eine lokale, bestätigte Aktion.
5. **Secrets (API-Schlüssel) nur in localStorage** über lib/settings.js. Sie gehören nie in IndexedDB oder in einen Export.
6. **Dateien nach Inhalt erkennen, nicht nach Namen** (ZIP-Magic, `format`-Feld im JSON).

## Checkliste bei Änderungen

- Neue ausgelieferte Datei (HTML/JS/CSS/Bild): in `PRECACHE_URLS` in sw.js eintragen. `npm run check` findet Lücken.
- Neue Seite: zusätzlich `PAGES` in lib/config.js ergänzen, den Kopf von index.html übernehmen
  (Meta-Tags, Inline-Hintergrund) und `registerServiceWorker()` sowie `mountHeaderMenu()` aufrufen.
- Datenmodell ändern: `STORES` in lib/config.js anpassen und `DB_VERSION` +1. Umbauten bestehender
  Daten gehören in `upgradeDb()`. Ändert sich die Form exportierter Datensätze, `SCHEMA_VERSION` +1 und
  `migrateBackup()` ergänzen. Alte Backups müssen importierbar bleiben.
- Datensätze brauchen einen stabilen Schlüssel (`crypto.randomUUID()`) und `updatedAt` (ISO-String).
  Sonst funktioniert der Abgleich zwischen Geräten nicht.
- Blobs (Bilder, Dateien) direkt im Datensatz speichern. Der Export legt sie automatisch als Dateien ins ZIP.
- Datumsangaben für Dateinamen und Anzeige aus lokalen Komponenten bilden (`todayIso()` in lib/ui.js),
  nicht aus `toISOString().slice(0, 10)`, denn das ist UTC.
- Eingabefelder brauchen mindestens 16px Schrift (sonst zoomt iOS) und Touch-Ziele mindestens 44px.
- Pure Logik in eigene Module ohne DOM schreiben und in tests/suite.js testen. Browser-spezifisches
  bekommt `env: 'browser'`.
- Fetch-Aufrufe zu APIs: `signal: AbortSignal.timeout(ms)` setzen. Der Service Worker fängt sie nicht ab.

## Vor jedem Release

```bash
npm run bump      # sonst sehen installierte Apps kein Update
npm test
npm run test:browser
```
