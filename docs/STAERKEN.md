# Stärken und Lehren aus ocr-image-filter (MediCalc)

Ausgangspunkt dieses Templates war das Projekt `ocr-image-filter` (MediCalc v6.8): sechs
clientseitige Gesundheits-Tools, die auf Mac und iPhone als PWA laufen. Was sich dort im
Alltag bewährt hat, ist hier übernommen. Was dort Probleme gemacht hat, ist hier behoben.

## 1. Stärken, die übernommen wurden

### Offline und Updates
| # | Stärke | Im Template |
|---|---|---|
| 1 | **Cache-first** für alle eigenen Dateien: Seitenwechsel ohne Netzwerk, sofort da, auch bei schlechtem Empfang | `sw.js` → `sameOrigin()` |
| 2 | **Online nur für Updates:** ein ausdrücklicher „🔄 Update"-Button mit Rückmeldung (Prüfe … / Installiere … / ✓ Aktuell / ✕ Offline), keine Banner, kein Nachfragen | `lib/update.js` |
| 3 | Cache-Name enthält die Version, alte Caches werden beim `activate` gelöscht | `sw.js` |
| 4 | Precache mit `cache: 'reload'` (umgeht den HTTP-Cache) und „alles oder nichts" bei 404. Registrierung mit `updateViaCache: 'none'` | `sw.js`, `lib/update.js` |
| 5 | **Timeouts** für jeden Netzzugriff (hängende WLANs, Captive Portals), getrennte Budgets für Shell, CDN und Installation | `sw.js` |
| 6 | Offline-CDN-Fallback als echter Netzwerkfehler (`Response.error()`): `<script onerror>` und `import()` schlagen sauber fehl statt mit einem leeren 200 | `sw.js` → `cdn()` |
| 7 | `ignoreSearch` für Deep-Links mit Query-String | `sw.js` |
| 8 | Inline-Critical-CSS und `color-scheme`-Meta gegen das weiße Aufblitzen beim Start | alle HTML-Köpfe |

### Daten
| # | Stärke | Im Template |
|---|---|---|
| 9 | **IndexedDB** für Daten (auch Blobs), **localStorage** für API-Schlüssel und kleine Einstellungen | `lib/db.js`, `lib/settings.js` |
| 10 | **Abgleich ohne Server** über eine Datei: Export als ZIP → iOS-Share-Sheet → „In Dateien sichern" (iCloud Drive) → Import auf dem anderen Gerät | `lib/backup.js`, `lib/files.js` |
| 11 | **Import als Diff-Merge:** neu → hinzufügen, leer → ergänzen, abweichend → aktualisieren, **nie löschen**. Davor eine Vorschau mit Checkboxen pro Datensatz. Hin- und Her-Importieren ist idempotent und konvergiert | `lib/merge.js` |
| 12 | **ZIP ohne Library** über `DecompressionStream` und einen eigenen Writer mit CRC32 | `lib/zip.js` |
| 13 | Dateien werden **nach Inhalt erkannt**, nicht nach Namen. `__MACOSX/`, `._*` und `.DS_Store` werden ignoriert | `lib/backup.js` |
| 14 | Reset nur nach Zusammenfassung **und** eingetipptem Bestätigungswort | `resetAll()` |
| 15 | Datum aus lokalen Komponenten statt `toISOString()` (UTC-Falle kurz nach Mitternacht) | `todayIso()` |

### Oberfläche und Plattform
| # | Stärke | Im Template |
|---|---|---|
| 16 | Die Version hat **eine Quelle**: `manifest.json` bzw. der Service Worker, angezeigt im Menü | `getVersion()` |
| 17 | **Ein gemeinsames ☰-Menü** auf allen Seiten: Navigation, Daten, Gefahrenzone, Update | `lib/header-menu.js` |
| 18 | iOS-PWA-Details: `viewport-fit=cover`, Safe-Area-Insets (auch für den Header unter der Dynamic Island), `apple-touch-icon`, `black-translucent` | HTML, `style.css` |
| 19 | Icons **ohne Alphakanal**, `any` und `maskable` getrennt deklariert, zusätzlich 1024 px (der Fix für macOS Tahoe 26) | `manifest.json`, `tools/png.js` |
| 20 | Das Menü bleibt beim Update offen, damit die Statusmeldung am Button sichtbar bleibt | `data-keep-open` |

## 2. Schwachstellen, die das Template behebt

