// Progress page: summary of the active session per fetter, the pitfall
// classes, the full course with feedback, and the list of all sessions.
import dialog from './data/dialog.js';
import { db } from './lib/db.js';
import { h, confirmDialog, formatDateTime } from './lib/ui.js';
import { mountHeaderMenu } from './lib/header-menu.js';
import { registerServiceWorker } from './lib/update.js';
import { summarize } from './lib/engine.js';
import { getLang, t, applyStatic } from './lib/i18n.js';
import { summaryBlock, pick } from './lib/render.js';
import { listSessions, currentId, setCurrent, createSession, deleteSession } from './lib/session.js';

registerServiceWorker();

let lang = getLang();
const $current = document.getElementById('current');
const $sessions = document.getElementById('sessions');

function sessionTitle(s) {
  return `${t('started', lang)} ${new Date(s.createdAt).toLocaleString(lang === 'en' ? 'en-GB' : 'de-DE', { dateStyle: 'medium', timeStyle: 'short' })}`;
}

function renderCurrent(session) {
  if (!session || !session.state.history.length) {
    $current.replaceChildren(h('p', { class: 'muted' }, t('standEmpty', lang)), h('a', { class: 'btn btn-primary', href: 'index.html' }, t('begin', lang)));
    return;
  }
  const st = session.state;
  const parts = [
    h('div', { class: 'row' },
      h('h2', { class: 'grow', style: 'margin:0' }, sessionTitle(session)),
      h('span', { class: `badge ${st.finished ? 'badge-ok' : 'badge-warn'}` }, st.finished ? t('finished', lang) : t('open', lang)),
      !st.finished && h('a', { class: 'btn btn-small btn-primary', href: 'index.html' }, t('resume', lang))),
    h('details', { class: 'stand-section', open: true },
      h('summary', {}, h('strong', {}, t('overall', lang))),
      summaryBlock(dialog, summarize(dialog, st, null, lang), lang)),
  ];
  for (const [n, f] of Object.entries(dialog.fetters)) {
    if (!f.active) continue;
    const sum = summarize(dialog, st, Number(n), lang);
    if (!sum.answered) continue;
    parts.push(h('details', { class: 'stand-section' },
      h('summary', {}, h('strong', {}, `${t('fetter', lang)} ${n} · ${pick(f.name, lang)} `), h('i', { class: 'pali' }, f.pali),
        h('span', { class: 'muted small' }, ` · ${t('tally', lang)(sum.verdicts)}`)),
      summaryBlock(dialog, sum, lang, { withFeedback: true })));
  }
  $current.replaceChildren(...parts);
}

function renderSessions(sessions, activeId) {
  $sessions.replaceChildren(...sessions.map(s => {
    const isActive = s.id === activeId;
    return h('li', { class: `session${isActive ? ' is-active' : ''}` },
      h('div', { class: 'grow' },
        h('div', {}, sessionTitle(s), isActive ? h('span', { class: 'muted small' }, ` · ${t('current', lang)}`) : null),
        h('div', { class: 'muted small' }, `${t('steps', lang)(s.state.history.length)} · ${s.state.finished ? t('finished', lang) : t('open', lang)} · ${formatDateTime(s.updatedAt)}`)),
      !isActive && h('button', { type: 'button', class: 'btn btn-small', onclick: () => { setCurrent(s.id); load(); } }, t('resume', lang)),
      h('button', { type: 'button', class: 'btn btn-small btn-quiet', onclick: () => remove(s) }, t('del', lang)));
  }));
}

async function remove(s) {
  const ok = await confirmDialog({ title: t('delQ', lang), body: t('delBody', lang), confirmLabel: t('del', lang), cancelLabel: lang === 'en' ? 'Cancel' : 'Abbrechen', danger: true });
  if (!ok) return;
  await deleteSession(s.id);
}

async function load() {
  const sessions = await listSessions();
  let activeId = currentId();
  if (!sessions.some(s => s.id === activeId)) activeId = sessions[0]?.id;
  renderCurrent(sessions.find(s => s.id === activeId));
  renderSessions(sessions, activeId);
}

document.getElementById('btn-new').addEventListener('click', async () => {
  await createSession(dialog);
  location.href = 'index.html';
});

applyStatic(document, lang);
mountHeaderMenu({ current: 'stand', onLang: l => { lang = l; applyStatic(document, lang); load(); } });
db.onChange(load);
load();
