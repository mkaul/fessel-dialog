# Fessel-Dialog

Sokratischer Dialog durch die zehn Fesseln (saṃyojana) – offline.

Erstellt aus dem Template [offline-app](file:///home/claude/web-app-template-minimal) am 2026-12-12.

## Entwickeln

```bash
npm run serve          # http://127.0.0.1:8000
npm test               # Logik-Tests in Node
npm run test:browser   # Selbsttest + Offline/Update-E2E in Headless Chrome
npm run check          # Version, Precache-Liste, Icons konsistent?
npm run bump           # neue Version (patch | minor | major | x.y.z)
```

Keine Abhängigkeiten, kein Build-Schritt – die Dateien werden so ausgeliefert, wie sie sind.

## Veröffentlichen

Ordner auf einen beliebigen statischen HTTPS-Host legen (z.B. GitHub Pages).
Vor jedem Deploy: `npm run bump` – sonst sehen installierte Apps das Update nicht.

## Wie die App funktioniert

- Läuft offline aus dem Cache. Online nur über ☰ → „Nach Update suchen“.
- Daten in IndexedDB (`lib/db.js`), API-Schlüssel in localStorage (`lib/settings.js`, nie exportiert).
- Geräteabgleich per Datei: ☰ → Exportieren (ZIP/JSON) → z.B. iCloud Drive → auf dem anderen Gerät ☰ → Importieren.

Details: [CLAUDE.md](CLAUDE.md), [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md), [docs/STAERKEN.md](docs/STAERKEN.md).
