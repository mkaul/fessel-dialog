# Fessel-Dialog · Fetter Dialogue

Ein sokratischer Dialog durch die zehn Fesseln (*saṃyojana*, AN 10.13), als Offline-Web-App auf Deutsch und Englisch.
Version 0.2 führt durch alle zehn Fesseln: die drei des Stromeintritts, die beiden affektiven Fesseln des Nichtwiederkehrers und die fünf höheren.

- **Multiple Choice mit Verzweigung.** Wohin es weitergeht, hängt von der Antwort ab und vom bisherigen Stand (gesammelte Befunde, besuchte Fragen, Häufung von Fallstrick-Klassen).
- **Kreise ohne Wiederholung.** Führt eine Antwort zurück zu einer schon gestellten Frage, erscheint sie mit einem Spiegel: was damals gewählt wurde, was seitdem erkannt oder verfehlt wurde, dazu eine eigene Variante des Einleitungstextes. Nach drei Besuchen geht es über einen festgelegten Ausweg weiter.
- **Rückmeldung mit Quellen.** Jede Antwort wird ausgewertet (trifft / teilweise / daneben / Beobachtung). Kanonstellen werden automatisch verlinkt, auf Deutsch zu [palikanon.com](https://www.palikanon.com/) und auf Englisch zu [SuttaCentral](https://suttacentral.net/). Wo [Simply The Seen](https://www.simplytheseen.com/the-ten-fetters.html) (Kevin Schanilec) vom Kanon abweicht, ist das vermerkt.
- **Bezug zu den Near-Misses-Karten.** Fehlsichten sind den sieben Klassen A–G der [Landkarte der Fehlformen](https://mkaul.github.io/near-misses/map-buddha.html) zugeordnet und verlinken auf den passenden Eintrag.
- **Rückmeldung sofort oder gebündelt**, umschaltbar in den Einstellungen. Die Seite „Stand“ zeigt alle Sitzungen, die Befunde pro Fessel, die Klassen und den Verlauf.

## Inhalt bearbeiten

Der Dialog steht in [`data/dialog.js`](data/dialog.js) (Rahmen, Klassen, Fessel 1–3, Ende), [`data/fesseln-4-5.js`](data/fesseln-4-5.js) und [`data/fesseln-6-10.js`](data/fesseln-6-10.js), alle im Format `fessel-dialog/1`:

| Teil | Bedeutung |
|---|---|
| `fetters` | die zehn Fesseln; `active: true` für die schon ausgearbeiteten |
| `classes` | die sieben Fallstrick-Klassen der Near-Misses-Karte |
| `tags` | Befunde, die Antworten vergeben: `insight`, `miss`, `partial`, `open`; mit Fessel, Klasse und Near-Misses-Einträgen |
| `nodes` | Knoten `info`, `question`, `summary`, `end` |

Eine Antwortoption hat `verdict`, `tags`, `text`, `fb` (Rückmeldung) und `next`. `next` ist eine Knoten-ID oder eine Liste
`[{ when: {…}, to }]`; die erste passende Bedingung gewinnt. Bedingungen: `has`, `any`, `not` (Befunde), `visit` (wievielter Besuch),
`visited`, `unvisited` (Knoten), `classMin` (z. B. `{ B: 2 }`). `variants: [{ when, lead }]` ändern, wie eine Frage gelesen wird;
`{last}` setzt die zuletzt gewählte Antwort ein. Jeder Knoten in einem Kreis braucht ein `exit`.

Texte: Leerzeile = Absatz, `[Text](https://…)`, `*pāli*`, `**fett**`; Stellen wie `MN 44`, `SN 22.89`, `AN 3.65`, `Sn 4.9` werden zu Links.

`npm run check` prüft den Graphen: Sprungziele, Erreichbarkeit, jedes Ende erreichbar, Kreise mit Ausweg, beide Sprachen,
definierte Befunde, gültige Near-Misses-IDs. `npm test` läuft außerdem 300 zufällige Wege durch den Dialog.

## Entwickeln

```bash
npm run serve          # http://127.0.0.1:8000
npm test               # Engine, Inhalt, Zufallsläufe, Backup – in Node
npm run test:browser   # Selbsttest + E2E (Dialog, offline, Update) in Headless Chrome
npm run check          # App-Konsistenz + Dialog-Graph
npm run bump           # neue Version (patch | minor | major | x.y.z)
```

Keine Abhängigkeiten, kein Build-Schritt. Aufgebaut auf [web-app-template-minimal](https://github.com/mkaul/web-app-template-minimal).

| Datei | Aufgabe |
|---|---|
| `lib/engine.js` | Zustand, Bedingungen, Sprünge, Spiegel bei Rückkehr, Zusammenfassungen, Validierung (rein, ohne DOM) |
| `lib/richtext.js` | Markup und Kanon-Links (rein) |
| `lib/render.js` | DOM-Bausteine: Rückmeldung, Befunde, Klassen, Zusammenfassung |
| `lib/i18n.js` | Sprache, Rückmeldemodus, Oberflächentexte DE/EN |
| `lib/session.js` | Sitzungen in IndexedDB |
| `app.js`, `stand.js`, `settings.js` | die drei Seiten |
| `tools/check-dialog.mjs` | Graph-Prüfung (Teil von `npm run check`) |

## Veröffentlichen

Auf GitHub Pages: Settings → Pages → Branch `main`, Ordner `/`. Vor jedem Deploy `npm run bump`, sonst sehen installierte Apps das Update nicht.

## Grenzen

- Kanonstellen sind gegen Übersetzungen geprüft (Access to Insight, dhammatalks.org, palikanon.com, SuttaCentral), nicht gegen eine Pāli-Edition.
- Schanilecs Einzelseiten zu Fessel 4 und 5 waren beim Schreiben nicht abrufbar; dort stützt sich der Dialog auf seine Übersichtsseite.
- Wo der Dialog nonduale Lehren mit kanonischen Begriffen vergleicht (etwa grenzenloses Bewusstsein und die siebte Fessel), ist das als Deutung gekennzeichnet.
