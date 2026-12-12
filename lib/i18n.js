// UI language (de/en) and interface strings. The dialogue content carries
// its own translations (data/dialog.js); this file only covers the chrome.
import { settings } from './settings.js';

export const LANGS = ['de', 'en'];

export function getLang() {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('lang') : null;
  if (LANGS.includes(q)) return q;
  const stored = settings.get('lang');
  if (LANGS.includes(stored)) return stored;
  // Outside the browser (Node tests) the default is German, like the content.
  if (typeof document === 'undefined') return 'de';
  const nav = (navigator.language || '').slice(0, 2);
  return nav === 'de' || !nav ? 'de' : 'en';
}

export function setLang(lang) {
  if (!LANGS.includes(lang)) return;
  settings.set('lang', lang);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

// 'immediate' = feedback after every answer; 'end' = collected at the end
// of each fetter section (summary nodes) and on the progress page.
export function getFeedbackMode() {
  return settings.get('feedback') === 'end' ? 'end' : 'immediate';
}
export function setFeedbackMode(mode) { settings.set('feedback', mode === 'end' ? 'end' : 'immediate'); }

const S = {
  de: {
    appName: 'Fessel-Dialog',
    prolog: 'Grundlagen',
    fetter: 'Fessel',
    follows: 'folgt',
    next: 'Weiter',
    begin: 'Beginnen',
    undo: '↶ Letzte Antwort zurücknehmen',
    restart: 'Neu beginnen',
    restartQ: 'Neue Sitzung beginnen?',
    restartBody: 'Die bisherige Sitzung bleibt gespeichert und ist auf der Seite „Stand“ weiter einsehbar.',
    toStand: '📊 Stand ansehen',
    verdict: { right: 'Trifft', partial: 'Teilweise', miss: 'Daneben', open: 'Beobachtung' },
    returnVisit: n => `Du bist zum ${n}. Mal hier.`,
    lastChoice: 'Damals gewählt',
    gainedSince: 'Seitdem erkannt',
    missedSince: 'Seitdem daneben',
    pathSince: 'Dazwischen',
    previous: 'zuletzt gewählt',
    loopLeft: 'Diese Frage hattest du schon dreimal. Es geht deshalb weiter.',
    noted: 'Notiert. Die Rückmeldung kommt am Ende des Abschnitts.',
    sumInsights: 'Einsichten',
    sumPartial: 'Teilweise getroffen',
    sumMisses: 'Knapp daneben',
    sumOpen: 'Beobachtungen',
    sumNone: 'Noch nichts.',
    sumClasses: 'Fallstrick-Klassen (Near Misses)',
    sumClassesHint: 'Wie oft Fehlsichten und Teiltreffer in jede Klasse fielen. Die Prüffrage hilft beim Wiedererkennen.',
    sumFeedback: 'Deine Antworten mit Rückmeldung',
    answered: n => `${n} Antwort${n === 1 ? '' : 'en'}`,
    tally: v => `${v.right} trifft · ${v.partial} teilweise · ${v.miss} daneben`,
    mapLink: 'Near Misses',
    classTitle: 'Klasse',
    loadError: 'Die Sitzung konnte nicht geladen werden.',
    yourAnswer: 'Deine Antwort',
    question: 'Frage',
    sessions: 'Sitzungen',
    current: 'aktuell',
    finished: 'abgeschlossen',
    open: 'offen',
    resume: 'Fortsetzen',
    del: 'Löschen',
    delQ: 'Sitzung löschen?',
    delBody: 'Die Sitzung wird auf diesem Gerät gelöscht. Ein Import kann sie von einem anderen Gerät zurückbringen.',
    newSession: '＋ Neue Sitzung',
    standTitle: 'Stand',
    standEmpty: 'Noch keine Antworten. Beginne den Dialog auf der Startseite.',
    overall: 'Gesamt',
    history: 'Verlauf',
    visit: n => (n > 1 ? ` · ${n}. Besuch` : ''),
    started: 'begonnen',
    steps: n => `${n} Schritte`,
    langToggle: 'EN',
    langToggleLabel: 'Switch to English',
    // menu
    mPages: 'Seiten', mData: 'Daten', mDanger: 'Gefahrenzone',
    mExportZip: '⬇️ Exportieren (ZIP)', mExportJson: '⬇️ Exportieren (JSON)', mImport: '⬆️ Importieren (ZIP/JSON) …',
    mReset: '🗑️ Alles zurücksetzen …', mUpdate: '🔄 Nach Update suchen', mUpdateReady: '⬆️ Update installieren (bereit)',
    mVersion: v => `Version ${v}`, mMenu: 'Menü',
  },
  en: {
    appName: 'Fetter Dialogue',
    prolog: 'Foundations',
    fetter: 'Fetter',
    follows: 'coming',
    next: 'Continue',
    begin: 'Begin',
    undo: '↶ Take back last answer',
    restart: 'Start again',
    restartQ: 'Start a new session?',
    restartBody: 'The current session stays saved and can still be viewed on the “Progress” page.',
    toStand: '📊 View progress',
    verdict: { right: 'Hits', partial: 'Partly', miss: 'Off the mark', open: 'Observation' },
    returnVisit: n => `This is your visit no. ${n} here.`,
    lastChoice: 'Chosen then',
    gainedSince: 'Recognised since',
    missedSince: 'Missed since',
    pathSince: 'In between',
    previous: 'chosen last time',
    loopLeft: 'You have had this question three times already, so the dialogue moves on.',
    noted: 'Noted. Feedback comes at the end of the section.',
    sumInsights: 'Insights',
    sumPartial: 'Partly right',
    sumMisses: 'Near misses',
    sumOpen: 'Observations',
    sumNone: 'Nothing yet.',
    sumClasses: 'Pitfall classes (Near Misses)',
    sumClassesHint: 'How often wrong views and partial hits fell into each class. The test question helps you recognise them.',
    sumFeedback: 'Your answers with feedback',
    answered: n => `${n} answer${n === 1 ? '' : 's'}`,
    tally: v => `${v.right} hit · ${v.partial} partly · ${v.miss} off`,
    mapLink: 'Near Misses',
    classTitle: 'Class',
    loadError: 'The session could not be loaded.',
    yourAnswer: 'Your answer',
    question: 'Question',
    sessions: 'Sessions',
    current: 'current',
    finished: 'finished',
    open: 'open',
    resume: 'Resume',
    del: 'Delete',
    delQ: 'Delete session?',
    delBody: 'The session is deleted on this device. An import can bring it back from another device.',
    newSession: '＋ New session',
    standTitle: 'Progress',
    standEmpty: 'No answers yet. Start the dialogue on the home page.',
    overall: 'Overall',
    history: 'Course',
    visit: n => (n > 1 ? ` · visit ${n}` : ''),
    started: 'started',
    steps: n => `${n} steps`,
    langToggle: 'DE',
    langToggleLabel: 'Auf Deutsch umschalten',
    mPages: 'Pages', mData: 'Data', mDanger: 'Danger zone',
    mExportZip: '⬇️ Export (ZIP)', mExportJson: '⬇️ Export (JSON)', mImport: '⬆️ Import (ZIP/JSON) …',
    mReset: '🗑️ Reset everything …', mUpdate: '🔄 Check for update', mUpdateReady: '⬆️ Install update (ready)',
    mVersion: v => `Version ${v}`, mMenu: 'Menu',
  },
};

// Inline pair for one-off strings in template modules: tr('Ja', 'Yes').
export function tr(de, en, lang = getLang()) {
  return lang === 'en' ? en : de;
}

// Resolves { de, en } objects (store titles, labels) or plain strings.
export function loc(value, lang = getLang()) {
  return value == null ? '' : typeof value === 'string' ? value : (value[lang] ?? value.de ?? '');
}

export function t(key, lang = getLang()) {
  return S[lang]?.[key] ?? S.de[key] ?? key;
}

export const strings = S;

// Fills elements marked data-i18n="key" (static page chrome).
export function applyStatic(root = document, lang = getLang()) {
  document.documentElement.lang = lang;
  for (const el of root.querySelectorAll('[data-i18n]')) {
    const v = t(el.dataset.i18n, lang);
    if (typeof v === 'string') el.textContent = v;
  }
  for (const el of root.querySelectorAll('[data-i18n-de]')) {
    el.textContent = lang === 'en' ? el.dataset.i18nEn : el.dataset.i18nDe;
  }
}
