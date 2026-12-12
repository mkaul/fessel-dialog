// Content of the Fessel-Dialog — format `fessel-dialog/1`.
//
// Edit freely; `npm run check` validates the graph (targets, reachability,
// loops, tags, both languages). Markup in texts: blank line = paragraph,
// [label](url), *pāli*, **bold**; canon references like "MN 44" or
// "SN 22.89" become links automatically (lib/richtext.js).
//
// Node:   { fetter, kind: info|question|summary|end, title, text, q,
//           options: [{ id, verdict: right|partial|miss|open, tags, text, fb, next }],
//           next (info/summary), variants: [{ when, lead, q?, text? }], exit }
// next / exit: node id, or [{ when: {has, any, not, visit, visited, unvisited, classMin}, to }]
// Tags:   findings collected by answers; kind insight|miss|partial|open,
//         class A–G = pitfall class of the Near-Misses maps, map = entry ids
//         in map-buddha.html.

import * as F45 from './fesseln-4-5.js';
import * as F610 from './fesseln-6-10.js';

const L = (de, en) => ({ de, en });

const STS = 'https://www.simplytheseen.com/';

// Shared routes (first matching branch wins).
const AFTER_MN2 = [
  { when: { unvisited: ['f1-khemaka'] }, to: 'f1-khemaka' },
  { when: { unvisited: ['f1-gewahrsein'] }, to: 'f1-gewahrsein' },
  { to: 'f1-pruefstein' },
];
const AFTER_VINNANA = [
  { when: { has: ['f2-gewahrsein-antwort'] }, to: 'f2-nahrung' },
  { when: { unvisited: ['f1-mn2'] }, to: 'f1-mn2' },
  { when: { unvisited: ['f1-khemaka'] }, to: 'f1-khemaka' },
  { to: 'f1-pruefstein' },
];
const AFTER_16 = [
  { when: { unvisited: ['f2-nahrung'] }, to: 'f2-nahrung' },
  { when: { unvisited: ['f2-schanilec'] }, to: 'f2-schanilec' },
  { to: 'f2-wo' },
];
const AFTER_MITTE = [
  { when: { unvisited: ['f3-meditation'] }, to: 'f3-meditation' },
  { to: 'f3-schanilec' },
];
const F3_EXIT = [
  { when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' },
  { when: { unvisited: ['f3-meditation'] }, to: 'f3-meditation' },
  { to: 'f3-pruefstein' },
];

export default {
  format: 'fessel-dialog/1',
  version: 2,
  modified: '2026-12-12',
  langs: ['de', 'en'],
  start: 'start',

  fetters: {
    1: { pali: 'sakkāya-diṭṭhi', group: 'lower', active: true, name: L('Persönlichkeitsansicht', 'Identity view') },
    2: { pali: 'vicikicchā', group: 'lower', active: true, name: L('Zweifel', 'Doubt') },
    3: { pali: 'sīlabbata-parāmāsa', group: 'lower', active: true, name: L('Hängen an Regeln und Riten', 'Grasping at rules and rites') },
    4: { pali: 'kāma-rāga', group: 'lower', active: true, name: L('Sinnenbegehren', 'Sensual desire') },
    5: { pali: 'vyāpāda', group: 'lower', active: true, name: L('Übelwollen', 'Ill will') },
    6: { pali: 'rūpa-rāga', group: 'higher', active: true, name: L('Begehren nach Form', 'Desire for form') },
    7: { pali: 'arūpa-rāga', group: 'higher', active: true, name: L('Begehren nach Formlosem', 'Desire for the formless') },
    8: { pali: 'māna', group: 'higher', active: true, name: L('Dünkel („ich bin“)', 'Conceit (“I am”)') },
    9: { pali: 'uddhacca', group: 'higher', active: true, name: L('Unruhe', 'Restlessness') },
    10: { pali: 'avijjā', group: 'higher', active: true, name: L('Nichtwissen', 'Ignorance') },
  },

  // The seven pitfall classes of the Near-Misses map "Landkarte der Fehlformen".
  classes: {
    A: { name: L('Verdinglichung', 'Reification'), q: L('Wird etwas Bleibendes gesetzt, das ich „eigentlich“ bin?', 'Is something lasting posited that I “really” am?') },
    B: { name: L('Vernichtung', 'Annihilation'), q: L('Wird aus „kein Selbst“ ein „nichts zählt“ oder „mit dem Tod ist alles aus“?', 'Does “no self” turn into “nothing matters” or “death ends everything”?') },
    C: { name: L('Ebenenkollaps', 'Level collapse'), q: L('Wird eine Aussage der letzten Ebene benutzt, um Ethik, Verantwortung oder Übung außer Kraft zu setzen?', 'Is an ultimate-level statement used to suspend ethics, responsibility or practice?') },
    D: { name: L('Mittel als Ziel', 'Means as end'), q: L('Wird ein Zustand, eine Technik oder eine Karte zum Ziel?', 'Is a state, a technique or a map becoming the goal?') },
    E: { name: L('Ich durch die Hintertür', 'The self through the back door'), q: L('Wer hat die Einsicht? Wird Erwachen besessen, gesammelt oder vorgezeigt?', 'Who has the insight? Is awakening owned, collected or displayed?') },
    F: { name: L('Naher Feind im Herzen', 'Near enemy in the heart'), q: L('Ist es Gleichmut oder Gleichgültigkeit? Wird gefühlt oder umgangen?', 'Is it equanimity or indifference? Is it felt or bypassed?') },
    G: { name: L('Entkontextualisierung', 'Decontextualisation'), q: L('Fehlt rechte Ansicht, sīla oder das Ziel, das Ende von dukkha?', 'Is right view, sīla or the goal, the end of dukkha, missing?') },
  },

  // Names of the Near-Misses entries referred to by tags (map-buddha.html).
  nearMisses: {
    glas: L('Universales Bewusstsein hinter den Erscheinungen', 'Universal consciousness behind appearances'),
    zeuge: L('Der Zeuge als neuer Standort', 'The witness as a new standpoint'),
    inflation: L('Inflation: „Ich bin das Absolute“', 'Inflation: “I am the Absolute”'),
    hongaku: L('„Schon erleuchtet, also keine Übung“', '“Already enlightened, so no practice”'),
    antinom: L('Antinomismus', 'Antinomianism'),
    niemand: L('„Niemand da, nichts zu tun“', '“Nobody here, nothing to do”'),
    aal: L('Aalwinden: sich auf nichts festlegen', 'Eel-wriggling: committing to nothing'),
    bypass: L('Spirituelles Umgehen', 'Spiritual bypassing'),
    mcmind: L('Achtsamkeit als Wellness', 'Mindfulness as wellness'),
    nihil: L('Leerheit als Nichts', 'Emptiness as nothingness'),
    reduktiv: L('Reduktiver Säkularbuddhismus', 'Reductive secular Buddhism'),
    depers: L('Abgeschaltetes Fühlen als Erwachen', 'Switched-off feeling as awakening'),
    zenwar: L('„Kein Selbst, also tötet niemand“', '“No self, so nobody kills”'),
    egotot: L('„Das Ego töten“', '“Killing the ego”'),
    stufen: L('Erleuchtung als Leistungssport', 'Awakening as competitive sport'),
    spirmat: L('Spiritueller Materialismus', 'Spiritual materialism'),
    jhana: L('Versenkung als Ziel', 'Absorption as the goal'),
    einverstanden: L('„Mit allem einverstanden sein“', '“Agreeing with everything”'),
    perennial: L('Perennialismus und Neo-Vedānta', 'Perennialism and Neo-Vedānta'),
  },

  tags: {
    // Prolog
    'p-ueberzeugung': { kind: 'partial', label: L('Fessel nur als Überzeugung gelesen', 'Fetter read only as a belief') },
    'p-verhalten': { kind: 'miss', class: 'D', map: ['egotot'], label: L('Fessel als Verhalten, das man abstellt', 'Fetter as a behaviour to be stopped') },
    'p-bindung': { kind: 'insight', label: L('Fessel als Bindung mit latenter Neigung', 'Fetter as a bond with a latent tendency') },
    'p-bild': { kind: 'miss', class: 'G', label: L('Fesseln nur als Bild genommen', 'Fetters taken as a mere image') },
    'p-praetrans': { kind: 'miss', label: L('„Noch nicht“ mit „nicht mehr“ verwechselt (Prä/Trans)', '“Not yet” confused with “no longer” (pre/trans)') },
    'p-anusaya': { kind: 'insight', label: L('Die Neigung wirkt auch ohne Ansicht (MN 64)', 'The tendency works even without the view (MN 64)') },
    'p-saeugling-sinnlos': { kind: 'miss', class: 'C', label: L('„Kein Selbst“ gegen eine Frage der Übung gesetzt', '“No self” used against a question of practice') },

    // Fetter 1
    'f1-gefuehl': { fetter: 1, kind: 'miss', class: 'F', map: ['depers'], label: L('Ich-Gefühl mit Ich-Ansicht verwechselt', 'Sense of self confused with self-view') },
    'f1-zwanzig': { fetter: 1, kind: 'insight', label: L('Persönlichkeitsansicht in 20 Formen (MN 44)', 'Identity view in 20 forms (MN 44)') },
    'f1-niemand': { fetter: 1, kind: 'miss', class: 'C', map: ['niemand'], label: L('„Niemand handelt“', '“Nobody acts”') },
    'f1-kein-selbst': { fetter: 1, kind: 'miss', class: 'B', map: ['nihil'], label: L('„Kein Selbst“ als Lehrsatz', '“No self” as a doctrine') },
    'f1-gewahrsein-selbst': { fetter: 1, kind: 'miss', class: 'A', map: ['glas', 'zeuge'], label: L('Gewahrsein als Selbst', 'Awareness as self') },
    'f1-gewahrsein-erkannt': { fetter: 1, kind: 'insight', label: L('Gewahrsein-als-Selbst als eine der 20 Formen erkannt', 'Awareness-as-self recognised as one of the 20 forms') },
    'f1-zwischenstufe': { fetter: 1, kind: 'partial', class: 'D', map: ['zeuge'], label: L('Zeugenposition als Zwischenstufe', 'Witness position as an intermediate stage') },
    'f1-reines-bewusstsein': { fetter: 1, kind: 'miss', class: 'A', map: ['glas'], label: L('Reines Bewusstsein jenseits der Bedingungen', 'Pure consciousness beyond conditions') },
    'f1-bedingt': { fetter: 1, kind: 'insight', label: L('Bewusstsein ist bedingt entstanden (MN 38)', 'Consciousness is dependently arisen (MN 38)') },
    'f1-reduktiv': { fetter: 1, kind: 'miss', class: 'B', map: ['reduktiv'], label: L('Bewusstsein auf Neuronen reduziert', 'Consciousness reduced to neurons') },
    'f1-mn2-erkannt': { fetter: 1, kind: 'insight', label: L('Auch „ich habe kein Selbst“ ist eine Ansicht (MN 2)', '“I have no self” is a view too (MN 2)') },
    'f1-offenlassen': { fetter: 1, kind: 'partial', class: 'C', map: ['aal'], label: L('Schweigen als Unentschiedenheit gelesen', 'Silence read as indecision') },
    'f1-anatta-pruefung': { fetter: 1, kind: 'insight', label: L('Anattā als Prüfung der Angemessenheit (SN 22.59)', 'Anattā as a test of fittingness (SN 22.59)') },
    'f1-technik': { fetter: 1, kind: 'partial', class: 'B', map: ['egotot'], label: L('Anattā als Technik, das Ich aufzulösen', 'Anattā as a technique to dissolve the self') },
    'f1-weiss-nicht': { fetter: 1, kind: 'miss', class: 'G', label: L('Schweigen als Unwissen gelesen', 'Silence read as not knowing') },
    'f1-zwei-extreme': { fetter: 1, kind: 'insight', label: L('Schweigen zwischen Ewigkeit und Vernichtung (SN 44.10)', 'Silence between eternalism and annihilation (SN 44.10)') },
    'f1-unsagbar': { fetter: 1, kind: 'partial', label: L('Schweigen als bloße Unsagbarkeit', 'Silence as mere ineffability') },
    'f1-khemaka-irrtum': { fetter: 1, kind: 'miss', class: 'E', map: ['inflation'], label: L('„Wer kein Selbst sieht, ist frei“', '“Whoever sees no self is free”') },
    'f1-ditthi-mana': { fetter: 1, kind: 'insight', label: L('Ansicht (1) und Dünkel „ich bin“ (8) unterschieden', 'View (1) and conceit “I am” (8) distinguished') },
    'f1-sprache': { fetter: 1, kind: 'partial', label: L('Dünkel mit Sprachkonvention verwechselt', 'Conceit confused with linguistic convention') },
    'f1-widerspruch': { fetter: 1, kind: 'partial', label: L('Aufbau- und Abbaureihenfolge gegeneinander gestellt', 'Order of building and of dismantling set against each other') },
    'f1-reihenfolge': { fetter: 1, kind: 'insight', label: L('Aufbau und Abbau laufen gegenläufig', 'Building and dismantling run in opposite directions') },
    'f1-kanon-ueberholt': { fetter: 1, kind: 'miss', class: 'G', label: L('Kanon für überholt erklärt', 'Canon declared outdated') },
    'f1-cetana': { fetter: 1, kind: 'insight', label: L('Absicht ist Kamma, ohne Täter-Selbst (AN 6.63)', 'Intention is kamma, without a doer-self (AN 6.63)') },
    'f1-nachher-niemand': { fetter: 1, kind: 'miss', class: 'E', label: L('Sonderstatus der „Durchschauten“', 'Special status for those who have “seen through”') },
    'f1-ebenenkollaps': { fetter: 1, kind: 'miss', class: 'C', map: ['zenwar'], label: L('Letzte Ebene gegen Ethik ausgespielt', 'Ultimate level played off against ethics') },
    'f1-leerheit-ethik': { fetter: 1, kind: 'insight', label: L('Leerheit begründet Ethik (MMK 24.18)', 'Emptiness grounds ethics (MMK 24.18)') },
    'f1-gefaehrlich-wahr': { fetter: 1, kind: 'partial', class: 'C', map: ['zenwar'], label: L('„Wahr, aber gefährlich“', '“True, but dangerous”') },
    'f1-anker-rupa': { fetter: 1, kind: 'open', label: L('Anker: Körper', 'Anchor: body') },
    'f1-anker-vedana': { fetter: 1, kind: 'open', label: L('Anker: Gefühl', 'Anchor: feeling') },
    'f1-anker-sanna': { fetter: 1, kind: 'open', label: L('Anker: Wahrnehmen und Erkennen', 'Anchor: perceiving and recognising') },
    'f1-anker-sankhara': { fetter: 1, kind: 'open', label: L('Anker: Wollen und Entscheiden', 'Anchor: willing and deciding') },
    'f1-anker-vinnana': { fetter: 1, kind: 'open', label: L('Anker: Gewahrsein', 'Anchor: awareness') },
    'f1-anker-keiner': { fetter: 1, kind: 'open', label: L('Anker: „keiner“', 'Anchor: “none”') },
    'f1-zustand': { fetter: 1, kind: 'miss', class: 'D', map: ['jhana'], label: L('Stromeintritt an Zuständen gemessen', 'Stream-entry measured by states') },
    'f1-stufen': { fetter: 1, kind: 'miss', label: L('Stufen verwechselt (Fessel 4/5 statt 1)', 'Stages confused (fetters 4/5 instead of 1)') },
    'f1-zeichen-sn55': { fetter: 1, kind: 'insight', label: L('Zeichen des Stromeintritts: Vertrauen und Sittlichkeit (SN 55.1)', 'Marks of stream-entry: confidence and virtue (SN 55.1)') },
    'f1-selbstzeugnis': { fetter: 1, kind: 'partial', class: 'E', map: ['spirmat'], label: L('Selbstbeglaubigung', 'Self-certification') },

    // Fetter 2
    'f2-pruefen-verboten': { fetter: 2, kind: 'miss', class: 'G', label: L('Jeder Zweifel als Fessel', 'Every doubt taken as the fetter') },
    'f2-was-erkannt': { fetter: 2, kind: 'insight', label: L('Zweifel als Unschlüssigkeit und Ich-Fragen (MN 2)', 'Doubt as indecision and self-questions (MN 2)') },
    'f2-selbstzweifel': { fetter: 2, kind: 'partial', label: L('Fessel als Selbstzweifel psychologisiert', 'Fetter psychologised as self-doubt') },
    'f2-studium': { fetter: 2, kind: 'miss', class: 'D', label: L('Zweifel durch Studium beseitigen', 'Removing doubt through study') },
    'f2-kalama-widerspruch': { fetter: 2, kind: 'miss', class: 'G', label: L('Kālāma-Rede als Widerspruch gelesen', 'Kālāma discourse read as a contradiction') },
    'f2-pruefzweifel': { fetter: 2, kind: 'insight', label: L('Prüfender Zweifel vs. lähmende Unschlüssigkeit (AN 3.65)', 'Testing doubt vs. paralysing indecision (AN 3.65)') },
    'f2-kalama-freibrief': { fetter: 2, kind: 'miss', class: 'G', label: L('Kālāma-Rede als Freibrief', 'Kālāma discourse as a licence') },
    'f2-zufall': { fetter: 2, kind: 'miss', class: 'G', label: L('Verbindung von Zweifel und Ich für Zufall gehalten', 'Link between doubt and self taken as chance') },
    'f2-zweifel-ich': { fetter: 2, kind: 'insight', label: L('Die Ich-Fragen fallen mit ihrer Voraussetzung (SN 12.20)', 'The self-questions fall with their premise (SN 12.20)') },
    'f2-gewahrsein-antwort': { fetter: 2, kind: 'miss', class: 'A', map: ['glas'], label: L('„Was bin ich?“ mit „Gewahrsein“ beantwortet', '“What am I?” answered with “awareness”') },
    'f2-yoniso': { fetter: 2, kind: 'insight', label: L('Weise Aufmerksamkeit hungert Zweifel aus (SN 46.51)', 'Wise attention starves doubt (SN 46.51)') },
    'f2-blinder-glaube': { fetter: 2, kind: 'miss', label: L('Blinder Glaube als Zweifelsfreiheit', 'Blind faith as freedom from doubt') },
    'f2-unterdruecken': { fetter: 2, kind: 'partial', class: 'F', map: ['bypass'], label: L('Zweifel unterdrückt', 'Doubt suppressed') },
    'f2-nichts-tun': { fetter: 2, kind: 'partial', label: L('Am Zweifel nichts tun, bis er von selbst fällt', 'Doing nothing about doubt until it falls by itself') },
    'f2-glaube-zuerst': { fetter: 2, kind: 'miss', label: L('Glaube vor Prüfung', 'Faith before testing') },
    'f2-beides': { fetter: 2, kind: 'insight', label: L('Zweifel als Hindernis und als Fessel unterschieden', 'Doubt as hindrance and as fetter distinguished') },
    'f2-wo-lehre': { fetter: 2, kind: 'open', label: L('Zweifel an Lehrinhalten', 'Doubt about teachings') },
    'f2-wo-methode': { fetter: 2, kind: 'open', label: L('Zweifel an der Methode', 'Doubt about the method') },
    'f2-wo-ich': { fetter: 2, kind: 'open', label: L('Zweifel an mir selbst', 'Doubt about myself') },
    'f2-wo-lehrer': { fetter: 2, kind: 'open', label: L('Zweifel an Lehrern', 'Doubt about teachers') },
    'f2-wo-sicher': { fetter: 2, kind: 'open', label: L('„Kaum Zweifel, ich bin sicher“', '“Hardly any doubt, I am sure”') },
    'f2-gewissheit-gleich': { fetter: 2, kind: 'miss', class: 'E', label: L('Gewissheit mit Vertrauen gleichgesetzt', 'Certainty equated with confidence') },
    'f2-avecca': { fetter: 2, kind: 'insight', label: L('Geprüftes Vertrauen (MN 47, SN 55.1)', 'Verified confidence (MN 47, SN 55.1)') },
    'f2-gefuehl-sicherheit': { fetter: 2, kind: 'miss', label: L('Vertrauen an einem Gefühl gemessen', 'Confidence measured by a feeling') },

    // Fetter 3
    'f3-regeln-weg': { fetter: 3, kind: 'miss', class: 'C', map: ['antinom'], label: L('Regeln mit der Fessel verwechselt', 'Rules confused with the fetter') },
    'f3-paramasa': { fetter: 3, kind: 'insight', label: L('Die Fessel ist das Ergreifen (parāmāsa)', 'The fetter is the grasping (parāmāsa)') },
    'f3-meditation-ausgenommen': { fetter: 3, kind: 'miss', class: 'D', map: ['jhana', 'mcmind'], label: L('Meditation von der Fessel ausgenommen', 'Meditation exempted from the fetter') },
    'f3-meditation-weg': { fetter: 3, kind: 'partial', class: 'D', map: ['jhana'], label: L('Meditation für nicht ergreifbar gehalten', 'Meditation held to be ungraspable') },
    'f3-gewohnheit': { fetter: 3, kind: 'partial', class: 'G', label: L('Fessel auf Gewohnheiten verschoben (Schanilec)', 'Fetter shifted to habits (Schanilec)') },
    'f3-regeln-spaeter': { fetter: 3, kind: 'miss', class: 'C', map: ['antinom'], label: L('Ethik als Leiter, die man wegwirft', 'Ethics as a ladder to be thrown away') },
    'f3-aparamattha': { fetter: 3, kind: 'insight', label: L('Sittlichkeit, nicht ergriffen (aparāmaṭṭha, SN 55.1)', 'Virtue not grasped (aparāmaṭṭha, SN 55.1)') },
    'f3-kanon-spaet': { fetter: 3, kind: 'miss', class: 'G', map: ['reduktiv'], label: L('Ethik als späterer Zusatz abgetrennt', 'Ethics split off as a later addition') },
    'f3-gleichgueltig': { fetter: 3, kind: 'miss', class: 'C', map: ['hongaku'], label: L('„Dann ist Üben egal“', '“Then practice doesn’t matter”') },
    'f3-floss': { fetter: 3, kind: 'insight', label: L('Übung als Floß (MN 22, Sn 4.9)', 'Practice as a raft (MN 22, Sn 4.9)') },
    'f3-mehr-uebung': { fetter: 3, kind: 'miss', class: 'D', map: ['stufen'], label: L('Mehr Übung reinigt', 'More practice purifies') },
    'f3-pruefkriterium': { fetter: 3, kind: 'insight', label: L('Prüfstein für jede Übung (AN 3.78)', 'Touchstone for any practice (AN 3.78)') },
    'f3-nicht-ueben': { fetter: 3, kind: 'miss', class: 'C', map: ['hongaku'], label: L('Nicht-Üben als Weg', 'Not practising as the path') },
    'f3-hongaku': { fetter: 3, kind: 'miss', class: 'C', map: ['hongaku'], label: L('„Schon erleuchtet, also keine Übung“', '“Already awakened, so no practice”') },
    'f3-weg': { fetter: 3, kind: 'insight', label: L('Kein Kernholz ohne Rinde (MN 64)', 'No heartwood without bark (MN 64)') },
    'f3-hongaku-elite': { fetter: 3, kind: 'partial', class: 'E', label: L('„Gilt nur für die, die es erkannt haben“', '“Only for those who have realised it”') },
    'f3-anker-meditation': { fetter: 3, kind: 'open', label: L('Halt: tägliche Meditation', 'Hold: daily meditation') },
    'f3-anker-studium': { fetter: 3, kind: 'open', label: L('Halt: Studium der Texte', 'Hold: studying the texts') },
    'f3-anker-ethik': { fetter: 3, kind: 'open', label: L('Halt: ethische Regeln', 'Hold: ethical rules') },
    'f3-anker-ritual': { fetter: 3, kind: 'open', label: L('Halt: Rituale', 'Hold: rituals') },
    'f3-anker-nichts': { fetter: 3, kind: 'open', label: L('Halt: „an nichts“', 'Hold: “nothing”') },
    'f3-nur-identifikation': { fetter: 3, kind: 'miss', class: 'G', label: L('Dritte Fessel nur als Identifikation gelesen', 'Third fetter read only as identification') },
    'f3-ethik-bleibt': { fetter: 3, kind: 'insight', label: L('Sittlichkeit bleibt und trägt', 'Virtue remains and carries') },
    'f3-ethik-relativ': { fetter: 3, kind: 'miss', class: 'C', map: ['antinom'], label: L('Ethik nur auf der relativen Ebene', 'Ethics only on the relative level') },

    // Fetters 4–10: data/fesseln-4-5.js, data/fesseln-6-10.js
    ...F45.tags,
    ...F610.tags,
  },

  nodes: {
    // ── Prolog ──────────────────────────────────────────────────────────────
    start: {
      kind: 'info',
      title: L('Zehn Fesseln, Schritt für Schritt', 'Ten fetters, step by step'),
      text: L(
`Der Buddha nennt zehn Fesseln (*saṃyojana*), die an das Werden binden: fünf niedere und fünf höhere (AN 10.13). Dieser Dialog führt durch alle zehn: zuerst die drei, die nach MN 2 zusammen beim Stromeintritt fallen, dann die beiden affektiven Fesseln des Nichtwiederkehrers und zuletzt die fünf höheren.

Du beantwortest Fragen mit mehreren Antwortmöglichkeiten. Jede Antwort wird ausgewertet: Was trifft, was ist ungenau, was liegt knapp daneben? Wohin es weitergeht, hängt von deiner Antwort ab und von dem, was sich bisher gezeigt hat. Kommst du an eine Frage zurück, steht sie nicht unverändert da, sondern mit dem, was sich inzwischen ergeben hat.

Fehlsichten werden den sieben Klassen der [Near-Misses-Landkarten](https://mkaul.github.io/near-misses/) zugeordnet, von A (Verdinglichung) bis G (Entkontextualisierung). Wo Kevin Schanilec ([Simply The Seen](${STS}the-ten-fetters.html)) vom Kanon abweicht, ist das vermerkt. Maßstab ist der Pāli-Kanon.

Es geht nicht um Punkte. Eine falsche Antwort, die du wirklich vertrittst, bringt mehr als eine richtige, die du nur wiedererkennst.`,
`The Buddha names ten fetters (*saṃyojana*) that bind to becoming: five lower and five higher (AN 10.13). This dialogue goes through all ten: first the three that, according to MN 2, fall together at stream-entry, then the two affective fetters of the non-returner, and finally the five higher ones.

You answer multiple-choice questions. Each answer is evaluated: what hits, what is imprecise, what lands just beside the mark? Where you go next depends on your answer and on what has emerged so far. If you come back to a question, it is not shown unchanged but together with what has happened since.

Wrong views are assigned to the seven classes of the [Near Misses maps](https://mkaul.github.io/near-misses/), from A (reification) to G (decontextualisation). Where Kevin Schanilec ([Simply The Seen](${STS}the-ten-fetters.html)) departs from the canon, this is noted. The yardstick is the Pāli Canon.

This is not about points. A wrong answer you really hold teaches more than a right one you merely recognise.`),
      next: 'p-natur',
    },

    'p-natur': {
      kind: 'question',
      title: L('Was ist eine Fessel?', 'What is a fetter?'),
      text: L(
`Bevor es um einzelne Fesseln geht, eine Frage zur Sache selbst. Die Antwort entscheidet, wie man mit allen zehn umgeht.`,
`Before turning to individual fetters, a question about the thing itself. The answer decides how one deals with all ten.`),
      q: L('Was ist eine Fessel (*saṃyojana*) im Sinn des Kanons?', 'What is a fetter (*saṃyojana*) in the sense of the canon?'),
      variants: [
        { when: { visit: 2, has: ['p-praetrans'] },
          lead: L(
`Du hast eben gesagt, der Säugling sei frei von der ersten Fessel, weil er noch keinen Begriff von „ich“ hat. Wenn das stimmte, gäbe es eine Fessel nur im Denken. Prüfe deine Antwort auf diese Frage mit diesem Ergebnis im Blick.`,
`You just said the infant is free of the first fetter because it has no concept of “I” yet. If that were so, a fetter would exist only in thought. Check your answer to this question with that result in mind.`) },
        { when: { visit: 2, has: ['p-saeugling-sinnlos'] },
          lead: L(
`Du hast die Frage nach dem Säugling für sinnlos erklärt, weil es kein Selbst gibt. Aber der Buddha stellt sie selbst (MN 64). Was müsste eine Fessel sein, damit die Frage Sinn hat?`,
`You declared the question about the infant meaningless because there is no self. But the Buddha asks it himself (MN 64). What would a fetter have to be for the question to make sense?`) },
        { when: { visit: 2 },
          lead: L(`Zurück zur Grundfrage. Beim letzten Mal hast du „{last}“ gewählt.`, `Back to the basic question. Last time you chose “{last}”.`) },
      ],
      exit: 'f1-was',
      options: [
        { id: 'a', verdict: 'partial', tags: ['p-ueberzeugung'], next: 'p-saeugling',
          text: L('Eine falsche Überzeugung über mich selbst. Wer sie durchschaut, ist sie los.', 'A false belief about myself. Whoever sees through it is free of it.'),
          fb: L(
`Teilweise. So liest Kevin Schanilec alle zehn Fesseln: als Illusionen und Überzeugungen, Verhalten sei nur ihr Symptom ([Simply The Seen](${STS}the-ten-fetters.html)). Für die erste Fessel stimmt das fast, sie heißt *sakkāya-diṭṭhi*, Persönlichkeits-*ansicht*. Aber Sinnenbegehren, Übelwollen, Dünkel und Unruhe sind keine Ansichten.

Die Abhidhamma-Tradition unterscheidet deshalb, was durch Sehen aufgegeben wird und was durch Entfaltung. MN 64 zeigt den Grund: Auch wer keine Überzeugung hat, trägt die Neigung (*anusaya*) in sich.`,
`Partly. This is how Kevin Schanilec reads all ten fetters: as illusions and beliefs, with behaviour merely their symptom ([Simply The Seen](${STS}the-ten-fetters.html)). For the first fetter that is nearly right; it is called *sakkāya-diṭṭhi*, identity *view*. But sensual desire, ill will, conceit and restlessness are not views.

The Abhidhamma tradition therefore distinguishes what is abandoned by seeing from what is abandoned by development. MN 64 shows why: even someone without any belief carries the tendency (*anusaya*).`) },
        { id: 'b', verdict: 'miss', tags: ['p-verhalten'], next: 'p-saeugling',
          text: L('Ein schädliches Verhalten wie Gier oder Zorn, das man durch Disziplin abstellt.', 'A harmful behaviour like greed or anger that one stops through discipline.'),
          fb: L(
`Daneben. Verhalten ist an einer Fessel beteiligt, aber es ist nicht die Fessel. Wer Gier nur unterdrückt, lässt die Neigung (*anusaya*) ruhen, statt sie aufzulösen, und unter Druck kehrt sie zurück. Der Kanon setzt tiefer an, bei der Bindung und der latenten Neigung (MN 64). Auf der Karte ist das die untere Hälfte, „Übung ohne Lassen“: viel Einsatz, aber das Lassen fehlt.`,
`Off the mark. Behaviour is involved in a fetter, but it is not the fetter. Whoever merely suppresses greed lets the tendency (*anusaya*) rest instead of dissolving it, and under pressure it returns. The canon goes deeper, to the bond and the latent tendency (MN 64). On the map this is the lower half, “practice without letting go”: plenty of effort, but the letting go is missing.`) },
        { id: 'c', verdict: 'right', tags: ['p-bindung'], next: 'f1-was',
          text: L('Eine Bindung, hinter der eine latente Neigung steht. Manche Fesseln lösen sich durch Einsicht, andere erst durch Übung.', 'A bond with a latent tendency behind it. Some fetters dissolve through insight, others only through practice.'),
          fb: L(
`Ja. *Saṃyojana* heißt wörtlich „Zusammenjochung“, eine Verbindung. Hinter jeder Fessel steht eine Neigung (*anusaya*), die auch dann da ist, wenn sie sich nicht zeigt (MN 64). Die Ansichtsfesseln, vor allem die erste, fallen durch Sehen. Begehren und Übelwollen brauchen Entfaltung, und der Kanon führt dafür über die Versenkung (MN 64).

Behalte diese Unterscheidung. Sie trennt später die erste von der achten Fessel.`,
`Yes. *Saṃyojana* literally means “yoking together”, a connection. Behind every fetter stands a tendency (*anusaya*) that is there even when it does not show (MN 64). The view-fetters, above all the first, fall through seeing. Desire and ill will need development, and for that the canon leads through absorption (MN 64).

Keep this distinction. Later it separates the first fetter from the eighth.`) },
        { id: 'd', verdict: 'miss', tags: ['p-bild'], next: 'p-saeugling',
          text: L('Ein Bild für Leiden überhaupt. Die Liste ist nicht wörtlich zu nehmen.', 'An image for suffering in general. The list is not to be taken literally.'),
          fb: L(
`Daneben. Die Liste ist ausgesprochen technisch: zehn benannte Fesseln, zwei Gruppen, eine genaue Zuordnung zu vier Stufen (AN 10.13, MN 2, MN 64). Wer sie zum bloßen Bild macht, verliert das Werkzeug, mit dem man prüfen kann, was sich verändert hat und was nicht. Das ist Klasse G: herausgelöst aus dem Zusammenhang, der ihr den Sinn gibt.`,
`Off the mark. The list is decidedly technical: ten named fetters, two groups, a precise assignment to four stages (AN 10.13, MN 2, MN 64). Whoever turns it into a mere image loses the tool for checking what has changed and what has not. That is class G: lifted out of the context that gives it meaning.`) },
      ],
    },

    'p-saeugling': {
      kind: 'question',
      title: L('Der Säugling', 'The infant'),
      text: L(
`In MN 64 fragt der Buddha: Ein kleines Kind, das auf dem Rücken liegt, hat noch nicht einmal den Begriff „Persönlichkeit“. Wie sollte da eine Persönlichkeitsansicht in ihm entstehen?`,
`In MN 64 the Buddha asks: a small child lying on its back does not even have the notion “identity”. How could an identity view arise in it?`),
      q: L('Hat dieser Säugling die erste Fessel?', 'Does this infant have the first fetter?'),
      variants: [
        { when: { visit: 2, has: ['p-ueberzeugung'] },
          lead: L(
`Du hattest eine Fessel als Überzeugung beschrieben. Dann müsste der Säugling, der noch keine Überzeugungen hat, frei sein. Hier zeigt sich, ob diese Beschreibung trägt.`,
`You described a fetter as a belief. Then the infant, who has no beliefs yet, would have to be free. Here it shows whether that description holds.`) },
        { when: { visit: 2 },
          lead: L(`Noch einmal der Säugling. Beim letzten Mal: „{last}“.`, `The infant once more. Last time: “{last}”.`) },
      ],
      exit: 'f1-was',
      options: [
        { id: 'a', verdict: 'miss', tags: ['p-praetrans'], next: 'p-natur',
          text: L('Nein. Wo kein Begriff von „ich“ ist, ist auch keine Ich-Ansicht. Der Säugling ist in diesem Punkt frei.', 'No. Where there is no concept of “I”, there is no self-view. The infant is free in this respect.'),
          fb: L(
`Genau diese Antwort weist der Buddha zurück. In MN 64 sagt er: Die Ansicht kann im Säugling nicht entstehen, aber die Neigung zur Persönlichkeitsansicht liegt in ihm. Dasselbe gilt für Zweifel, das Hängen an Regeln, Sinnenbegehren und Übelwollen. Wer das Vorbegriffliche für Freiheit hält, verwechselt „noch nicht“ mit „nicht mehr“; Ken Wilber nennt das die Prä/Trans-Verwechslung. Es geht deshalb zurück zur Frage, was eine Fessel ist.`,
`This is exactly the answer the Buddha rejects. In MN 64 he says: the view cannot arise in the infant, but the tendency to identity view lies latent in it. The same holds for doubt, grasping at rules, sensual desire and ill will. Whoever takes the pre-conceptual for freedom confuses “not yet” with “no longer”; Ken Wilber calls this the pre/trans fallacy. So it is back to the question of what a fetter is.`) },
        { id: 'b', verdict: 'right', tags: ['p-anusaya'], next: 'f1-was',
          text: L('Ja, als Neigung. Als Ansicht zeigt sie sich erst, wenn Begriffe da sind.', 'Yes, as a tendency. It shows as a view only once concepts are there.'),
          fb: L(
`So steht es in MN 64: Die Neigung liegt latent im Kind. Daraus folgt etwas Praktisches. Dass eine Ansicht gerade nicht auftritt, beweist nicht, dass die Fessel weg ist. Eine stille Meditation ohne Ich-Gedanken ist so wenig Befreiung wie der Schlaf des Säuglings. Der Prüfstein liegt woanders: Kehrt die Ansicht unter Belastung zurück?`,
`That is what MN 64 says: the tendency lies latent in the child. Something practical follows. That a view is not occurring right now does not prove the fetter is gone. A silent meditation without self-thoughts is no more liberation than the infant’s sleep. The touchstone lies elsewhere: does the view return under strain?`) },
        { id: 'c', verdict: 'miss', tags: ['p-saeugling-sinnlos'], next: 'p-natur',
          text: L('Die Frage ist sinnlos. Es gibt kein Selbst, also auch niemanden, der eine Fessel haben könnte.', 'The question is meaningless. There is no self, so there is nobody who could have a fetter.'),
          fb: L(
`Daneben, und es ist ein typischer Zug: Ein Satz der letzten Ebene („kein Selbst“) wird benutzt, um eine Frage der Übung abzuweisen. Der Buddha stellt die Frage selbst (MN 64) und beantwortet sie genau. Dass kein Selbst zu finden ist, heißt nicht, dass keine Bindungen wirken. Das ist Klasse C, Ebenenkollaps. Zurück zur Grundfrage.`,
`Off the mark, and a typical move: an ultimate-level sentence (“no self”) is used to dismiss a question of practice. The Buddha asks the question himself (MN 64) and answers it precisely. That no self can be found does not mean no bonds are at work. That is class C, level collapse. Back to the basic question.`) },
      ],
    },

    // ── Fessel 1: sakkāya-diṭṭhi ─────────────────────────────────────────────
    'f1-was': {
      fetter: 1, kind: 'question',
      title: L('Was fällt weg?', 'What falls away?'),
      text: L(
`Die erste Fessel heißt *sakkāya-diṭṭhi*. *Sakkāya* ist nach MN 44 die Gesamtheit der fünf Anhaftungsgruppen (*khandha*): Form, Gefühl, Wahrnehmung, Gestaltungen, Bewusstsein. *Diṭṭhi* heißt Ansicht.`,
`The first fetter is called *sakkāya-diṭṭhi*. According to MN 44, *sakkāya* is the whole of the five aggregates of clinging (*khandha*): form, feeling, perception, formations, consciousness. *Diṭṭhi* means view.`),
      q: L('Was genau fällt weg, wenn die erste Fessel aufgegeben ist?', 'What exactly falls away when the first fetter is abandoned?'),
      variants: [
        { when: { visit: 2, has: ['f1-khemaka-irrtum'] },
          lead: L(
`Du hast eben gesagt, Khemaka täusche sich: Wer kein Selbst sehe, sei frei. Der Kanon unterscheidet aber zwischen Ansicht und Dünkel. Was genau fällt also mit der ersten Fessel weg und was nicht?`,
`You just said Khemaka is mistaken: whoever sees no self is free. But the canon distinguishes view from conceit. So what exactly falls away with the first fetter, and what does not?`) },
        { when: { visit: 2 },
          lead: L(`Du kommst zur Ausgangsfrage zurück. Lies die Antworten mit dem, was du seither erarbeitet hast.`, `You are back at the opening question. Read the answers in the light of what you have worked out since.`) },
      ],
      exit: [{ when: { unvisited: ['f1-gewahrsein'] }, to: 'f1-gewahrsein' }, { to: 'f1-schanilec' }],
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-gefuehl'], next: 'f1-khemaka',
          text: L('Das Gefühl, jemand zu sein.', 'The feeling of being someone.'),
          fb: L(
`Daneben, und mit Folgen. Das Gefühl „ich bin“ ist nach dem Kanon Dünkel (*māna*), die achte Fessel. Es bleibt nach dem Stromeintritt zunächst bestehen; SN 22.89 zeigt das an einem Mönch, der sogar die fünf niederen Fesseln schon los ist. Wer erwartet, dass das Ich-Gefühl wegfällt, hält leicht eine Depersonalisation für Erwachen (auf der Karte: „Abgeschaltetes Fühlen als Erwachen“, Klasse F). Die nächste Frage geht dem nach.`,
`Off the mark, with consequences. According to the canon, the feeling “I am” is conceit (*māna*), the eighth fetter. It initially remains after stream-entry; SN 22.89 shows this in a monk who has already shed even the five lower fetters. Whoever expects the sense of self to vanish easily takes depersonalisation for awakening (on the map: “Switched-off feeling as awakening”, class F). The next question follows this up.`) },
        { id: 'b', verdict: 'right', tags: ['f1-zwanzig'],
          next: [{ when: { unvisited: ['f1-gewahrsein'] }, to: 'f1-gewahrsein' }, { to: 'f1-khemaka' }],
          text: L('Die Ansicht, eine der fünf Gruppen sei das Selbst, gehöre einem Selbst, sei im Selbst enthalten oder enthalte das Selbst.', 'The view that one of the five aggregates is the self, belongs to a self, is contained in the self, or contains the self.'),
          fb: L(
`Genau. So erklärt die Nonne Dhammadinnā die Persönlichkeitsansicht (MN 44): Form als Selbst, ein Selbst, das Form besitzt, Form im Selbst, ein Selbst in der Form, und ebenso für die anderen vier Gruppen. Das ergibt 20 Formen. Wichtig ist: Es fällt eine *Ansicht* weg, kein Gefühl und keine Wahrnehmung.`,
`Exactly. This is how the nun Dhammadinnā explains identity view (MN 44): form as self, a self possessing form, form in the self, a self in form, and likewise for the other four aggregates. That makes 20 forms. The point is: a *view* falls away, not a feeling and not a perception.`) },
        { id: 'c', verdict: 'miss', tags: ['f1-niemand'],
          next: [{ when: { unvisited: ['f1-niemand'] }, to: 'f1-niemand' }, { to: 'f1-khemaka' }],
          text: L('Das Ich überhaupt. Danach gibt es niemanden mehr, der handelt.', 'The self altogether. After that there is nobody left who acts.'),
          fb: L(
`Daneben. Hier wird der Wegfall einer Ansicht mit dem Wegfall des Handelns verwechselt. Der Buddha handelt, lehrt und entscheidet; Arahants sagen „ich“, ohne daran zu haften (SN 1.25). Wer aus „kein Selbst“ ein „niemand handelt“ macht, steht auf der Karte bei „Niemand da, nichts zu tun“. Was dann aus Verantwortung wird, fragt die nächste Frage.`,
`Off the mark. The falling away of a view is confused here with the falling away of action. The Buddha acts, teaches and decides; arahants say “I” without clinging to it (SN 1.25). Whoever turns “no self” into “nobody acts” stands on the map at “Nobody here, nothing to do”. What then becomes of responsibility is the next question.`) },
        { id: 'd', verdict: 'miss', tags: ['f1-kein-selbst'],
          next: [{ when: { unvisited: ['f1-mn2'] }, to: 'f1-mn2' }, { to: 'f1-khemaka' }],
          text: L('Der Glaube an ein Selbst. An seine Stelle tritt die Einsicht: Es gibt kein Selbst.', 'The belief in a self. Its place is taken by the insight: there is no self.'),
          fb: L(
`Knapp daneben. Hier wird eine Ansicht gegen eine andere getauscht. MN 2 nennt „ich habe kein Selbst“ ausdrücklich unter den sechs Ansichten, die aus unweiser Aufmerksamkeit entstehen, gleichrangig mit „ich habe ein Selbst“. *Anattā* ist im Kanon eine Betrachtung der fünf Gruppen, keine Lehrmeinung über das Nichtsein. Mehr dazu gleich.`,
`Just off the mark. One view is swapped for another here. MN 2 explicitly lists “I have no self” among the six views that arise from unwise attention, on a par with “I have a self”. In the canon *anattā* is a way of regarding the five aggregates, not a doctrine about non-existence. More on this shortly.`) },
      ],
    },

    'f1-gewahrsein': {
      fetter: 1, kind: 'question',
      title: L('Die feinste Form', 'The subtlest form'),
      text: L(
`Eine verbreitete Formel aus nondualen Lehren lautet: „Ich bin nicht der Körper und nicht die Gedanken. Ich bin das Gewahrsein, in dem sie erscheinen.“`,
`A common formula from nondual teachings runs: “I am not the body and not the thoughts. I am the awareness in which they appear.”`),
      q: L('Was ist das, gemessen an der ersten Fessel?', 'Measured against the first fetter, what is this?'),
      variants: [
        { when: { has: ['f2-gewahrsein-antwort'] },
          lead: L(
`Du kommst über den Zweifel hierher zurück. Auf die Frage „Was bin ich?“ wolltest du mit „Ich bin Gewahrsein“ antworten. Das ist genau die Formel, um die es hier geht.`,
`You have come back here by way of doubt. You wanted to answer the question “What am I?” with “I am awareness”. That is exactly the formula at issue here.`) },
        { when: { visit: 2, has: ['f1-reines-bewusstsein'] },
          lead: L(
`Du hast eben ein „reines“ Bewusstsein vom bedingten unterschieden. Damit wird die Formel nicht aufgegeben, sondern verfeinert. Wie liest du sie jetzt?`,
`You just distinguished a “pure” consciousness from the conditioned one. That does not give up the formula, it refines it. How do you read it now?`) },
        { when: { visit: 2 },
          lead: L(`Ein zweiter Blick auf dieselbe Formel. Beim letzten Mal: „{last}“.`, `A second look at the same formula. Last time: “{last}”.`) },
      ],
      exit: AFTER_VINNANA,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-gewahrsein-selbst'], next: 'f1-vinnana',
          text: L('Das Aufgeben der ersten Fessel. Wer sich als Gewahrsein erkennt, identifiziert sich mit keiner der fünf Gruppen mehr.', 'The abandoning of the first fetter. Whoever recognises themselves as awareness no longer identifies with any of the five aggregates.'),
          fb: L(
`Daneben. „Gewahrsein“ ist in der Sprache des Kanons *viññāṇa*, die fünfte Gruppe. „Ich bin das Gewahrsein“ ist dann die Form „Bewusstsein als Selbst“, und „die Dinge erscheinen in mir“ ist „Form im Selbst“. Beide stehen in der Liste von MN 44. Die Formel verschiebt die Identifikation vom Gröberen zum Feinsten, aber sie löst sie nicht. Auf der Karte sind das „Universales Bewusstsein hinter den Erscheinungen“ (Klasse A) und „Der Zeuge als neuer Standort“.`,
`Off the mark. In the canon’s language “awareness” is *viññāṇa*, the fifth aggregate. “I am the awareness” is then the form “consciousness as self”, and “things appear in me” is “form in the self”. Both are on the list in MN 44. The formula shifts identification from the coarser to the subtlest, but it does not dissolve it. On the map: “Universal consciousness behind appearances” (class A) and “The witness as a new standpoint”.`) },
        { id: 'b', verdict: 'right', tags: ['f1-gewahrsein-erkannt'],
          next: [{ when: { has: ['f2-gewahrsein-antwort'] }, to: 'f2-nahrung' }, { when: { unvisited: ['f1-vinnana'] }, to: 'f1-vinnana' }, ...AFTER_VINNANA.slice(1)],
          text: L('Eine der 20 Formen: Bewusstsein als Selbst, oder ein Selbst, in dem alles erscheint.', 'One of the 20 forms: consciousness as self, or a self in which everything appears.'),
          fb: L(
`Ja. Die Formel ersetzt „ich bin der Körper“ durch „ich bin Bewusstsein“ (*viññāṇa* als Selbst) und „die Welt erscheint in mir“ (Form im Selbst). Beide Formen nennt MN 44. Dass sie feiner sind als die Identifikation mit dem Körper, macht sie nicht zu ihrem Gegenteil.`,
`Yes. The formula replaces “I am the body” with “I am consciousness” (*viññāṇa* as self) and “the world appears in me” (form in the self). MN 44 names both forms. Being subtler than identification with the body does not make them its opposite.`) },
        { id: 'c', verdict: 'partial', tags: ['f1-zwischenstufe'], next: 'f1-vinnana',
          text: L('Eine nützliche Zwischenstufe: Man stellt sich als Gewahrsein auf und lässt später auch das los.', 'A useful intermediate stage: one takes one’s stand as awareness and later lets go of that too.'),
          fb: L(
`Teilweise. Als Übungsmittel kann die Zeugenposition helfen, sich aus dem Verstricktsein in Gedanken zu lösen. Sie wird zur Falle, wenn sie als Ankunft gilt: Das Mittel wird zum Ziel (Klasse D). Der Kanon kennt das Muster aus dem Floßgleichnis (MN 22). Ob man „später loslässt“, entscheidet sich daran, ob man das Gewahrsein als bedingt erkennt. Darum geht es jetzt.`,
`Partly. As a practice aid, the witness position can help one get free of entanglement in thoughts. It becomes a trap when it counts as arrival: the means becomes the end (class D). The canon knows the pattern from the raft simile (MN 22). Whether one “lets go later” depends on recognising awareness as conditioned. That is the next point.`) },
      ],
    },

    'f1-vinnana': {
      fetter: 1, kind: 'question',
      title: L('Sātis Bewusstsein', 'Sāti’s consciousness'),
      text: L(
`In MN 38 vertritt der Mönch Sāti die Ansicht, es sei dieses selbe Bewusstsein, das von Leben zu Leben wandert, ohne ein anderes zu werden. Der Buddha lässt ihn rufen.`,
`In MN 38 the monk Sāti holds the view that it is this same consciousness that runs and wanders from life to life without becoming another. The Buddha has him summoned.`),
      q: L('Was antwortet der Buddha?', 'What does the Buddha answer?'),
      variants: [
        { when: { visit: 2, has: ['f1-gewahrsein-erkannt'] },
          lead: L(
`Du hast die Gewahrseins-Formel inzwischen als eine der 20 Formen erkannt. Was bedeutet das für Sātis Ansicht?`,
`You have since recognised the awareness formula as one of the 20 forms. What does that mean for Sāti’s view?`) },
        { when: { visit: 2 },
          lead: L(`Zum zweiten Mal vor Sātis Frage. Beim letzten Mal: „{last}“.`, `Facing Sāti’s question a second time. Last time: “{last}”.`) },
      ],
      exit: AFTER_VINNANA,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-reines-bewusstsein'], next: 'f1-gewahrsein',
          text: L('Für das reine Bewusstsein hat Sāti recht, nur nicht für das empirische, das an Sinnesobjekte gebunden ist.', 'Sāti is right about pure consciousness, just not about the empirical one bound to sense objects.'),
          fb: L(
`Daneben. Diese Unterscheidung ist der Zug des Advaita (*sākṣin*, der Zeuge), nicht der des Kanons. Der Buddha weist Sāti scharf zurück: Bewusstsein ist bedingt entstanden, und ohne Bedingung gibt es kein Entstehen von Bewusstsein (MN 38). Eine Ausnahme für ein Bewusstsein jenseits aller Bedingungen macht die Rede nicht. Zurück zur Gewahrseins-Formel.`,
`Off the mark. That distinction is Advaita’s move (*sākṣin*, the witness), not the canon’s. The Buddha sharply rejects Sāti: consciousness is dependently arisen, and without a condition there is no arising of consciousness (MN 38). The discourse makes no exception for a consciousness beyond all conditions. Back to the awareness formula.`) },
        { id: 'b', verdict: 'right', tags: ['f1-bedingt'], next: AFTER_VINNANA,
          text: L('Bewusstsein entsteht abhängig von Bedingungen, je nach Sinnesgrundlage und Objekt. Ohne Bedingung gibt es kein Bewusstsein.', 'Consciousness arises dependent on conditions, according to sense base and object. Without a condition there is no consciousness.'),
          fb: L(
`So steht es in MN 38. Der Buddha benennt Bewusstsein sogar nach seiner Bedingung: Sehbewusstsein, Hörbewusstsein, Geistbewusstsein, so wie ein Feuer nach seinem Brennstoff heißt. Was so entsteht, kann man nicht „sein“, ohne Vergängliches für das Selbst zu halten. Das ist der Prüfstein von SN 22.59.`,
`That is MN 38. The Buddha even names consciousness after its condition: eye-consciousness, ear-consciousness, mind-consciousness, just as a fire is named after its fuel. What arises like this cannot be “what one is” without taking the impermanent for the self. That is the touchstone of SN 22.59.`) },
        { id: 'c', verdict: 'miss', tags: ['f1-reduktiv'], next: AFTER_VINNANA,
          text: L('Bewusstsein ist eine Illusion. Es gibt nur neuronale Prozesse.', 'Consciousness is an illusion. There are only neural processes.'),
          fb: L(
`Daneben, auf der anderen Seite. Der Buddha bestreitet nicht, dass Bewusstsein auftritt, nur dass es ein bleibendes Selbst ist. Die Reduktion auf Neuronen ist eine neue Ansicht darüber, was „wirklich“ ist, und kein mittlerer Weg. Auf der Karte: „Reduktiver Säkularbuddhismus“, Klasse B.`,
`Off the mark, on the other side. The Buddha does not deny that consciousness occurs, only that it is a lasting self. Reduction to neurons is a new view about what is “really” there, not a middle way. On the map: “Reductive secular Buddhism”, class B.`) },
      ],
    },

    'f1-mn2': {
      fetter: 1, kind: 'question',
      title: L('Kein Selbst?', 'No self?'),
      text: L(
`Viele lesen *anattā* als Lehrsatz: Es gibt kein Selbst.`,
`Many read *anattā* as a doctrine: there is no self.`),
      q: L('Ist „Ich habe kein Selbst“ die richtige Ansicht, die an die Stelle der ersten Fessel tritt?', 'Is “I have no self” the right view that takes the place of the first fetter?'),
      variants: [
        { when: { visit: 2, has: ['f1-anatta-pruefung'] },
          lead: L(
`Inzwischen hast du in SN 22.59 gesehen, wie *anattā* als Prüfung arbeitet. Passt deine frühere Antwort „{last}“ noch dazu?`,
`You have since seen in SN 22.59 how *anattā* works as a test. Does your earlier answer “{last}” still fit?`) },
        { when: { visit: 2, has: ['f1-weiss-nicht'] },
          lead: L(
`Der Buddha habe es nicht gewusst, sagtest du. Er erklärt Ānanda aber den Grund seines Schweigens. Welche Antwort passt jetzt?`,
`The Buddha did not know, you said. Yet he explains the reason for his silence to Ānanda. Which answer fits now?`) },
        { when: { visit: 2, classMin: { B: 2 } },
          lead: L(
`Deine Antworten sind mehrfach auf der Seite der Vernichtung gelandet (Klasse B). Sieh dir die Frage mit dieser Tendenz im Blick an.`,
`Your answers have landed on the annihilation side several times (class B). Look at the question with that tendency in view.`) },
        { when: { visit: 2 },
          lead: L(`Noch einmal die Frage nach dem Nicht-Selbst. Beim letzten Mal: „{last}“.`, `The question of not-self once more. Last time: “{last}”.`) },
      ],
      exit: AFTER_MN2,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-kein-selbst'], next: 'f1-anatta',
          text: L('Ja. Das ist die Anattā-Lehre.', 'Yes. That is the anattā teaching.'),
          fb: L(
`Daneben. MN 2 zählt „ich habe kein Selbst“ zu den sechs Ansichten, die aus unweiser Aufmerksamkeit entstehen, neben „ich habe ein Selbst“. Beide heißen dort Dickicht und Fessel. Wer das Selbst verneint, behauptet immer noch etwas über ein Selbst. Wie *anattā* im Kanon arbeitet, zeigt die nächste Frage.`,
`Off the mark. MN 2 counts “I have no self” among the six views born of unwise attention, alongside “I have a self”. Both are called a thicket and a fetter there. Whoever denies the self is still asserting something about a self. How *anattā* works in the canon is the next question.`) },
        { id: 'b', verdict: 'right', tags: ['f1-mn2-erkannt'], next: AFTER_MN2,
          text: L('Nein. MN 2 nennt auch diesen Satz eine Ansicht. Anattā ist eine Betrachtung der fünf Gruppen, keine Behauptung.', 'No. MN 2 calls this sentence a view too. Anattā is a way of regarding the five aggregates, not an assertion.'),
          fb: L(
`Ja. In MN 2 steht „ich habe kein Selbst“ unter den sechs Ansichten, die aufzugeben sind. An ihre Stelle tritt kein Satz, sondern eine Weise des Ansehens: „Das ist nicht mein, das bin ich nicht, das ist nicht mein Selbst“, bezogen auf jede der fünf Gruppen (SN 22.59). Das ist eine Prüfung, kein Bekenntnis.`,
`Yes. In MN 2 “I have no self” stands among the six views to be abandoned. What takes their place is not a sentence but a way of seeing: “This is not mine, this I am not, this is not my self”, applied to each of the five aggregates (SN 22.59). It is a test, not a creed.`) },
        { id: 'c', verdict: 'partial', tags: ['f1-offenlassen'], next: 'f1-vaccha',
          text: L('Diese Frage lässt der Buddha offen. Man sollte sich auf keine Seite festlegen.', 'The Buddha leaves this question open. One should not commit to either side.'),
          fb: L(
`Halb. Der Buddha schweigt tatsächlich, als Vacchagotta ihn danach fragt (SN 44.10). Aber das Schweigen ist begründet, nicht unentschieden. Wer daraus macht, man solle sich auf nichts festlegen, landet beim „Aalwinden“, das der Buddha selbst kritisiert (DN 1). Was ist der Grund des Schweigens?`,
`Half right. The Buddha does stay silent when Vacchagotta asks him this (SN 44.10). But the silence has reasons; it is not indecision. Whoever concludes that one should commit to nothing ends up with the “eel-wriggling” the Buddha himself criticises (DN 1). What is the reason for the silence?`) },
      ],
    },

    'f1-anatta': {
      fetter: 1, kind: 'question',
      title: L('Wie anattā arbeitet', 'How anattā works'),
      text: L(
`In SN 22.59, der zweiten Lehrrede nach dem Erwachen, fragt der Buddha die fünf Mönche Gruppe für Gruppe: Ist Form beständig oder unbeständig? Ist, was unbeständig ist, leidvoll oder angenehm? Ist es angemessen, was unbeständig, leidvoll und dem Wandel unterworfen ist, so anzusehen: „Das ist mein, das bin ich, das ist mein Selbst“?`,
`In SN 22.59, the second discourse after the awakening, the Buddha asks the five monks aggregate by aggregate: is form permanent or impermanent? Is what is impermanent painful or pleasant? Is it fitting to regard what is impermanent, painful and subject to change as “this is mine, this I am, this is my self”?`),
      q: L('Wie wirkt anattā in dieser Rede?', 'How does anattā work in this discourse?'),
      variants: [
        { when: { visit: 2, classMin: { B: 2 } },
          lead: L(
`„Kein Selbst“ ist dir jetzt mehrfach als Ansicht begegnet. Sieh dir die Rede noch einmal an: Wo behauptet sie etwas, und wo fragt sie?`,
`“No self” has now come up for you several times as a view. Look at the discourse once more: where does it assert, and where does it ask?`) },
        { when: { visit: 2 },
          lead: L(`Zurück zu SN 22.59. Beim letzten Mal: „{last}“.`, `Back to SN 22.59. Last time: “{last}”.`) },
      ],
      exit: AFTER_MN2,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-kein-selbst'], next: 'f1-mn2',
          text: L('Als metaphysischer Satz: Es gibt kein Selbst.', 'As a metaphysical statement: there is no self.'),
          fb: L(
`Daneben. Die Rede stellt keinen Satz auf, sie stellt Fragen. Die Mönche sollen selbst prüfen, ob es angemessen ist, Unbeständiges als „mein, ich, mein Selbst“ anzusehen. Am Ende stehen Ernüchterung und Loslassen, keine neue Lehrmeinung. Zurück zur Frage, ob „kein Selbst“ eine Ansicht ist.`,
`Off the mark. The discourse sets up no statement; it asks questions. The monks are to test for themselves whether it is fitting to regard the impermanent as “mine, I, my self”. What results is disenchantment and letting go, not a new doctrine. Back to the question whether “no self” is a view.`) },
        { id: 'b', verdict: 'right', tags: ['f1-anatta-pruefung'], next: AFTER_MN2,
          text: L('Als Prüfung: Was unbeständig und leidvoll ist, davon zu sagen „das bin ich“, ist nicht angemessen.', 'As a test: to say “this I am” of what is impermanent and painful is not fitting.'),
          fb: L(
`Genau. Das Kriterium ist Angemessenheit, nicht Existenz. Daraus folgt nach SN 22.59 Ernüchterung (*nibbidā*), daraus Lossagung (*virāga*), daraus Befreiung. Die Prüfung lässt sich auf alles anwenden, auch auf das Gewahrsein.`,
`Exactly. The criterion is fittingness, not existence. According to SN 22.59 disenchantment (*nibbidā*) follows, from it dispassion (*virāga*), from that liberation. The test can be applied to anything, awareness included.`) },
        { id: 'c', verdict: 'partial', tags: ['f1-technik'], next: AFTER_MN2,
          text: L('Als Technik, das Ich aufzulösen.', 'As a technique to dissolve the self.'),
          fb: L(
`Teilweise. Die Betrachtung ist Übung, insofern stimmt es. Aber sie löst nichts auf, was da wäre; sie zeigt, dass es nie zu finden war. Wer ein Ich „auflösen“ will, setzt es dabei voraus und macht es zum Gegner. Auf der Karte ist das „Das Ego töten“.`,
`Partly. The contemplation is practice; in that sense it is right. But it dissolves nothing that was there; it shows that it was never to be found. Whoever wants to “dissolve” a self presupposes it and makes it an enemy. On the map that is “Killing the ego”.`) },
      ],
    },

    'f1-vaccha': {
      fetter: 1, kind: 'question',
      title: L('Das Schweigen', 'The silence'),
      text: L(
`Der Wanderasket Vacchagotta fragt den Buddha: Gibt es ein Selbst? Der Buddha schweigt. Gibt es also kein Selbst? Er schweigt wieder. Vacchagotta geht. Ānanda fragt nach dem Grund (SN 44.10).`,
`The wanderer Vacchagotta asks the Buddha: is there a self? The Buddha is silent. Then is there no self? Again he is silent. Vacchagotta leaves. Ānanda asks why (SN 44.10).`),
      q: L('Warum hat der Buddha geschwiegen?', 'Why was the Buddha silent?'),
      variants: [
        { when: { visit: 2 },
          lead: L(
`Beim letzten Mal hast du „{last}“ gewählt. Der Buddha selbst erklärt Ānanda den Grund. Lies die Antworten mit dieser Information.`,
`Last time you chose “{last}”. The Buddha himself explains the reason to Ānanda. Read the answers with that in mind.`) },
      ],
      exit: AFTER_MN2,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-weiss-nicht'], next: 'f1-mn2',
          text: L('Er wusste es selbst nicht.', 'He did not know himself.'),
          fb: L(
`Daneben. Der Buddha erklärt Ānanda den Grund ausführlich, er schweigt also nicht aus Unwissen. Zurück zur Frage, ob „kein Selbst“ eine Ansicht ist.`,
`Off the mark. The Buddha explains the reason to Ānanda in detail, so he is not silent out of ignorance. Back to the question whether “no self” is a view.`) },
        { id: 'b', verdict: 'right', tags: ['f1-zwei-extreme'], next: AFTER_MN2,
          text: L('Ein Ja hätte die Ewigkeitsansicht gestützt, ein Nein die Vernichtungsansicht. Und Vacchagotta wäre noch verwirrter gewesen.', 'A yes would have supported eternalism, a no annihilationism. And Vacchagotta would have been even more confused.'),
          fb: L(
`So begründet es der Buddha in SN 44.10. Ein Ja stünde auf der Seite der Ewigkeitslehrer und passte nicht zur Einsicht, dass alle Dinge nicht-selbst sind. Ein Nein stünde auf der Seite der Vernichtungslehrer, und Vacchagotta hätte gedacht: Früher hatte ich ein Selbst, jetzt habe ich keins mehr. Das sind die beiden Enden der waagrechten Achse der Karte. Das Schweigen ist die Mitte, nicht Unentschiedenheit.`,
`That is the Buddha’s reasoning in SN 44.10. A yes would side with the eternalists and not fit the insight that all things are not-self. A no would side with the annihilationists, and Vacchagotta would have thought: I used to have a self, and now I have none. These are the two ends of the map’s horizontal axis. The silence is the middle, not indecision.`) },
        { id: 'c', verdict: 'partial', tags: ['f1-unsagbar'], next: AFTER_MN2,
          text: L('Weil die Wahrheit jenseits der Worte liegt.', 'Because the truth lies beyond words.'),
          fb: L(
`Halb. Das klingt tief, aber der Buddha nennt einen genaueren Grund: Beide Antworten hätten eines der Extreme bestätigt, und er wählt sein Schweigen mit Blick auf diesen Fragenden (SN 44.10). Mit seinen Mönchen spricht er ausführlich über Nicht-Selbst. Die Unsagbarkeitsthese verdeckt diese Genauigkeit.`,
`Half right. It sounds profound, but the Buddha gives a more precise reason: either answer would have confirmed one of the extremes, and he chooses silence with this particular questioner in mind (SN 44.10). With his monks he speaks about not-self at length. The ineffability thesis covers up that precision.`) },
      ],
    },

    'f1-khemaka': {
      fetter: 1, kind: 'question',
      title: L('Khemaka', 'Khemaka'),
      text: L(
`In SN 22.89 hat der Mönch Khemaka die fünf niederen Fesseln bereits aufgegeben. Er sieht keine der fünf Gruppen als Selbst oder als zum Selbst gehörig. Trotzdem sagt er: Das „ich bin“ ist bei mir noch nicht überwunden, obwohl ich nicht sage „das bin ich“. Er vergleicht es mit einem gewaschenen Tuch, an dem noch der Geruch der Waschlauge haftet.`,
`In SN 22.89 the monk Khemaka has already abandoned the five lower fetters. He regards none of the five aggregates as self or as belonging to a self. Even so he says: “I am” has not yet been overcome in me, although I do not say “this I am”. He compares it to a washed cloth that still carries the smell of the cleaning agent.`),
      q: L('Wie kann die Persönlichkeitsansicht weg sein und das „ich bin“ bleiben?', 'How can identity view be gone while the “I am” remains?'),
      variants: [
        { when: { has: ['f1-gefuehl'], unvisited: ['f1-schanilec'] },
          lead: L(
`Du hattest gesagt, mit der ersten Fessel falle das Gefühl weg, jemand zu sein. Khemaka widerspricht dem aus eigener Erfahrung.`,
`You said that with the first fetter the feeling of being someone falls away. Khemaka contradicts that from his own experience.`) },
        { when: { visit: 2, has: ['f1-zwanzig'] },
          lead: L(
`Du hast inzwischen die 20 Formen der Ansicht genau benannt. Khemaka hat keine davon mehr. Was bleibt dann bei ihm übrig?`,
`You have since named the 20 forms of the view precisely. Khemaka has none of them left. So what remains in him?`) },
        { when: { visit: 2 },
          lead: L(`Noch einmal Khemaka. Beim letzten Mal: „{last}“.`, `Khemaka once more. Last time: “{last}”.`) },
      ],
      exit: 'f1-schanilec',
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-khemaka-irrtum'], next: 'f1-was',
          text: L('Khemaka täuscht sich. Wer kein Selbst sieht, ist frei.', 'Khemaka is mistaken. Whoever sees no self is free.'),
          fb: L(
`Daneben. Die Rede gibt Khemaka recht: Während er das erklärt, wird der Geist von etwa sechzig Mönchen befreit, und auch sein eigener. Die Antwort „wer kein Selbst sieht, ist frei“ überspringt sieben Fesseln. Das ist ein typischer Weg, auf dem das Ich durch die Hintertür zurückkommt (Klasse E): als jemand, der angekommen ist. Auf der Karte: „Inflation“. Zurück zur Frage, was mit der ersten Fessel eigentlich wegfällt.`,
`Off the mark. The discourse proves Khemaka right: while he explains this, the minds of some sixty monks are released, and his own as well. The answer “whoever sees no self is free” skips seven fetters. It is a typical way for the self to come back through the back door (class E): as someone who has arrived. On the map: “Inflation”. Back to the question of what actually falls away with the first fetter.`) },
        { id: 'b', verdict: 'right', tags: ['f1-ditthi-mana'], next: 'f1-schanilec',
          text: L('Ansicht und Dünkel sind verschieden. Die Ansicht fällt mit der ersten Fessel, das „ich bin“ als Dünkel (*māna*) erst mit der achten.', 'View and conceit are different. The view falls with the first fetter, the “I am” as conceit (*māna*) only with the eighth.'),
          fb: L(
`Genau. Die erste Fessel ist eine Ansicht: Etwas wird als Selbst *angesehen*. Das „ich bin“ ist Dünkel, eine Weise, sich zu setzen und zu vergleichen. Das ist die achte Fessel, und sie fällt erst mit der Arahantschaft.

Für die Praxis heißt das: Wer nach dem Stromeintritt das Ich-Gefühl noch spürt, hat deshalb nicht versagt. Und wer es nicht mehr spürt, ist deshalb noch nicht befreit.`,
`Exactly. The first fetter is a view: something is *regarded* as self. The “I am” is conceit, a way of positioning and comparing oneself. That is the eighth fetter, and it falls only with arahantship.

In practice this means: whoever still feels a sense of self after stream-entry has not failed for that reason. And whoever no longer feels it is not liberated for that reason.`) },
        { id: 'c', verdict: 'partial', tags: ['f1-sprache'], next: 'f1-schanilec',
          text: L('„Ich bin“ ist nur eine Redeweise. Auch der Buddha sagt „ich“.', '“I am” is just a way of speaking. The Buddha says “I” too.'),
          fb: L(
`Halb. Arahants benutzen „ich“ und „mein“ als Konvention, ohne daran zu haften (SN 1.25). Aber Khemaka spricht nicht über Sprache. Er spricht über einen Rest, der *noch nicht* überwunden ist, wie ein Geruch, der erst nach einer Weile vergeht. Es gibt also drei Ebenen: die Ansicht (weg), den Dünkel „ich bin“ (noch da) und die Konvention (bleibt auch beim Arahant).`,
`Half right. Arahants use “I” and “mine” as conventions without clinging (SN 1.25). But Khemaka is not talking about language. He is talking about a residue that has *not yet* been overcome, like a smell that only fades after a while. So there are three levels: the view (gone), the conceit “I am” (still there), and convention (which remains even for an arahant).`) },
      ],
    },

    'f1-schanilec': {
      fetter: 1, kind: 'question',
      title: L('Umgekehrte Reihenfolge', 'Reversed order'),
      text: L(
`Kevin Schanilec nennt die erste Fessel die künstlichste und zugleich überzeugendste Illusion. Sie werde als letzte aufgebaut und ruhe auf der achten, dem „ich existiere“ ([Simply The Seen, Fessel 1](${STS}1st-fetter.html)). Im Kanon fällt die erste Fessel zuerst und die achte zuletzt.`,
`Kevin Schanilec calls the first fetter the most artificial and at the same time most convincing illusion. It is built last, he says, and rests on the eighth, the “I exist” ([Simply The Seen, fetter 1](${STS}1st-fetter.html)). In the canon the first fetter falls first and the eighth last.`),
      q: L('Wie verhält sich das zueinander?', 'How do these relate?'),
      options: [
        { id: 'a', verdict: 'partial', tags: ['f1-widerspruch'],
          next: [{ when: { unvisited: ['f1-gewahrsein'] }, to: 'f1-gewahrsein' }, { to: 'f1-pruefstein' }],
          text: L('Ein Widerspruch. Einer von beiden muss sich irren.', 'A contradiction. One of them must be wrong.'),
          fb: L(
`Nicht zwingend. Die beiden Reihenfolgen beantworten verschiedene Fragen. Schanilec beschreibt, wie das Selbstbild aufgebaut wird: das Feinste zuerst, das Gröbste obenauf. Der Kanon beschreibt den Abbau: das Gröbste (die Ansicht) zuerst, das Feinste (den Dünkel) zuletzt. Ein Haus reißt man auch von oben ab.

Schanilecs Folgerung, mit der ersten fielen die zweite und dritte Fessel von selbst, deckt sich mit MN 2. Für die vierte und fünfte gilt sie nach dem Kanon nicht.`,
`Not necessarily. The two orders answer different questions. Schanilec describes how the self-image is built: the subtlest first, the coarsest on top. The canon describes the dismantling: the coarsest (the view) first, the subtlest (the conceit) last. A house is also torn down from the top.

Schanilec’s conclusion that the second and third fetters fall by themselves with the first matches MN 2. According to the canon it does not hold for the fourth and fifth.`) },
        { id: 'b', verdict: 'right', tags: ['f1-reihenfolge'],
          next: [{ when: { unvisited: ['f1-gewahrsein'] }, to: 'f1-gewahrsein' }, { to: 'f1-pruefstein' }],
          text: L('Aufbau und Abbau laufen gegenläufig: Was zuletzt aufgebaut wurde, liegt obenauf und fällt zuerst.', 'Building and dismantling run in opposite directions: what was built last lies on top and falls first.'),
          fb: L(
`Das ist eine tragfähige Lesart, und so verträgt sich Schanilecs Bild mit dem Kanon. Vorsicht an einer Stelle: Schanilec liest alle zehn Fesseln als Überzeugungen ([Simply The Seen](${STS}the-ten-fetters.html)). Dann wäre Abbau immer Durchschauen. Der Kanon sieht für Begehren und Übelwollen einen anderen Weg vor, über die Versenkung (MN 64).`,
`That is a sound reading, and in this way Schanilec’s picture fits with the canon. One caution: Schanilec reads all ten fetters as beliefs ([Simply The Seen](${STS}the-ten-fetters.html)). Then dismantling would always be seeing through. For desire and ill will the canon envisages a different path, through absorption (MN 64).`) },
        { id: 'c', verdict: 'miss', tags: ['f1-kanon-ueberholt'],
          next: [{ when: { unvisited: ['f1-gewahrsein'] }, to: 'f1-gewahrsein' }, { to: 'f1-pruefstein' }],
          text: L('Schanilec hat recht. Die alte Reihenfolge ist durch moderne Erfahrung überholt.', 'Schanilec is right. The old order has been superseded by modern experience.'),
          fb: L(
`Daneben. Die beiden Reihenfolgen schließen sich gar nicht aus (siehe die anderen Antworten). Und „überholt“ setzt einen Maßstab voraus, der nicht genannt wird. Schanilecs Methode mag vielen helfen. Der Anspruch, sie ersetze den Rahmen, aus dem sie ihre Begriffe nimmt, löst die Fesseln aus ihrem Zusammenhang (Klasse G).`,
`Off the mark. The two orders do not exclude each other at all (see the other answers). And “superseded” presupposes a standard that is not named. Schanilec’s method may help many people. The claim that it replaces the framework from which it takes its terms lifts the fetters out of their context (class G).`) },
      ],
    },

    'f1-niemand': {
      fetter: 1, kind: 'question',
      title: L('Wer handelt?', 'Who acts?'),
      text: L(`Angenommen, es gibt kein Selbst, das handelt.`, `Suppose there is no self that acts.`),
      q: L('Wer handelt dann, und wer ist verantwortlich?', 'Who acts then, and who is responsible?'),
      variants: [
        { when: { visit: 2, has: ['f1-ebenenkollaps'] },
          lead: L(
`Du hast eben gesagt, auf der letzten Ebene stimme der Satz „kein Selbst, also tötet niemand“. Hier stellt sich dieselbe Frage im Kleinen.`,
`You just said that on the ultimate level the sentence “no self, so nobody kills” is true. Here the same question arises on a small scale.`) },
        { when: { visit: 2 },
          lead: L(`Zurück zur Frage nach dem Handeln. Beim letzten Mal: „{last}“.`, `Back to the question of action. Last time: “{last}”.`) },
      ],
      exit: 'f1-mn2',
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-niemand'], next: 'f1-kamma',
          text: L('Niemand. Handlungen geschehen einfach. Verantwortung ist ein Konstrukt des Ich.', 'Nobody. Actions just happen. Responsibility is a construct of the ego.'),
          fb: L(
`Daneben. Eine Aussage der letzten Ebene setzt hier die Verantwortung außer Kraft: Klasse C, Ebenenkollaps. Der Buddha sagt das Gegenteil: „Die Absicht, ihr Mönche, nenne ich Kamma“ (AN 6.63). Wohin diese Antwort im Ernstfall führt, zeigt die nächste Frage.`,
`Off the mark. An ultimate-level statement suspends responsibility here: class C, level collapse. The Buddha says the opposite: “Intention, monks, is what I call kamma” (AN 6.63). Where this answer leads when it matters is the next question.`) },
        { id: 'b', verdict: 'right', tags: ['f1-cetana'], next: 'f1-mn2',
          text: L('Es handelt kein Täter-Selbst, aber es gibt Absicht (*cetanā*) und Folgen. Die Absicht selbst ist das Handeln.', 'No doer-self acts, but there is intention (*cetanā*) and there are consequences. The intention itself is the action.'),
          fb: L(
`Genau. Für den Buddha ist die Absicht selbst das Kamma (AN 6.63). Dafür braucht es kein bleibendes Selbst, nur die Kette von Absicht, Handlung und Folge. Auch Leiden ist weder selbstgemacht noch von anderen gemacht, sondern bedingt entstanden (SN 12.17). Nicht-Selbst macht Ethik deshalb nicht überflüssig, es begründet sie.`,
`Exactly. For the Buddha intention itself is kamma (AN 6.63). This needs no lasting self, only the chain of intention, action and consequence. Suffering, too, is neither self-made nor made by another but dependently arisen (SN 12.17). So not-self does not make ethics superfluous; it grounds it.`) },
        { id: 'c', verdict: 'miss', tags: ['f1-nachher-niemand'], next: 'f1-kamma',
          text: L('Das Ich handelt, solange es nicht durchschaut ist. Danach ist niemand mehr verantwortlich.', 'The self acts as long as it has not been seen through. After that nobody is responsible any more.'),
          fb: L(
`Daneben. Das klingt nach Entwicklung, schafft aber eine Sonderklasse: die Durchschauten, für die keine Verantwortung mehr gilt. So kommt das Ich durch die Hintertür zurück (Klasse E), und die Geschichte kennt die Folgen. Beim Arahant ist die Sittlichkeit nicht aufgehoben, sondern selbstverständlich geworden.`,
`Off the mark. It sounds like development but creates a special class: those who have seen through, to whom responsibility no longer applies. This is how the self comes back through the back door (class E), and history knows the consequences. In an arahant virtue is not suspended but has become second nature.`) },
      ],
    },

    'f1-kamma': {
      fetter: 1, kind: 'question',
      title: L('Der Ernstfall', 'When it matters'),
      text: L(
`Im japanischen Zen des 20. Jahrhunderts wurde der Gedanke „kein Selbst, also tötet niemand“ benutzt, um Soldaten das Töten zu erleichtern. Brian Victoria hat das in „Zen at War“ dokumentiert.`,
`In 20th-century Japanese Zen the idea “no self, so nobody kills” was used to make killing easier for soldiers. Brian Victoria documented this in “Zen at War”.`),
      q: L('Was übersieht dieser Satz?', 'What does this sentence overlook?'),
      variants: [
        { when: { visit: 2, has: ['f1-cetana'] },
          lead: L(
`Du hast inzwischen gesagt, die Absicht selbst sei das Handeln. Lies den Satz aus „Zen at War“ mit dieser Antwort im Kopf.`,
`You have since said that intention itself is the action. Read the sentence from “Zen at War” with that answer in mind.`) },
        { when: { visit: 2 },
          lead: L(`Zum zweiten Mal vor dem Satz aus „Zen at War“. Beim letzten Mal: „{last}“.`, `Facing the sentence from “Zen at War” a second time. Last time: “{last}”.`) },
      ],
      exit: 'f1-mn2',
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-ebenenkollaps'], next: 'f1-niemand',
          text: L('Nichts. Auf der letzten Ebene stimmt er, nur die Anwendung war schlimm.', 'Nothing. On the ultimate level it is true; only its application was terrible.'),
          fb: L(
`Daneben, und genau hier liegt der Kern von Klasse C. Eine „Wahrheit“, die Töten erlaubt, ist keine Wahrheit der letzten Ebene, sondern eine Verwechslung der Ebenen. Nāgārjuna warnt: Wer die zwei Wahrheiten nicht unterscheidet, versteht die Lehre nicht (*Mūlamadhyamakakārikā* 24.8–10). Zurück zur Frage, wer handelt.`,
`Off the mark, and this is precisely the core of class C. A “truth” that permits killing is not an ultimate truth but a confusion of levels. Nāgārjuna warns: whoever does not distinguish the two truths does not understand the teaching (*Mūlamadhyamakakārikā* 24.8–10). Back to the question of who acts.`) },
        { id: 'b', verdict: 'right', tags: ['f1-leerheit-ethik'], next: 'f1-mn2',
          text: L('Er überspringt das bedingte Entstehen. Gerade ohne Selbst hat Handeln Folgen. Leerheit begründet Ethik, statt sie aufzuheben.', 'It skips dependent arising. Precisely without a self, action has consequences. Emptiness grounds ethics instead of cancelling it.'),
          fb: L(
`Ja. Nāgārjuna setzt Leerheit mit bedingtem Entstehen gleich (*Mūlamadhyamakakārikā* 24.18): Weil nichts aus sich selbst besteht, wirkt jede Ursache. Der Satz „niemand tötet“ verneint nicht nur ein Selbst, sondern die Bedingtheit selbst. Das ist Vernichtungsansicht im Gewand der Erleuchtung.`,
`Yes. Nāgārjuna equates emptiness with dependent arising (*Mūlamadhyamakakārikā* 24.18): because nothing exists by itself, every cause takes effect. The sentence “nobody kills” denies not only a self but conditionality itself. That is annihilationism dressed up as enlightenment.`) },
        { id: 'c', verdict: 'partial', tags: ['f1-gefaehrlich-wahr'], next: 'f1-mn2',
          text: L('Er stimmt, ist aber gefährlich und sollte deshalb nicht gelehrt werden.', 'It is true but dangerous, and should therefore not be taught.'),
          fb: L(
`Halb. Die Vorsicht ist richtig, aber die Begründung räumt zu viel ein. Wer sagt „wahr, aber gefährlich“, hält den Satz noch für wahr. Der Kanon hält ihn für falsch: Absicht ist Handlung (AN 6.63), und Handlung hat Folgen, mit oder ohne Selbst.`,
`Half right. The caution is right, but the reasoning concedes too much. Whoever says “true, but dangerous” still holds the sentence to be true. The canon holds it to be false: intention is action (AN 6.63), and action has consequences, with or without a self.`) },
      ],
    },

    'f1-pruefstein': {
      fetter: 1, kind: 'question',
      title: L('Nachsehen', 'Looking'),
      text: L(
`Jetzt keine Theorie, sondern eine Beobachtung. Halte einen Moment inne und sieh nach, ohne die Antwort schon zu wissen. Hier gibt es kein Richtig oder Falsch, nur Hinweise zur Prüfung.`,
`Now not theory but observation. Pause for a moment and look, without already knowing the answer. There is no right or wrong here, only pointers for checking.`),
      q: L('Welche der fünf Gruppen beanspruchst du am hartnäckigsten als „ich“ oder „mein“?', 'Which of the five aggregates do you most stubbornly claim as “I” or “mine”?'),
      options: [
        { id: 'rupa', verdict: 'open', tags: ['f1-anker-rupa'], next: 'f1-zeichen',
          text: L('Den Körper (*rūpa*).', 'The body (*rūpa*).'),
          fb: L(
`Das ist der häufigste und der gröbste Anker. Prüfe mit MN 44 die vier Weisen: Bin ich der Körper? Habe ich ihn? Ist er in mir? Bin ich in ihm? Und mit SN 22.59: Ist er beständig? Ist es angemessen, Unbeständiges „mein Selbst“ zu nennen? Achte darauf, ob nach dem Loslassen des Körpers etwas Feineres seine Stelle einnimmt.`,
`This is the most common and the coarsest anchor. Check the four ways from MN 44: am I the body? Do I have it? Is it in me? Am I in it? And with SN 22.59: is it permanent? Is it fitting to call the impermanent “my self”? Watch whether something subtler takes its place once the body is let go.`) },
        { id: 'vedana', verdict: 'open', tags: ['f1-anker-vedana'], next: 'f1-zeichen',
          text: L('Die Gefühle, angenehm oder unangenehm (*vedanā*).', 'Feelings, pleasant or unpleasant (*vedanā*).'),
          fb: L(
`Wer sich über das Gefühlte bestimmt, sagt „mir geht es gut“ oder „mir geht es schlecht“ und meint damit sich selbst. SN 36.6 unterscheidet den ersten Pfeil, das Gefühl, vom zweiten, der Aneignung und dem Widerstand. MN 148 prüft auch das Gefühl darauf, ob es Selbst sein kann. Beobachte, wie schnell aus „unangenehm“ ein „ich leide“ wird.`,
`Whoever defines themselves by what is felt says “I’m fine” or “I’m not fine” and means themselves. SN 36.6 distinguishes the first arrow, the feeling, from the second, appropriation and resistance. MN 148 also tests feeling for whether it can be self. Watch how fast “unpleasant” becomes “I am suffering”.`) },
        { id: 'sanna', verdict: 'open', tags: ['f1-anker-sanna'], next: 'f1-zeichen',
          text: L('Das Wahrnehmen und Erkennen (*saññā*).', 'Perceiving and recognising (*saññā*).'),
          fb: L(
`Das ist selten der erste Anker, aber ein zäher: „Ich bin der, der das erkennt.“ Bei analytisch veranlagten Menschen sitzt hier oft viel Identität. Prüfe: Erkennen geschieht, wenn es Bedingungen dafür gibt. Gibt es darüber hinaus jemanden, der erkennt?`,
`This is rarely the first anchor, but a tough one: “I am the one who recognises this.” In analytically minded people a lot of identity often sits here. Check: recognising happens when there are conditions for it. Is there anyone beyond that who recognises?`) },
        { id: 'sankhara', verdict: 'open', tags: ['f1-anker-sankhara'], next: 'f1-zeichen',
          text: L('Das Wollen, Entscheiden und Denken (*saṅkhāra*).', 'Willing, deciding and thinking (*saṅkhāra*).'),
          fb: L(
`Das ist der Täter-Anker: „Ich entscheide, ich will.“ Schanilecs Übung setzt genau hier an: Heb den Arm und such den, der ihn gehoben hat ([Simply The Seen, Fessel 1](${STS}1st-fetter.html)). Achte darauf, dass „ich finde niemanden“ nicht in „niemand ist verantwortlich“ umschlägt. Die Absicht bleibt Kamma (AN 6.63).`,
`This is the doer anchor: “I decide, I want.” Schanilec’s exercise starts exactly here: raise your arm and look for the one who raised it ([Simply The Seen, fetter 1](${STS}1st-fetter.html)). Make sure “I find nobody” does not flip into “nobody is responsible”. Intention remains kamma (AN 6.63).`) },
        { id: 'vinnana', verdict: 'open', tags: ['f1-anker-vinnana'], next: 'f1-zeichen',
          text: L('Das Gewahrsein selbst (*viññāṇa*).', 'Awareness itself (*viññāṇa*).'),
          fb: L(
`Das ist der feinste Anker, und nonduale Lehren bestärken ihn oft. Wenn du die Frage nach dem Gewahrsein erkannt hast, siehst du die Spannung: Zu verstehen, dass Gewahrsein bedingt ist (MN 38), und es trotzdem als Heimat zu bewohnen, sind zwei verschiedene Dinge. Hier sitzt die Arbeit.`,
`This is the subtlest anchor, and nondual teachings often reinforce it. If you saw through the awareness question, you see the tension: understanding that awareness is conditioned (MN 38) and still inhabiting it as home are two different things. This is where the work lies.`) },
        { id: 'keiner', verdict: 'open', tags: ['f1-anker-keiner'], next: 'f1-zeichen',
          text: L('Keine. Ich finde nichts, das ich beanspruche.', 'None. I find nothing that I claim.'),
          fb: L(
`Das kann eine echte Beobachtung sein, oder die Stimme dessen, der nichts findet. Der Kanon prüft nicht den einzelnen Moment, sondern ob die Ansicht unter Belastung wiederkommt: bei Kränkung, Krankheit, Verlust. Schanilec beschreibt das Wegfallen als „da ist einfach niemand“, nennt dieses erste Sehen aber selbst vorläufig ([Simply The Seen, Fessel 1](${STS}1st-fetter.html)). Frag dich: Wer stellt fest, dass er nichts beansprucht? Wenn in der Antwort ein „ich“ vorkommt, bist du bei Klasse E.`,
`That can be a genuine observation, or the voice of the one who finds nothing. The canon does not test the single moment but whether the view returns under strain: when insulted, ill, bereaved. Schanilec describes the falling away as “there’s simply nobody there”, yet calls this first seeing preliminary himself ([Simply The Seen, fetter 1](${STS}1st-fetter.html)). Ask yourself: who notes that he claims nothing? If an “I” appears in the answer, you are at class E.`) },
      ],
    },

    'f1-zeichen': {
      fetter: 1, kind: 'question',
      title: L('Woran merkt man es?', 'How would you know?'),
      text: L(
`Zum Abschluss der ersten Fessel eine Frage, die über Erfolg und Selbsttäuschung entscheidet.`,
`To close the first fetter, a question that separates success from self-deception.`),
      q: L('Woran würdest du merken, dass die erste Fessel fehlt?', 'How would you notice that the first fetter is gone?'),
      options: [
        { id: 'a', verdict: 'miss', tags: ['f1-zustand'], next: 'f1-bilanz',
          text: L('An dauerhafter Weite, Stille oder Glückseligkeit.', 'By lasting spaciousness, stillness or bliss.'),
          fb: L(
`Daneben. Zustände kommen und gehen, und der Kanon beschreibt den Stromeingetretenen nicht über einen Zustand. Wer die erste Fessel an einem Zustand misst, macht das Mittel zum Ziel (Klasse D) und glaubt am nächsten schlechten Tag, er habe es verloren. Auf der Karte: „Versenkung als Ziel“.`,
`Off the mark. States come and go, and the canon does not describe the stream-enterer by a state. Whoever measures the first fetter by a state makes the means the end (class D) and on the next bad day believes it has been lost. On the map: “Absorption as the goal”.`) },
        { id: 'b', verdict: 'miss', tags: ['f1-stufen'],
          next: [{ when: { unvisited: ['f1-khemaka'] }, to: 'f1-khemaka' }, { to: 'f1-bilanz' }],
          text: L('Ich wäre frei von Ärger und Begierde.', 'I would be free of anger and desire.'),
          fb: L(
`Daneben. Ärger und Begierde gehören zur vierten und fünften Fessel. Sie werden beim Einmalwiederkehrer geschwächt und erst beim Nichtwiederkehrer aufgegeben (MN 64). Ein Stromeingetretener kann noch zornig werden. Wer das verwechselt, überfordert sich oder überschätzt sich.`,
`Off the mark. Anger and desire belong to the fourth and fifth fetters. They are weakened in the once-returner and abandoned only in the non-returner (MN 64). A stream-enterer can still become angry. Whoever confuses this either overburdens or overrates themselves.`) },
        { id: 'c', verdict: 'right', tags: ['f1-zeichen-sn55'], next: 'f1-bilanz',
          text: L('An geprüftem Vertrauen in Buddha, Lehre und Gemeinschaft und an einer Sittlichkeit, die nicht bricht und an der ich nicht hänge. Und daran, dass die Ich-Ansicht auch unter Belastung nicht zurückkehrt.', 'By verified confidence in the Buddha, the teaching and the community, and by a virtue that does not break and that I do not cling to. And by the self-view not returning even under strain.'),
          fb: L(
`Das sind die vier Glieder des Stromeintritts (SN 55.1): unerschütterliches Vertrauen in Buddha, Dhamma und Saṅgha und eine Sittlichkeit, die ungebrochen und „nicht ergriffen“ ist (*aparāmaṭṭha*). Bemerkenswert: Der Kanon misst den Stromeintritt an Vertrauen und Ethik, nicht an einem Erlebnis. Das Wort *aparāmaṭṭha* begegnet dir bei der dritten Fessel wieder.`,
`These are the four factors of stream-entry (SN 55.1): unshakeable confidence in the Buddha, Dhamma and Saṅgha, and a virtue that is unbroken and “not grasped” (*aparāmaṭṭha*). Notably, the canon measures stream-entry by confidence and ethics, not by an experience. You will meet the word *aparāmaṭṭha* again at the third fetter.`) },
        { id: 'd', verdict: 'partial', tags: ['f1-selbstzeugnis'], next: 'f1-bilanz',
          text: L('Ich weiß es einfach. Es ist offensichtlich.', 'I just know. It is obvious.'),
          fb: L(
`Halb. Der Kanon kennt ein Wissen, das nicht von anderen abhängt (SN 12.15). Aber Selbstbeglaubigung ist auch der klassische Ort des Selbstbetrugs (Klasse E). Der Unterschied liegt darin, ob das Wissen prüfbar bleibt: an Vertrauen, an Ethik und daran, was unter Belastung geschieht.`,
`Half right. The canon knows a knowledge that does not depend on others (SN 12.15). But self-certification is also the classic site of self-deception (class E). The difference is whether the knowledge stays testable: by confidence, by ethics, and by what happens under strain.`) },
      ],
    },

    'f1-bilanz': {
      fetter: 1, kind: 'summary',
      title: L('Zwischenstand: erste Fessel', 'Interim result: first fetter'),
      text: L(
`Hier siehst du, was sich bei der ersten Fessel gezeigt hat. Fehlsichten sind den Klassen der Near-Misses-Karten zugeordnet; die Links führen zum passenden Eintrag.`,
`Here you see what emerged at the first fetter. Wrong views are assigned to the classes of the Near Misses maps; the links lead to the matching entry.`),
      next: 'f2-was',
    },

    // ── Fessel 2: vicikicchā ─────────────────────────────────────────────────
    'f2-was': {
      fetter: 2, kind: 'question',
      title: L('Welcher Zweifel?', 'Which doubt?'),
      text: L(
`Die zweite Fessel heißt *vicikicchā*, Zweifel oder Unschlüssigkeit. Nach MN 2 fällt sie zusammen mit der ersten.`,
`The second fetter is called *vicikicchā*, doubt or indecision. According to MN 2 it falls together with the first.`),
      q: L('Welcher Zweifel ist hier gemeint?', 'Which doubt is meant here?'),
      variants: [
        { when: { visit: 2, has: ['f2-kalama-widerspruch'] },
          lead: L(
`Du hattest die Kālāma-Rede für einen Widerspruch zur zweiten Fessel gehalten. Wenn es zwei Arten von Zweifel gibt: Welche ist hier gemeint?`,
`You took the Kālāma discourse to contradict the second fetter. If there are two kinds of doubt: which one is meant here?`) },
        { when: { visit: 2 },
          lead: L(`Zurück zur Ausgangsfrage der zweiten Fessel. Beim letzten Mal: „{last}“.`, `Back to the opening question of the second fetter. Last time: “{last}”.`) },
      ],
      exit: [{ when: { unvisited: ['f2-sechzehn'] }, to: 'f2-sechzehn' }, ...AFTER_16],
      options: [
        { id: 'a', verdict: 'miss', tags: ['f2-pruefen-verboten'], next: 'f2-kalama',
          text: L('Jeder Zweifel, auch das kritische Prüfen. Wer zweifelt, ist noch gefesselt.', 'Every doubt, critical testing included. Whoever doubts is still fettered.'),
          fb: L(
`Daneben. Der Buddha fordert das Prüfen ausdrücklich, sogar das Prüfen seiner selbst (MN 47). Wer jeden Zweifel für eine Fessel hält, landet beim blinden Glauben, und der ist der nahe Feind des geprüften Vertrauens. Die nächste Frage zeigt eine berühmte Stelle dazu.`,
`Off the mark. The Buddha explicitly calls for testing, even testing himself (MN 47). Whoever takes every doubt for a fetter ends up with blind faith, and that is the near enemy of verified confidence. The next question shows a famous passage on this.`) },
        { id: 'b', verdict: 'right', tags: ['f2-was-erkannt'],
          next: [{ when: { unvisited: ['f2-sechzehn'] }, to: 'f2-sechzehn' }, { to: 'f2-kalama' }],
          text: L('Die Unschlüssigkeit gegenüber Lehrer, Lehre, Gemeinschaft und Übung, und das Kreisen um Fragen wie „War ich früher? Was bin ich?“', 'Indecision about the teacher, the teaching, the community and the practice, and circling around questions like “Was I in the past? What am I?”'),
          fb: L(
`Ja. MN 2 nennt sechzehn solche Fragen: fünf über die Vergangenheit, fünf über die Zukunft und sechs über die Gegenwart, darunter „Bin ich? Bin ich nicht? Was bin ich?“ Die Abhidhamma-Tradition fügt den Zweifel an Buddha, Dhamma, Saṅgha und Übung hinzu. Auffällig ist, wie sehr dieser Zweifel um das Ich kreist.`,
`Yes. MN 2 names sixteen such questions: five about the past, five about the future and six about the present, among them “Am I? Am I not? What am I?” The Abhidhamma tradition adds doubt about the Buddha, Dhamma, Saṅgha and practice. It is striking how much this doubt circles around the self.`) },
        { id: 'c', verdict: 'partial', tags: ['f2-selbstzweifel'],
          next: [{ when: { unvisited: ['f2-sechzehn'] }, to: 'f2-sechzehn' }, { to: 'f2-kalama' }],
          text: L('Mangelndes Selbstvertrauen: der Zweifel, ob ich das überhaupt kann.', 'Lack of self-confidence: the doubt whether I can do it at all.'),
          fb: L(
`Teilweise. Psychologisch ist das ein echtes Hindernis, und es liegt in der Nähe. Aber die zweite Fessel ist enger und grundsätzlicher: das Kreisen um „Was bin ich?“ (MN 2) und die Unentschiedenheit gegenüber dem Weg selbst. Der Selbstzweifel ist eine ihrer Erscheinungen, nicht ihr Kern.`,
`Partly. Psychologically it is a real obstacle, and it lies close by. But the second fetter is narrower and more fundamental: circling around “What am I?” (MN 2) and indecision about the path itself. Self-doubt is one of its manifestations, not its core.`) },
        { id: 'd', verdict: 'miss', tags: ['f2-studium'],
          next: [{ when: { unvisited: ['f2-nahrung'] }, to: 'f2-nahrung' }, { to: 'f2-kalama' }],
          text: L('Intellektuelle Unsicherheit, die man durch gründliches Studium beseitigt.', 'Intellectual uncertainty that one removes by thorough study.'),
          fb: L(
`Daneben. Der Buddha verneint, dass Reinheit durch Lernen oder Wissen kommt (Sn 4.9). Studium kann Zweifel vorübergehend ruhigstellen, ohne seine Quelle zu berühren. Was den Zweifel tatsächlich nährt und aushungert, beschreibt SN 46.51.`,
`Off the mark. The Buddha denies that purity comes through learning or knowledge (Sn 4.9). Study can quieten doubt for a while without touching its source. What actually feeds and starves doubt is described in SN 46.51.`) },
      ],
    },

    'f2-kalama': {
      fetter: 2, kind: 'question',
      title: L('Die Kālāmas', 'The Kālāmas'),
      text: L(
`Die Kālāmas sind verunsichert, weil jeder Lehrer, der durch ihren Ort kommt, die eigene Lehre lobt und die der anderen herabsetzt. Der Buddha sagt ihnen: Natürlich seid ihr unsicher, natürlich zweifelt ihr. Wo es Gründe zum Zweifeln gibt, entsteht Unsicherheit (AN 3.65).`,
`The Kālāmas are unsettled because every teacher passing through their town praises his own doctrine and disparages the others. The Buddha tells them: of course you are uncertain, of course you doubt. Where there are grounds for doubt, uncertainty arises (AN 3.65).`),
      q: L('Widerspricht das der zweiten Fessel?', 'Does this contradict the second fetter?'),
      variants: [
        { when: { visit: 2 },
          lead: L(`Du siehst die Kālāma-Stelle ein zweites Mal. Beim letzten Mal: „{last}“.`, `You are seeing the Kālāma passage a second time. Last time: “{last}”.`) },
      ],
      exit: AFTER_16,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f2-kalama-widerspruch'], next: 'f2-was',
          text: L('Ja. Die Lehre ist an dieser Stelle widersprüchlich.', 'Yes. The teaching is contradictory at this point.'),
          fb: L(
`Daneben. Der Widerspruch löst sich, wenn man sieht, wohin der Buddha den Zweifel lenkt: auf die Frage, was heilsam und was unheilsam ist. Zurück zur Frage, welcher Zweifel mit der Fessel gemeint ist.`,
`Off the mark. The contradiction dissolves once one sees where the Buddha directs the doubt: to the question of what is wholesome and what is unwholesome. Back to the question of which doubt the fetter means.`) },
        { id: 'b', verdict: 'right', tags: ['f2-pruefzweifel'], next: AFTER_16,
          text: L('Nein. Prüfender Zweifel richtet sich auf heilsam und unheilsam und mündet in eigenes Wissen. Die Fessel ist der Zweifel, der nicht zum Prüfen kommt.', 'No. Testing doubt is directed at wholesome and unwholesome and ends in one’s own knowledge. The fetter is the doubt that never gets to testing.'),
          fb: L(
`Genau. Der Buddha gibt den Kālāmas ein Kriterium: Wenn ihr selbst erkennt, dass etwas unheilsam ist, von Verständigen getadelt wird und zu Schaden und Leid führt, dann gebt es auf (AN 3.65). Gier, Hass und Verblendung nennt er als Beispiele. Prüfen führt zu einer Entscheidung, *vicikicchā* verhindert sie.`,
`Exactly. The Buddha gives the Kālāmas a criterion: when you know for yourselves that something is unwholesome, criticised by the wise, and leads to harm and suffering, then abandon it (AN 3.65). He names greed, hatred and delusion as examples. Testing leads to a decision; *vicikicchā* prevents one.`) },
        { id: 'c', verdict: 'miss', tags: ['f2-kalama-freibrief'], next: AFTER_16,
          text: L('Die Kālāma-Rede erlaubt mir, alles abzulehnen, was mir nicht einleuchtet.', 'The Kālāma discourse allows me to reject anything that does not make sense to me.'),
          fb: L(
`Daneben. So wird die Rede heute oft zitiert, aber sie sagt mehr. Neben der eigenen Einsicht nennt der Buddha das Urteil der Verständigen und die Folgen, nämlich Schaden oder Wohl (AN 3.65). Ohne diese Kriterien wird die Rede zum Freibrief für Vorlieben, Klasse G.`,
`Off the mark. That is how the discourse is often quoted today, but it says more. Besides one’s own insight, the Buddha names the judgement of the wise and the consequences, harm or welfare (AN 3.65). Without these criteria the discourse becomes a licence for preferences, class G.`) },
      ],
    },

    'f2-sechzehn': {
      fetter: 2, kind: 'question',
      title: L('Sechzehn Fragen', 'Sixteen questions'),
      text: L(
`Die sechzehn Fragen aus MN 2 kehren in SN 12.20 wieder. Dort heißt es: Wer das bedingte Entstehen mit rechter Weisheit gesehen hat, für den ist es unmöglich, zurückzulaufen und zu fragen: „War ich in der Vergangenheit? Was bin ich jetzt?“`,
`The sixteen questions of MN 2 recur in SN 12.20. There it says: for one who has seen dependent arising with right wisdom, it is impossible to run back and ask: “Was I in the past? What am I now?”`),
      q: L('Warum verbindet der Kanon den Zweifel so eng mit Fragen nach dem Ich?', 'Why does the canon link doubt so closely to questions about the self?'),
      options: [
        { id: 'a', verdict: 'miss', tags: ['f2-zufall'], next: AFTER_16,
          text: L('Zufall der Überlieferung. Zweifel und Ich haben nichts miteinander zu tun.', 'An accident of transmission. Doubt and self have nothing to do with each other.'),
          fb: L(
`Unwahrscheinlich. Die Verbindung ist zu systematisch: dieselben Fragen in MN 2 und SN 12.20, und die drei Fesseln fallen zusammen. Alle sechzehn Fragen setzen ein „ich“ voraus, das war, sein wird oder ist.`,
`Unlikely. The link is too systematic: the same questions in MN 2 and SN 12.20, and the three fetters fall together. All sixteen questions presuppose an “I” that was, will be or is.`) },
        { id: 'b', verdict: 'right', tags: ['f2-zweifel-ich'], next: AFTER_16,
          text: L('Weil die Fragen ein Selbst voraussetzen. Wer bedingtes Entstehen sieht, hat keinen Grund mehr, sie zu stellen.', 'Because the questions presuppose a self. Whoever sees dependent arising has no reason left to ask them.'),
          fb: L(
`Ja. Die Fragen werden nicht beantwortet, sie fallen weg, weil ihre Voraussetzung wegfällt (SN 12.20). Das erklärt, warum Zweifel und Persönlichkeitsansicht zusammen fallen (MN 2). Schanilec sieht es ähnlich: Wo keine Selbstansicht mehr zu verteidigen ist, fällt auch der Zweifel ([Simply The Seen, Fessel 2](${STS}2nd-fetter.html)).`,
`Yes. The questions are not answered; they fall away because their premise falls away (SN 12.20). This explains why doubt and identity view fall together (MN 2). Schanilec sees it similarly: where there is no self-view left to defend, doubt falls too ([Simply The Seen, fetter 2](${STS}2nd-fetter.html)).`) },
        { id: 'c', verdict: 'miss', tags: ['f2-gewahrsein-antwort'], next: 'f1-gewahrsein',
          text: L('Weil man diese Fragen beantworten muss, am besten mit „Ich bin zeitloses Gewahrsein“.', 'Because these questions must be answered, best with “I am timeless awareness”.'),
          fb: L(
`Daneben. Das beantwortet „Was bin ich?“, statt die Frage fallen zu lassen. Und die Antwort ist die feinste der 20 Formen der ersten Fessel. Es geht deshalb noch einmal zu ihr zurück, danach weiter mit dem Zweifel.`,
`Off the mark. This answers “What am I?” instead of letting the question fall away. And the answer is the subtlest of the 20 forms of the first fetter. So you go back to it once more, then on with doubt.`) },
      ],
    },

    'f2-nahrung': {
      fetter: 2, kind: 'question',
      title: L('Was den Zweifel nährt', 'What feeds doubt'),
      text: L(
`SN 46.51 fragt bei jedem der fünf Hindernisse: Was nährt es, und was entzieht ihm die Nahrung? Zweifel ist eines dieser Hindernisse.`,
`SN 46.51 asks of each of the five hindrances: what feeds it, and what deprives it of food? Doubt is one of these hindrances.`),
      q: L('Was entzieht dem Zweifel die Nahrung?', 'What deprives doubt of its food?'),
      options: [
        { id: 'a', verdict: 'miss', tags: ['f2-studium'], next: 'f2-schanilec',
          text: L('Mehr lesen, mehr Lehrer hören, mehr vergleichen.', 'Reading more, listening to more teachers, comparing more.'),
          fb: L(
`Daneben, auch wenn es naheliegt. Mehr Vergleich liefert dem Zweifel oft nur neues Futter; genau deshalb waren die Kālāmas verunsichert (AN 3.65). Nach SN 46.51 nährt unweise Aufmerksamkeit den Zweifel, nicht ein Mangel an Information.`,
`Off the mark, though it seems obvious. More comparison often just gives doubt more food; that is exactly why the Kālāmas were unsettled (AN 3.65). According to SN 46.51, doubt is fed by unwise attention, not by a lack of information.`) },
        { id: 'b', verdict: 'right', tags: ['f2-yoniso'], next: 'f2-schanilec',
          text: L('Weise Aufmerksamkeit darauf, was heilsam und unheilsam, tadelnswert und untadelig, grob und fein, dunkel und hell ist.', 'Wise attention to what is wholesome and unwholesome, blameworthy and blameless, coarse and refined, dark and bright.'),
          fb: L(
`So steht es in SN 46.51. Das Mittel gegen den Zweifel ist keine Antwort auf die großen Fragen, sondern Unterscheidung im Kleinen: Was tut mir und anderen gut, was nicht? Es ist dasselbe Kriterium wie bei den Kālāmas. Der Zweifel verliert seinen Halt, wenn man ihn an der Erfahrung prüft.`,
`That is SN 46.51. The remedy for doubt is not an answer to the big questions but discernment in small things: what does me and others good, and what does not? It is the same criterion as with the Kālāmas. Doubt loses its hold when tested against experience.`) },
        { id: 'c', verdict: 'miss', tags: ['f2-blinder-glaube'], next: 'f2-schanilec',
          text: L('Dem Lehrer vertrauen, ohne weiter zu fragen.', 'Trusting the teacher without asking further.'),
          fb: L(
`Daneben. Das ist der nahe Feind des Vertrauens: Es sieht aus wie Zweifelsfreiheit, ist aber nur ausgesetzter Zweifel. Der Buddha verlangt, sogar ihn selbst zu prüfen (MN 47). Geprüftes Vertrauen (*avecca-pasāda*) hat geprüft; blinder Glaube vermeidet das Prüfen.`,
`Off the mark. This is the near enemy of confidence: it looks like freedom from doubt but is only suspended doubt. The Buddha demands that even he be tested (MN 47). Verified confidence (*avecca-pasāda*) has tested; blind faith avoids testing.`) },
        { id: 'd', verdict: 'partial', tags: ['f2-unterdruecken'], next: 'f2-schanilec',
          text: L('Den Zweifel ignorieren und den Gedanken nicht folgen.', 'Ignoring the doubt and not following the thoughts.'),
          fb: L(
`Halb. Nicht jedem zweifelnden Gedanken nachzugehen ist vernünftig; Grübeln nährt den Zweifel. Aber Ignorieren ist Unterdrücken, und Unterdrücktes bleibt (auf der Karte: „Spirituelles Umgehen“). SN 46.51 setzt an die Stelle des Ignorierens ein Hinsehen: unterscheiden, was heilsam ist.`,
`Half right. Not following every doubting thought is sensible; brooding feeds doubt. But ignoring is suppressing, and what is suppressed stays (on the map: “Spiritual bypassing”). SN 46.51 replaces ignoring with looking: discerning what is wholesome.`) },
      ],
    },

    'f2-schanilec': {
      fetter: 2, kind: 'question',
      title: L('Nicht direkt angehen?', 'Not tackle it directly?'),
      text: L(
`Schanilec rät, die zweite Fessel nicht direkt brechen zu wollen. Sie falle von selbst, wenn die erste durchschaut sei, und zeige sich meist erst im Rückblick ([Simply The Seen, Fessel 2](${STS}2nd-fetter.html)).`,
`Schanilec advises against trying to break the second fetter directly. It falls by itself once the first has been seen through, and usually becomes clear only in retrospect ([Simply The Seen, fetter 2](${STS}2nd-fetter.html)).`),
      q: L('Wie steht das zum Kanon?', 'How does this relate to the canon?'),
      options: [
        { id: 'a', verdict: 'partial', tags: ['f2-nichts-tun'],
          next: [{ when: { unvisited: ['f2-sechzehn'] }, to: 'f2-sechzehn' }, { to: 'f2-wo' }],
          text: L('Es stimmt ganz. Die drei Fesseln fallen zusammen (MN 2), also muss man am Zweifel nichts tun.', 'It is entirely right. The three fetters fall together (MN 2), so nothing needs doing about doubt.'),
          fb: L(
`Halb. Dass sie zusammen fallen, stimmt (MN 2). Vorher aber ist der Zweifel ein Hindernis (*nīvaraṇa*), das die Sammlung stört, und dafür gibt der Kanon ein Gegenmittel an (SN 46.51). Bis zum Fallen der ersten Fessel nichts zu tun, verschenkt dieses Werkzeug.`,
`Half right. That they fall together is correct (MN 2). Before that, however, doubt is a hindrance (*nīvaraṇa*) that disturbs concentration, and the canon gives a remedy for it (SN 46.51). Doing nothing until the first fetter falls throws that tool away.`) },
        { id: 'b', verdict: 'miss', tags: ['f2-glaube-zuerst'],
          next: [{ when: { unvisited: ['f2-sechzehn'] }, to: 'f2-sechzehn' }, { to: 'f2-wo' }],
          text: L('Es ist falsch. Zweifel muss man zuerst durch Glauben ausräumen, dann kann man üben.', 'It is wrong. Doubt must first be cleared away by faith; then one can practise.'),
          fb: L(
`Daneben. Der Kanon setzt nicht Glauben an die Stelle des Prüfens, sondern Vertrauen, das sich im Prüfen bewährt (MN 47). Und Schanilec hat recht damit, dass der Rest des Zweifels an der Selbstansicht hängt (SN 12.20).`,
`Off the mark. The canon does not put faith in place of testing, but confidence that proves itself in testing (MN 47). And Schanilec is right that the residue of doubt hangs on the self-view (SN 12.20).`) },
        { id: 'c', verdict: 'right', tags: ['f2-beides'],
          next: [{ when: { unvisited: ['f2-sechzehn'] }, to: 'f2-sechzehn' }, { to: 'f2-wo' }],
          text: L('Teils. Sie fallen zusammen, aber vorher wird der Zweifel als Hindernis bearbeitet, durch weise Aufmerksamkeit. Sein Kern hängt an der Selbstansicht.', 'Partly. They fall together, but before that doubt is worked on as a hindrance, through wise attention. Its core hangs on the self-view.'),
          fb: L(
`Genau. Beide Beschreibungen gelten, auf verschiedenen Ebenen. Als Hindernis in der Übung wird der Zweifel ausgehungert (SN 46.51). Als Fessel fällt er mit der Persönlichkeitsansicht, weil die sechzehn Fragen ihre Voraussetzung verlieren (SN 12.20).`,
`Exactly. Both descriptions hold, on different levels. As a hindrance in practice, doubt is starved (SN 46.51). As a fetter it falls with identity view, because the sixteen questions lose their premise (SN 12.20).`) },
      ],
    },

    'f2-wo': {
      fetter: 2, kind: 'question',
      title: L('Wo zweifelst du?', 'Where do you doubt?'),
      text: L(`Wieder eine Beobachtung, keine Prüfungsfrage.`, `Again an observation, not a test question.`),
      q: L('Wo ist dein Zweifel im Moment am deutlichsten?', 'Where is your doubt most noticeable at the moment?'),
      options: [
        { id: 'lehre', verdict: 'open', tags: ['f2-wo-lehre'],
          next: [{ when: { any: ['f2-blinder-glaube', 'f2-glaube-zuerst'] }, to: 'f2-gewissheit' }, { to: 'f2-bilanz' }],
          text: L('An einzelnen Lehrinhalten, etwa Wiedergeburt oder Kamma.', 'About particular teachings, such as rebirth or kamma.'),
          fb: L(
`Das ist ein ehrlicher Zweifel und kein Hindernis für den Anfang. Der Buddha bietet dafür in MN 60 eine „unanfechtbare Lehre“ an: Wer heilsam lebt, ist in jedem Fall gut beraten, ob es ein Danach gibt oder nicht. Prüfe, ob dieser Zweifel dich am Üben hindert oder nur am Glauben. Nur das Erste ist *vicikicchā*.`,
`This is honest doubt and no obstacle for a beginning. For it, the Buddha offers in MN 60 an “incontrovertible teaching”: whoever lives wholesomely is well advised in any case, whether there is an afterwards or not. Check whether this doubt keeps you from practising or only from believing. Only the former is *vicikicchā*.`) },
        { id: 'methode', verdict: 'open', tags: ['f2-wo-methode'],
          next: [{ when: { any: ['f2-blinder-glaube', 'f2-glaube-zuerst'] }, to: 'f2-gewissheit' }, { to: 'f2-bilanz' }],
          text: L('An der Methode: ob das, was ich übe, der richtige Weg ist.', 'About the method: whether what I practise is the right path.'),
          fb: L(
`Hier hilft das Kriterium aus AN 3.78: Nimmt beim Üben das Unheilsame ab und das Heilsame zu? Das lässt sich prüfen. Wer zwischen Methoden hin- und herspringt, ohne eine lange genug zu prüfen, füttert den Zweifel (SN 46.51).`,
`The criterion of AN 3.78 helps here: in practising, do unwholesome qualities decrease and wholesome ones increase? That can be tested. Whoever jumps between methods without testing any of them long enough feeds doubt (SN 46.51).`) },
        { id: 'ich', verdict: 'open', tags: ['f2-wo-ich'],
          next: [{ when: { any: ['f2-blinder-glaube', 'f2-glaube-zuerst'] }, to: 'f2-gewissheit' }, { to: 'f2-bilanz' }],
          text: L('An mir: ob ich dazu fähig bin.', 'About myself: whether I am capable of it.'),
          fb: L(
`Sieh, wie dieser Zweifel gebaut ist: Er braucht ein „ich“, das fähig oder unfähig ist. Damit gehört er zu den sechzehn Fragen (MN 2). Er löst sich nicht durch Ermutigung, sondern dadurch, dass seine Voraussetzung durchsichtig wird.`,
`See how this doubt is built: it needs an “I” that is capable or incapable. That makes it one of the sixteen questions (MN 2). It does not dissolve through encouragement but through its premise becoming transparent.`) },
        { id: 'lehrer', verdict: 'open', tags: ['f2-wo-lehrer'],
          next: [{ when: { any: ['f2-blinder-glaube', 'f2-glaube-zuerst'] }, to: 'f2-gewissheit' }, { to: 'f2-bilanz' }],
          text: L('An Lehrern oder Gemeinschaften.', 'About teachers or communities.'),
          fb: L(
`Das ist oft berechtigt, denn nicht jeder Lehrer verdient Vertrauen. MN 47 gibt Kriterien, um einen Lehrer zu prüfen, sogar den Buddha selbst. Unterscheide den berechtigten Zweifel an einer Person vom Zweifel am Weg.`,
`That is often justified; not every teacher deserves trust. MN 47 gives criteria for testing a teacher, even the Buddha himself. Distinguish justified doubt about a person from doubt about the path.`) },
        { id: 'sicher', verdict: 'open', tags: ['f2-wo-sicher'], next: 'f2-gewissheit',
          text: L('Kaum noch. Ich bin mir sicher.', 'Hardly any more. I am sure.'),
          fb: L(
`Gewissheit ist nicht dasselbe wie Freiheit von *vicikicchā*. Sie kann aus Einsicht kommen, aber auch aus Festlegung. Dazu folgt eine Frage.`,
`Certainty is not the same as freedom from *vicikicchā*. It can come from insight, but also from fixation. A question on this follows.`) },
      ],
    },

    'f2-gewissheit': {
      fetter: 2, kind: 'question',
      title: L('Gewissheit oder Vertrauen?', 'Certainty or confidence?'),
      text: L(
`Der Stromeingetretene hat nach SN 55.1 unerschütterliches Vertrauen (*avecca-pasāda*) in Buddha, Dhamma und Saṅgha.`,
`According to SN 55.1 the stream-enterer has unshakeable confidence (*avecca-pasāda*) in the Buddha, Dhamma and Saṅgha.`),
      q: L('Was unterscheidet dieses Vertrauen von bloßer Gewissheit?', 'What distinguishes this confidence from mere certainty?'),
      variants: [
        { when: { has: ['f2-wo-sicher'] },
          lead: L(`Du hast gesagt, du seist dir sicher. Hier geht es darum, woher diese Sicherheit kommt.`, `You said you are sure. This is about where that certainty comes from.`) },
        { when: { any: ['f2-blinder-glaube', 'f2-glaube-zuerst'] },
          lead: L(`Bei dieser Fessel hast du Vertrauen mehrfach vor das Prüfen gestellt. Deshalb diese Zusatzfrage.`, `At this fetter you have put trust before testing more than once. Hence this extra question.`) },
      ],
      options: [
        { id: 'a', verdict: 'miss', tags: ['f2-gewissheit-gleich'], next: 'f2-bilanz',
          text: L('Nichts. Beides heißt, nicht mehr zu zweifeln.', 'Nothing. Both mean no longer doubting.'),
          fb: L(
`Daneben. Gewissheit kann auch Festlegung sein, und die Festlegung auf eine Ansicht ist nach MN 2 gerade eine Fessel. Ohne diese Unterscheidung wird jede starke Überzeugung zum Zeichen des Stromeintritts, und das Ich hat einen neuen Besitz (Klasse E).`,
`Off the mark. Certainty can also be fixation, and fixation on a view is, according to MN 2, precisely a fetter. Without this distinction every strong conviction becomes a sign of stream-entry, and the self has a new possession (class E).`) },
        { id: 'b', verdict: 'right', tags: ['f2-avecca'], next: 'f2-bilanz',
          text: L('Es ist durch eigenes Prüfen gewachsen und hat dabei Wurzeln gefasst. Es scheut die Prüfung nicht.', 'It has grown through one’s own testing and taken root in it. It does not shy away from being tested.'),
          fb: L(
`Ja. In MN 47 prüft der Mönch den Lehrer an allem, was er sehen und hören kann, und gewinnt so ein Vertrauen, das in Einsicht wurzelt. *Avecca* heißt etwa „durchdringend“, „bis auf den Grund“. Solches Vertrauen muss den Zweifel nicht unterdrücken; es hat ihn durchlaufen.`,
`Yes. In MN 47 the monk tests the teacher by everything he can see and hear, and so gains a confidence rooted in insight. *Avecca* means roughly “penetrating”, “to the ground”. Such confidence need not suppress doubt; it has passed through it.`) },
        { id: 'c', verdict: 'miss', tags: ['f2-gefuehl-sicherheit'], next: 'f2-bilanz',
          text: L('Es ist ein tiefes Gefühl von Sicherheit.', 'It is a deep feeling of security.'),
          fb: L(
`Daneben. Gefühle von Sicherheit kommen und gehen, auch in der Versenkung. Wer Vertrauen an einem Gefühl misst, macht es vom Zustand abhängig. Der Kanon beschreibt es über seinen Gegenstand und seine Herkunft: Vertrauen in Buddha, Dhamma und Saṅgha, gewachsen aus Prüfung (MN 47).`,
`Off the mark. Feelings of security come and go, in absorption too. Whoever measures confidence by a feeling makes it dependent on a state. The canon describes it by its object and its origin: confidence in the Buddha, Dhamma and Saṅgha, grown out of testing (MN 47).`) },
      ],
    },

    'f2-bilanz': {
      fetter: 2, kind: 'summary',
      title: L('Zwischenstand: zweite Fessel', 'Interim result: second fetter'),
      text: L(`Was sich beim Zweifel gezeigt hat.`, `What emerged regarding doubt.`),
      next: 'f3-was',
    },

    // ── Fessel 3: sīlabbata-parāmāsa ─────────────────────────────────────────
    'f3-was': {
      fetter: 3, kind: 'question',
      title: L('Was ergriffen wird', 'What is grasped'),
      text: L(
`Die dritte Fessel heißt *sīlabbata-parāmāsa*. *Sīla* ist Sittlichkeit, *vata* Gelübde, Observanz oder Übungsweise. *Parāmāsa* heißt Ergreifen, Daranhaften, auch Missverstehen.`,
`The third fetter is called *sīlabbata-parāmāsa*. *Sīla* is virtue, *vata* a vow, observance or way of practice. *Parāmāsa* means grasping, clinging to, also misapprehending.`),
      q: L('Was ist die dritte Fessel?', 'What is the third fetter?'),
      variants: [
        { when: { visit: 2, has: ['f3-kanon-spaet'] },
          lead: L(
`Du hattest SN 55.1 für spätere Mönchsmoral gehalten. Angenommen, die Stelle gehört zum alten Bestand: Was folgt dann für die dritte Fessel?`,
`You took SN 55.1 for later monastic morality. Suppose the passage belongs to the early core: what follows for the third fetter?`) },
        { when: { visit: 2 },
          lead: L(`Zurück zur Grundfrage der dritten Fessel. Beim letzten Mal: „{last}“.`, `Back to the basic question of the third fetter. Last time: “{last}”.`) },
      ],
      exit: F3_EXIT,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f3-regeln-weg'], next: 'f3-sila',
          text: L('Das Einhalten von Regeln und Riten überhaupt. Wer frei ist, braucht sie nicht mehr.', 'Keeping rules and rites as such. Whoever is free no longer needs them.'),
          fb: L(
`Daneben, und mit Folgen. Die Fessel heißt nicht *sīlabbata*, sondern *sīlabbata-parāmāsa*: das Ergreifen. Der Stromeingetretene gibt die Sittlichkeit nicht auf, im Gegenteil (SN 55.1). Wer die Regeln mit der Fessel verwechselt, landet beim Antinomismus, Klasse C.`,
`Off the mark, with consequences. The fetter is not *sīlabbata* but *sīlabbata-parāmāsa*: the grasping. The stream-enterer does not give up virtue, quite the opposite (SN 55.1). Whoever confuses the rules with the fetter ends up in antinomianism, class C.`) },
        { id: 'b', verdict: 'right', tags: ['f3-paramasa'],
          next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, { to: 'f3-sila' }],
          text: L('Das Ergreifen von Regeln und Übungen, als würden sie aus sich heraus reinigen oder befreien.', 'Grasping at rules and practices as though they purified or liberated by themselves.'),
          fb: L(
`Genau. Die Fessel liegt im *parāmāsa*, im Ergreifen. Zur Zeit des Buddha gab es Asketen, die glaubten, durch die Lebensweise eines Hundes oder Rindes rein zu werden (MN 57). Das Muster ist zeitlos: Eine Übung wird für das gehalten, was befreit, statt für ein Mittel.`,
`Exactly. The fetter lies in the *parāmāsa*, the grasping. In the Buddha’s time there were ascetics who believed they would become pure by living like a dog or an ox (MN 57). The pattern is timeless: a practice is taken for what liberates, instead of for a means.`) },
        { id: 'c', verdict: 'miss', tags: ['f3-meditation-ausgenommen'],
          next: [{ when: { unvisited: ['f3-meditation'] }, to: 'f3-meditation' }, { to: 'f3-sila' }],
          text: L('Abergläubische Rituale, etwa Opfer oder Waschungen. Meditation ist nicht gemeint.', 'Superstitious rituals such as sacrifices or ablutions. Meditation is not meant.'),
          fb: L(
`Daneben. Rituale sind ein Beispiel, aber das Muster trifft jede Übung, die man ergreift, Meditation eingeschlossen. Gerade Meditierende sind dafür anfällig. Wer Versenkung, Stundenzahl oder Technik für das Ziel hält, steht auf der Karte bei „Versenkung als Ziel“ (Klasse D) oder bei „Achtsamkeit als Wellness“.`,
`Off the mark. Rituals are one example, but the pattern applies to any practice one grasps, meditation included. Meditators are especially prone to it. Whoever takes absorption, hours or technique for the goal stands on the map at “Absorption as the goal” (class D) or at “Mindfulness as wellness”.`) },
        { id: 'd', verdict: 'partial', tags: ['f3-gewohnheit'],
          next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, { to: 'f3-sila' }],
          text: L('Die Identifikation mit Gewohnheiten und Übungen, die mich als bestimmte Person ausweisen, bis hin zu der Art, wie ich meinen Kaffee trinke.', 'Identification with habits and practices that mark me as a particular person, down to how I take my coffee.'),
          fb: L(
`Teilweise. So erweitert Schanilec die Fessel ([Simply The Seen, Fessel 3](${STS}3rd-fetter.html)), und psychologisch trifft das etwas. Aber der Kern geht verloren: der Glaube, eine Übung *reinige* oder *befreie*. Die Kaffeegewohnheit stützt ein Selbstbild, sie verspricht keine Erlösung. Und Sittlichkeit kommt bei Schanilec nur als mögliches Haftungsobjekt vor.`,
`Partly. This is how Schanilec extends the fetter ([Simply The Seen, fetter 3](${STS}3rd-fetter.html)), and psychologically it captures something. But the core is lost: the belief that a practice *purifies* or *liberates*. The coffee habit props up a self-image; it promises no salvation. And in Schanilec virtue appears only as a possible object of attachment.`) },
      ],
    },

    'f3-sila': {
      fetter: 3, kind: 'question',
      title: L('Die Sittlichkeit des Stromeingetretenen', 'The virtue of the stream-enterer'),
      text: L(
`Nach SN 55.1 hat der Stromeingetretene eine Sittlichkeit, die den Edlen lieb ist: ungebrochen, unbefleckt, befreiend, von Verständigen gelobt, nicht ergriffen (*aparāmaṭṭha*) und der Sammlung förderlich.`,
`According to SN 55.1 the stream-enterer has a virtue dear to the noble ones: unbroken, unblemished, liberating, praised by the wise, not grasped (*aparāmaṭṭha*) and conducive to concentration.`),
      q: L('Was folgt daraus für die dritte Fessel?', 'What follows from this for the third fetter?'),
      variants: [
        { when: { visit: 2 },
          lead: L(`Noch einmal SN 55.1. Beim letzten Mal: „{last}“.`, `SN 55.1 once more. Last time: “{last}”.`) },
      ],
      exit: F3_EXIT,
      options: [
        { id: 'a', verdict: 'miss', tags: ['f3-regeln-spaeter'], next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, ...AFTER_MITTE],
          text: L('Die Regeln fallen erst später weg, beim Arahant.', 'The rules fall away only later, with the arahant.'),
          fb: L(
`Daneben. Auch der Arahant hält die Regeln, nur ohne Anstrengung und ohne daran zu haften. Die Vorstellung, Ethik sei eine Leiter, die man oben wegwirft, ist der Kern von Klasse C.`,
`Off the mark. The arahant keeps the rules too, only without effort and without clinging. The idea that ethics is a ladder to be thrown away at the top is the core of class C.`) },
        { id: 'b', verdict: 'right', tags: ['f3-aparamattha'], next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, ...AFTER_MITTE],
          text: L('Es kommt nicht auf die Regel an, sondern auf das Greifen. Dieselbe Sittlichkeit kann ergriffen oder nicht ergriffen sein.', 'It is not about the rule but about the grasping. The same virtue can be grasped or not grasped.'),
          fb: L(
`Genau, und das Wort zeigt es: *aparāmaṭṭha*, „nicht ergriffen“, ist dasselbe Wort wie in *sīlabbata-parāmāsa*, nur verneint. Mit der dritten Fessel fällt nicht die Sittlichkeit weg, sondern das Ergreifen der Sittlichkeit.`,
`Exactly, and the word shows it: *aparāmaṭṭha*, “not grasped”, is the same word as in *sīlabbata-parāmāsa*, only negated. With the third fetter it is not virtue that falls away but the grasping at virtue.`) },
        { id: 'c', verdict: 'miss', tags: ['f3-kanon-spaet'], next: 'f3-was',
          text: L('Das ist spätere Mönchsmoral, die nicht zum ursprünglichen Kern gehört.', 'That is later monastic morality that does not belong to the original core.'),
          fb: L(
`Daneben. Die vier Glieder des Stromeintritts kehren in der ganzen Sammlung zum Stromeintritt wieder (SN 55.1, SN 55.30), und Sittlichkeit ist im achtfachen Pfad verankert. Wer die Ethik als späteren Zusatz abtrennt, behält einen Buddhismus ohne *sīla*, Klasse G. Zurück zur Grundfrage.`,
`Off the mark. The four factors of stream-entry recur throughout the collection on stream-entry (SN 55.1, SN 55.30), and virtue is anchored in the eightfold path. Whoever splits ethics off as a later addition keeps a Buddhism without *sīla*, class G. Back to the basic question.`) },
      ],
    },

    'f3-mitte': {
      fetter: 3, kind: 'question',
      title: L('Nicht durch, nicht ohne', 'Not through, not without'),
      text: L(
`Im Sutta-Nipāta antwortet der Buddha dem Māgandiya: Reinheit gibt es nicht durch Ansicht, Lernen, Wissen, Sittlichkeit oder Gelübde. Aber auch nicht durch das Fehlen von Ansicht, Lernen, Wissen, Sittlichkeit oder Gelübde (Sn 4.9).`,
`In the Sutta-Nipāta the Buddha answers Māgandiya: purity does not come through view, learning, knowledge, virtue or vows. But neither does it come through the absence of view, learning, knowledge, virtue or vows (Sn 4.9).`),
      q: L('Wie verstehst du das?', 'How do you understand this?'),
      options: [
        { id: 'a', verdict: 'miss', tags: ['f3-gleichgueltig'], next: AFTER_MITTE,
          text: L('Ein Paradox. Dann ist es letztlich gleich, ob man übt.', 'A paradox. Then in the end it makes no difference whether one practises.'),
          fb: L(
`Daneben. Wer aus „nicht durch“ und „nicht ohne“ ein „egal“ macht, hat die zweite Hälfte gestrichen. Im Floßgleichnis braucht man das Floß, um überzusetzen; man trägt es danach nur nicht auf dem Kopf weiter (MN 22). Weder „egal“ noch „alles“.`,
`Off the mark. Whoever turns “not through” and “not without” into “doesn’t matter” has deleted the second half. In the raft simile one needs the raft to cross; one just does not carry it on one’s head afterwards (MN 22). Neither “doesn’t matter” nor “everything”.`) },
        { id: 'b', verdict: 'right', tags: ['f3-floss'], next: AFTER_MITTE,
          text: L('Übung ist ein Floß. Ohne Floß kommt man nicht hinüber, aber das Floß ist nicht das andere Ufer.', 'Practice is a raft. Without a raft one does not get across, but the raft is not the other shore.'),
          fb: L(
`Ja. Das Floßgleichnis (MN 22) und Sn 4.9 sagen dasselbe von zwei Seiten. Die Mitte zwischen „durch“ und „ohne“ ist kein Kompromiss, sondern eine andere Beziehung zur Übung: sie nutzen, ohne sie zu ergreifen. Das ist *aparāmaṭṭha*.`,
`Yes. The raft simile (MN 22) and Sn 4.9 say the same thing from two sides. The middle between “through” and “without” is not a compromise but a different relationship to practice: using it without grasping it. That is *aparāmaṭṭha*.`) },
        { id: 'c', verdict: 'miss', tags: ['f3-mehr-uebung'], next: AFTER_MITTE,
          text: L('Man muss die Übung so lange vertiefen, bis sie reinigt.', 'One must deepen the practice until it purifies.'),
          fb: L(
`Daneben. Das ist genau das Ergreifen, um das es geht: der Glaube, die Übung reinige aus sich selbst, wenn man nur genug davon tut. Auf der Karte ist das „Erleuchtung als Leistungssport“, unten bei „Übung ohne Lassen“. Der Buddha empfiehlt dem Soṇa die richtig gestimmte Saite, weder zu straff noch zu locker (AN 6.55).`,
`Off the mark. That is exactly the grasping in question: the belief that practice purifies by itself if only one does enough of it. On the map this is “Awakening as competitive sport”, at the bottom under “practice without letting go”. The Buddha recommends to Soṇa the well-tuned string, neither too tight nor too loose (AN 6.55).`) },
      ],
    },

    'f3-meditation': {
      fetter: 3, kind: 'question',
      title: L('Und die Meditation?', 'And meditation?'),
      text: L(
`Meditation ist die Übung, die viele heute für den Kern des Buddhismus halten.`,
`Meditation is the practice many today consider the core of Buddhism.`),
      q: L('Fällt Meditation unter die dritte Fessel?', 'Does meditation come under the third fetter?'),
      variants: [
        { when: { visit: 2, has: ['f3-nicht-ueben'] },
          lead: L(
`Du hattest Nicht-Üben für den Weg gehalten und dann MN 64 gesehen: kein Kernholz ohne Rinde und Splintholz. Wie beantwortest du die Frage jetzt?`,
`You took not practising to be the path and then saw MN 64: no heartwood without bark and sapwood. How do you answer the question now?`) },
        { when: { visit: 2 },
          lead: L(`Noch einmal die Frage nach der Meditation. Beim letzten Mal: „{last}“.`, `The question of meditation once more. Last time: “{last}”.`) },
      ],
      exit: 'f3-pruefstein',
      options: [
        { id: 'a', verdict: 'partial', tags: ['f3-meditation-weg'], next: 'f3-pruefstein',
          text: L('Nein. Meditation ist der Weg selbst.', 'No. Meditation is the path itself.'),
          fb: L(
`Halb. Sammlung gehört zum achtfachen Pfad, das stimmt. Aber jede Übung kann ergriffen werden, Meditation besonders leicht, weil sie angenehme Zustände erzeugt. Rechte Sammlung ist Sammlung im Zusammenhang der anderen Pfadglieder (MN 117), nicht Sammlung als Ziel.`,
`Half right. Concentration belongs to the eightfold path, that is true. But any practice can be grasped, meditation especially easily because it produces pleasant states. Right concentration is concentration in the context of the other path factors (MN 117), not concentration as a goal.`) },
        { id: 'b', verdict: 'right', tags: ['f3-pruefkriterium'], next: 'f3-pruefstein',
          text: L('Sie kann darunter fallen: wenn Zustände, Technik oder Stundenzahl als das gelten, was befreit. Prüfstein: Nimmt das Unheilsame ab und das Heilsame zu?', 'It can: when states, technique or hours count as what liberates. The touchstone: do unwholesome qualities decrease and wholesome ones increase?'),
          fb: L(
`Genau. Das Kriterium stammt von Ānanda und wird vom Buddha bestätigt (AN 3.78): Eine Übung ist fruchtbar, wenn beim Üben unheilsame Eigenschaften abnehmen und heilsame zunehmen. Ist es umgekehrt, ist sie fruchtlos, gleich wie ehrwürdig sie aussieht.`,
`Exactly. The criterion comes from Ānanda and is confirmed by the Buddha (AN 3.78): a practice is fruitful when, in practising it, unwholesome qualities decrease and wholesome ones increase. If it is the other way round, it is fruitless, however venerable it looks.`) },
        { id: 'c', verdict: 'miss', tags: ['f3-nicht-ueben'], next: 'f3-hongaku',
          text: L('Ja. Deshalb ist Nicht-Üben der eigentliche Weg.', 'Yes. That is why not practising is the real path.'),
          fb: L(
`Daneben. Wer aus „Übung kann ergriffen werden“ schließt „also nicht üben“, ergreift jetzt das Nicht-Üben. Das ist das Gegenextrem. Mehr dazu in der nächsten Frage.`,
`Off the mark. Whoever concludes from “practice can be grasped” that one should “therefore not practise” is now grasping at not practising. That is the opposite extreme. More on this in the next question.`) },
      ],
    },

    'f3-hongaku': {
      fetter: 3, kind: 'question',
      title: L('Schon erleuchtet?', 'Already awakened?'),
      text: L(
`Ein verbreiteter Satz lautet: „Du bist schon erleuchtet, also gibt es nichts zu üben.“`,
`A common saying runs: “You are already awakened, so there is nothing to practise.”`),
      q: L('Was verfehlt dieser Satz, gemessen am Kanon?', 'Measured against the canon, what does this sentence miss?'),
      variants: [
        { when: { visit: 2 },
          lead: L(`Ein zweites Mal vor dem Satz „schon erleuchtet“. Beim letzten Mal: „{last}“.`, `Facing “already awakened” a second time. Last time: “{last}”.`) },
      ],
      exit: 'f3-pruefstein',
      options: [
        { id: 'a', verdict: 'miss', tags: ['f3-hongaku'], next: 'f3-meditation',
          text: L('Nichts. Übung würde nur ein Ich bestärken, das etwas erreichen will.', 'Nothing. Practice would only strengthen a self that wants to achieve something.'),
          fb: L(
`Daneben. Die Sorge ist berechtigt, der Schluss nicht. Der Buddha sagt in MN 64: Die fünf niederen Fesseln aufzugeben, ohne dem Weg zu folgen, ist so unmöglich, wie an das Kernholz eines Baumes zu kommen, ohne Rinde und Splintholz zu durchschneiden. Zurück zur Frage nach der Meditation.`,
`Off the mark. The concern is justified, the conclusion is not. The Buddha says in MN 64: abandoning the five lower fetters without following the path is as impossible as reaching a tree’s heartwood without cutting through its bark and sapwood. Back to the question of meditation.`) },
        { id: 'b', verdict: 'right', tags: ['f3-weg'], next: 'f3-pruefstein',
          text: L('Er überspringt den Weg. Ohne Rinde und Splintholz kommt man nicht ans Kernholz (MN 64), und die Saite muss gestimmt werden, nicht abgenommen (AN 6.55).', 'It skips the path. Without bark and sapwood there is no getting to the heartwood (MN 64), and the string must be tuned, not removed (AN 6.55).'),
          fb: L(
`Ja. „Nichts muss hinzugefügt werden“ ist der nahe Feind, den die Karte beim Eintrag „Schon erleuchtet, also keine Übung“ nennt. Als Erinnerung kann der Satz befreien. Als Begründung, nicht zu üben, schneidet er den Weg ab.`,
`Yes. “Nothing needs to be added” is the near enemy the map names at the entry “Already enlightened, so no practice”. As a reminder the sentence can liberate. As a reason not to practise, it cuts off the path.`) },
        { id: 'c', verdict: 'partial', tags: ['f3-hongaku-elite'], next: 'f3-pruefstein',
          text: L('Er gilt nur für die, die es schon erkannt haben.', 'It applies only to those who have already realised it.'),
          fb: L(
`Halb. Damit wird der Satz auf eine Gruppe beschränkt, und wer zu ihr gehört, entscheidet die Gruppe selbst. Das ist Klasse E. Im Kanon üben auch die Erwachten weiter; der Buddha selbst verweilt in der Versenkung.`,
`Half right. This restricts the sentence to a group, and who belongs to it is decided by the group itself. That is class E. In the canon the awakened go on practising too; the Buddha himself dwells in absorption.`) },
      ],
    },

    'f3-pruefstein': {
      fetter: 3, kind: 'question',
      title: L('Woran hängst du?', 'What do you hold on to?'),
      text: L(`Eine Beobachtung, keine Prüfungsfrage.`, `An observation, not a test question.`),
      q: L('Welche Übung oder Regel hältst du so, dass ihr Wegfall dich verunsichern würde?', 'Which practice or rule do you hold in such a way that losing it would unsettle you?'),
      options: [
        { id: 'meditation', verdict: 'open', tags: ['f3-anker-meditation'], next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, { to: 'f3-schanilec' }],
          text: L('Meditation, die tägliche Sitzung.', 'Meditation, the daily sitting.'),
          fb: L(
`Prüfe mit AN 3.78: Wächst durch die Sitzung das Heilsame im Alltag, oder vor allem die Zufriedenheit mit der Sitzung? Eine Probe: Lass sie einen Tag bewusst ausfallen und beobachte, was in dir protestiert. Was da protestiert, ist der Ort des *parāmāsa*.`,
`Check with AN 3.78: does the sitting make the wholesome grow in daily life, or mainly satisfaction with the sitting? A test: deliberately skip it for one day and watch what protests in you. What protests there is the site of the *parāmāsa*.`) },
        { id: 'studium', verdict: 'open', tags: ['f3-anker-studium'], next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, { to: 'f3-schanilec' }],
          text: L('Das Studium der Texte.', 'Studying the texts.'),
          fb: L(
`Bei analytischen Menschen ein naheliegender Anker: Verstehen fühlt sich wie Fortschritt an. Sn 4.9 nennt Lernen und Wissen ausdrücklich unter dem, wodurch Reinheit nicht kommt, aber auch nicht ohne es. Frag dich, ob das Lesen zur Übung führt oder sie ersetzt.`,
`An obvious anchor for analytical people: understanding feels like progress. Sn 4.9 explicitly lists learning and knowledge among what purity does not come through, but not without either. Ask yourself whether the reading leads to practice or replaces it.`) },
        { id: 'ethik', verdict: 'open', tags: ['f3-anker-ethik'], next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, { to: 'f3-schanilec' }],
          text: L('Ethische Regeln, an die ich mich halte.', 'Ethical rules I keep.'),
          fb: L(
`Das ist kein Fehler; ungebrochene Sittlichkeit gehört zum Stromeintritt (SN 55.1). Es kommt auf das Wie an: Hältst du die Regeln, weil sie dich rein machen und von anderen abheben, oder weil sie Schaden vermeiden? Das Zweite ist *aparāmaṭṭha*.`,
`That is no mistake; unbroken virtue belongs to stream-entry (SN 55.1). What matters is how: do you keep the rules because they make you pure and set you apart from others, or because they avoid harm? The second is *aparāmaṭṭha*.`) },
        { id: 'ritual', verdict: 'open', tags: ['f3-anker-ritual'], next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, { to: 'f3-schanilec' }],
          text: L('Rituale wie Rezitation, Verbeugung oder Teezeremonie.', 'Rituals such as recitation, bowing or tea ceremony.'),
          fb: L(
`Rituale können Sammlung und Hingabe tragen. Zur Fessel werden sie, wenn ihr korrekter Vollzug als das gilt, was befreit, oder wenn sie die Zugehörigkeit zu einer Gruppe ausweisen. Beobachte, was in dir geschieht, wenn jemand das Ritual „falsch“ macht.`,
`Rituals can carry concentration and devotion. They become a fetter when performing them correctly counts as what liberates, or when they mark membership of a group. Watch what happens in you when someone does the ritual “wrong”.`) },
        { id: 'nichts', verdict: 'open', tags: ['f3-anker-nichts'], next: [{ when: { unvisited: ['f3-mitte'] }, to: 'f3-mitte' }, { to: 'f3-schanilec' }],
          text: L('An nichts. Ich hänge an keiner Übung.', 'Nothing. I am not attached to any practice.'),
          fb: L(
`Vielleicht. Aber Nicht-Üben kann genauso ergriffen werden wie Üben, und der Stolz darauf, an nichts zu hängen, ist Dünkel. Wenn du die Frage nach „schon erleuchtet“ gesehen hast, weißt du, worauf du achten musst.`,
`Perhaps. But not practising can be grasped just as much as practising, and pride in clinging to nothing is conceit. If you have seen the question about “already awakened”, you know what to watch for.`) },
      ],
    },

    'f3-schanilec': {
      fetter: 3, kind: 'question',
      title: L('Wo bleibt die Ethik?', 'Where is ethics?'),
      text: L(
`Schanilec liest die dritte Fessel als Bindung an Riten und Gewohnheiten, mit denen wir uns identifizieren, und sagt, sie falle mit der ersten. Über Sittlichkeit sagt er dabei kaum etwas; sie kommt nur als mögliches Haftungsobjekt vor ([Simply The Seen, Fessel 3](${STS}3rd-fetter.html)).`,
`Schanilec reads the third fetter as attachment to rites and habits we identify with, and says it falls with the first. He says hardly anything about virtue; it appears only as a possible object of attachment ([Simply The Seen, fetter 3](${STS}3rd-fetter.html)).`),
      q: L('Was fehlt, wenn man die dritte Fessel nur so liest?', 'What is missing if the third fetter is read only this way?'),
      options: [
        { id: 'a', verdict: 'miss', tags: ['f3-nur-identifikation'], next: 'f3-bilanz',
          text: L('Nichts. Es ist dieselbe Fessel, nur zeitgemäß formuliert.', 'Nothing. It is the same fetter, just put in contemporary terms.'),
          fb: L(
`Daneben. Die Identifikation ist ein Teil davon. Aber der Kanon stellt neben die dritte Fessel eine Sittlichkeit, die bleibt (SN 55.1). Wird Ethik nur als Haftungsobjekt behandelt, fehlt die andere Hälfte: der Schutz, den sie gibt, und ihre Rolle für die Sammlung.`,
`Off the mark. Identification is part of it. But beside the third fetter the canon places a virtue that remains (SN 55.1). If ethics is treated only as an object of attachment, the other half is missing: the protection it gives and its role for concentration.`) },
        { id: 'b', verdict: 'right', tags: ['f3-ethik-bleibt'], next: 'f3-bilanz',
          text: L('Das Gegenstück: eine Sittlichkeit, die nicht ergriffen wird und gerade dadurch trägt. Ohne sie wird aus dem Loslassen der Riten leicht ein Loslassen der Ethik.', 'The counterpart: a virtue that is not grasped and carries precisely because of that. Without it, letting go of rites easily becomes letting go of ethics.'),
          fb: L(
`Genau. Der Kanon beschreibt den Stromeintritt nicht nur über das, was fällt, sondern auch über das, was bleibt: Vertrauen und eine Sittlichkeit, die nicht ergriffen wird (SN 55.1). Eine Methode, die nur das Fallen beschreibt, lässt Raum für den Kurzschluss von Klasse C.`,
`Exactly. The canon describes stream-entry not only by what falls but also by what remains: confidence, and a virtue that is not grasped (SN 55.1). A method that only describes the falling leaves room for the short circuit of class C.`) },
        { id: 'c', verdict: 'miss', tags: ['f3-ethik-relativ'], next: 'f3-bilanz',
          text: L('Ethik gehört zur relativen Ebene. Mit der dritten Fessel hat sie nichts zu tun.', 'Ethics belongs to the relative level. It has nothing to do with the third fetter.'),
          fb: L(
`Daneben. Diese Trennung ist der Kern von Klasse C. Im Kanon steht die Ethik nicht neben der Befreiung, sondern in ihrer Beschreibung: Sie ist eines der vier Glieder des Stromeintritts (SN 55.1).`,
`Off the mark. This separation is the core of class C. In the canon ethics does not stand beside liberation but within its description: it is one of the four factors of stream-entry (SN 55.1).`) },
      ],
    },

    'f3-bilanz': {
      fetter: 3, kind: 'summary',
      title: L('Zwischenstand: dritte Fessel', 'Interim result: third fetter'),
      text: L(`Was sich beim Hängen an Regeln und Riten gezeigt hat.`, `What emerged regarding grasping at rules and rites.`),
      next: 'stufe-strom',
    },

    ...F45.nodes,
    ...F610.nodes,

    ende: {
      kind: 'end', summaryOf: null,
      title: L('Bilanz: alle zehn Fesseln', 'Result: all ten fetters'),
      text: L(
`Damit hast du alle zehn Fesseln durchlaufen: die drei, die nach MN 2 beim Stromeintritt fallen, die beiden affektiven, die der Nichtwiederkehrer aufgegeben hat, und die fünf höheren, die erst der Arahant ganz los ist (MN 22).

Unten steht die Zusammenfassung aller Abschnitte; die Seite „Stand“ zeigt den ganzen Verlauf mit allen Rückmeldungen. Wenn du den Dialog neu beginnst, triffst du auf neue Varianten, sobald du anders antwortest. Und denk an das Floß: Diese Karte ist für den Weg, nicht für das Ufer (MN 22).`,
`You have now gone through all ten fetters: the three that, according to MN 2, fall at stream-entry, the two affective ones that the non-returner has abandoned, and the five higher ones that only the arahant is fully free of (MN 22).

Below is the summary of all sections; the “Progress” page shows the whole course with all feedback. If you start the dialogue again, you will meet new variants as soon as you answer differently. And remember the raft: this map is for the path, not for the shore (MN 22).`),
    },
  },
};