| Problem in ocr-image-filter | Folge | Lösung im Template |
|---|---|---|
| `skipWaiting()` direkt im `install` | Ein Update, das der Browser im Hintergrund findet (bei Navigationen prüft er `sw.js` selbstständig), aktiviert sich sofort und lädt die Seite mitten in der Arbeit neu. Das widerspricht dem eigenen Grundsatz | Kein `skipWaiting()` im `install`. Das Update **wartet** auf den Button. Das Menü zeigt dann „Update installieren (bereit)", ohne ins Netz zu gehen. Ein E2E-Test beweist das |
| `controllerchange` lädt immer neu | Beim allerersten Besuch lädt die Seite einmal unnötig neu | Neu geladen wird nur, wenn die Seite schon gesteuert war oder der Nutzer ein Update ausgelöst hat |
| `activate` löscht **alle** Caches der Origin | Andere Apps auf derselben Origin (z.B. GitHub Pages `user.github.io/a`, `/b`) verlieren ihren Offline-Cache | Gelöscht werden nur Caches mit eigenem Präfix `APP_ID-`. Auch IndexedDB-Name und localStorage-Schlüssel tragen das Präfix |
| Die Version wird an 2–3 Stellen von Hand gepflegt, die Precache-Liste ebenfalls | Vergessene Datei → offline 503. Vergessene Version → kein Update | `npm run bump` ändert beide Stellen. `npm run check` prüft Versionen, IDs, Precache, alle `src`/`href`/`import`-Verweise und die Icons |
| ZIP-Writer ohne UTF-8-Flag | Umlaute in Dateinamen kommen in anderen Tools kaputt an | Flag 0x0800 gesetzt (mit Python `zipfile` geprüft) |
| Keine CRC-Prüfung beim Entpacken | Eine halb heruntergeladene iCloud-Datei würde Datenmüll importieren | CRC und Größe werden pro Eintrag geprüft, mit klarer Meldung |
| Mobil-Erkennung per User-Agent (`/iPad/`) | iPadOS meldet sich als Mac → kein Share-Sheet | Erkennung über die Eingabe: `pointer: coarse` bzw. `maxTouchPoints` |
| Sofortiges `revokeObjectURL` nach `a.click()` | Safari bricht den Download teils ab | Freigabe nach 60 s |
| Share nach langer Datensammlung | Die Nutzergeste ist abgelaufen → `NotAllowedError` | Ein Dialog „Datei ist bereit" holt einen frischen Tipp ein |
| Desktop: Download landet in „Downloads" | Die Datei muss von Hand nach iCloud Drive verschoben werden | Chromium: `showSaveFilePicker` (Ordner direkt wählbar) |
| Google Fonts per `@import` | Netzabhängigkeit und Render-Blockade | Systemschrift |
| `deleteDatabase` wird durch andere Tabs blockiert | „Bitte alle anderen Tabs schließen" | `onversionchange` → Verbindung sofort schließen |
| Kein `navigator.storage.persist()` | Safari löscht Daten von Websites nach 7 Tagen ohne Nutzung, Browser räumen bei Platzmangel auf | `persist()` nach dem ersten Speichern, Status in den Einstellungen |
| Pro Datentyp handgeschriebener Merge-Code (CSV, JSON …), DB-Schemas in `bulk-import.js` dupliziert | Jede Schema-Änderung braucht Änderungen an zwei Stellen | Ein generischer Merge über `STORES` in `lib/config.js`. Blobs werden automatisch ausgelagert |
| Selbst gebaute Overlays mit Inline-Styles | Kein Fokus-Management, Escape fehlt, viel Code | Natives `<dialog>` und `popover` |
| Keine automatisierten Tests | Regressionen fallen erst auf dem iPhone auf | `npm test` (Node) und `npm run test:browser` (Headless Chrome inkl. Offline- und Update-E2E) |
| Ein Precache-Eintrag aus einer Weiterleitung | Safari verweigert die Navigation („redirected response") | Die Antwort wird vor dem Cachen neu verpackt |
| Neue Versionen erkennen keine neueren Backups | Ein alter Stand könnte ein neueres Format falsch lesen | `schemaVersion` im Backup. Eine neuere Version wird mit Hinweis auf das Update abgelehnt, eine ältere über `migrateBackup()` angehoben |

## 3. Bekannte Grenzen (bewusst)

- **Löschungen werden nicht abgeglichen:** Ein auf Gerät A gelöschter Datensatz kommt per Import von
  Gerät B zurück. Das ist der Preis für „Import löscht nie". Bei Bedarf lassen sich Tombstones
  (`deletedAt`) nachrüsten, die der Import als abwählbare Löschung vorschlägt.
- ZIP64 (über 4 GB oder über 65 535 Dateien) wird nicht unterstützt und meldet sich mit einer klaren Fehlermeldung.
- Blob-Gleichheit wird beim Merge über Größe und Typ geprüft, nicht über den Inhalt.
