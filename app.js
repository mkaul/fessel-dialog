// Dialogue page: shows the current node of the active session, takes the
// answer, shows feedback (immediately or at the end of the section,
// see Settings) and moves on. All logic lives in lib/engine.js.
import dialog from './data/dialog.js';
import { db } from './lib/db.js';
import { h, toast, confirmDialog } from './lib/ui.js';
import { mountHeaderMenu } from './lib/header-menu.js';
import { registerServiceWorker } from './lib/update.js';
import { viewNode, choose, undo, summarize } from './lib/engine.js';
import { getLang, getFeedbackMode, t, applyStatic } from './lib/i18n.js';
import { rich, feedbackBlock, summaryBlock, tagList, pick } from './lib/render.js';
import { currentSession, createSession, saveSession } from './lib/session.js';

registerServiceWorker();

const $node = document.getElementById('node');
const $actions = document.getElementById('node-actions');
const $progress = document.getElementById('progress');

let lang = getLang();
let session = null;
let busy = false;

function menu() {
  mountHeaderMenu({
    current: 'start',
    onLang: l => { lang = l; applyStatic(document, lang); render(); },
    pageItems: [{ label: `↺ ${t('restart', lang)}`, onClick: restart }],
  });
}

// ── Progress strip: fetters 1–10 ─────────────────────────────────────────────

function renderProgress(view) {
  const s = session.state;
  const done = f => (s.visits[`f${f}-bilanz`] || 0) > 0;
  const chips = [
    h('span', { class: `fchip${view.fetter == null && view.kind !== 'end' ? ' is-current' : ''}`, title: t('prolog', lang) }, '○'),
    ...Object.entries(dialog.fetters).map(([n, f]) => {
      const num = Number(n);
      const cls = ['fchip', f.active ? '' : 'is-later', view.fetter === num ? 'is-current' : '', done(num) ? 'is-done' : ''].filter(Boolean).join(' ');
      return h('span', { class: cls, title: `${t('fetter', lang)} ${n}: ${pick(f.name, lang)} (${f.pali})${f.active ? '' : ` – ${t('follows', lang)}`}${done(num) ? ' ✓' : ''}` }, n);
    }),
  ];
  $progress.replaceChildren(h('div', { class: 'fchips' }, ...chips));
}

// ── Node ────────────────────────────────────────────────────────────────────

function mirrorBox(view) {
  const m = view.mirror;
  if (!m && !view.lead) return null;
  return h('aside', { class: `mirror${m ? '' : ' mirror-soft'}` },
    m && h('p', { class: 'mirror-visit' }, t('returnVisit', lang)(m.visit)),
    view.lead && h('div', { class: 'mirror-lead' }, rich(view.lead, lang)),
    m?.last && h('p', { class: 'small' }, h('span', { class: 'muted' }, `${t('lastChoice', lang)}: `), '„', rich(m.last.text, lang, { inlineOnly: true }), '“'),
    m?.gained.length ? h('div', { class: 'small' }, h('span', { class: 'muted' }, `${t('gainedSince', lang)}:`), tagList(dialog, m.gained, lang)) : null,
    m?.missed.length ? h('div', { class: 'small' }, h('span', { class: 'muted' }, `${t('missedSince', lang)}:`), tagList(dialog, m.missed, lang)) : null,
  );
}

function eyebrow(view) {
  if (view.kind === 'end') return t('appName', lang);
  if (view.fetter == null) return t('prolog', lang);
  return `${t('fetter', lang)} ${view.fetter} · ${view.fetterName} · `;
}

// feedback: { verdict, text, tags, optionId } of the answer just given;
// viewState: the state to display (before the answer while feedback shows).
function render(feedback = null, viewState = session.state) {
  const view = viewNode(dialog, viewState, lang);
  renderProgress(view);
  document.title = `${view.title} – ${t('appName', lang)}`;

  const head = h('header', { class: 'node-head' },
    h('p', { class: 'eyebrow' }, eyebrow(view), view.fetter != null && view.kind !== 'end' ? h('i', { class: 'pali' }, view.fetterPali) : null),
    h('h1', { class: 'node-title', tabindex: '-1' }, view.title));

  const body = [head, mirrorBox(view)];
  if (view.text) body.push(h('div', { class: 'node-text' }, rich(view.text, lang)));

  if (view.kind === 'question') {
    body.push(h('p', { class: 'node-q' }, rich(view.question, lang, { inlineOnly: true })));
    const answered = feedback?.optionId;
    body.push(h('div', { class: 'options', role: 'group', 'aria-label': view.question },
      ...view.options.map(o => h('button', {
        type: 'button',
        class: ['option', o.previous ? 'is-previous' : '', answered === o.id ? `is-chosen is-${feedback.verdict}` : ''].filter(Boolean).join(' '),
        disabled: Boolean(answered),
        onclick: () => answer(o.id),
      },
      h('span', { class: 'option-text' }, rich(o.text, lang, { inlineOnly: true })),
      o.previous && !answered ? h('span', { class: 'option-prev' }, t('previous', lang)) : null))));
    if (feedback) body.push(feedbackBlock(dialog, feedback, lang));
  }

  if (view.kind === 'summary' || view.kind === 'end') {
    const sum = summarize(dialog, session.state, view.kind === 'end' ? null : view.summaryOf, lang);
    body.push(summaryBlock(dialog, sum, lang, { withFeedback: getFeedbackMode() === 'end' || view.kind === 'end', openFeedback: getFeedbackMode() === 'end' && view.kind !== 'end' }));
  }

  $node.replaceChildren(...body.filter(Boolean));
  $node.dataset.node = view.id;

  // Actions below the card.
  const actions = [];
  if (view.kind === 'info' || view.kind === 'summary') {
    actions.push(h('button', { type: 'button', class: 'btn btn-primary', onclick: () => answer('next') }, view.id === dialog.start ? t('begin', lang) : t('next', lang)));
  }
  if (feedback) {
    actions.push(h('button', { type: 'button', class: 'btn btn-primary', id: 'btn-next', onclick: () => { render(); focusNode(); } }, t('next', lang)));
  }
  if (view.kind === 'end') {
    actions.push(h('a', { class: 'btn btn-primary', href: 'stand.html' }, t('toStand', lang)));
    actions.push(h('button', { type: 'button', class: 'btn', onclick: restart }, t('restart', lang)));
  }
  if (session.state.history.length && !feedback) {
    actions.push(h('button', { type: 'button', class: 'btn btn-quiet', onclick: takeBack }, t('undo', lang)));
  }
  $actions.replaceChildren(...actions);
}

function focusNode() {
  $node.querySelector('.node-title')?.focus?.({ preventScroll: true });
  $node.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Actions ─────────────────────────────────────────────────────────────────

async function answer(optionId) {
  if (busy) return;
  busy = true;
  try {
    const before = session.state;
    const result = choose(dialog, before, optionId, new Date().toISOString(), lang);
    session = await saveSession(session, result.state);
    if (result.skipped.length) toast(t('loopLeft', lang), { timeout: 5000 });
    if (result.feedback && getFeedbackMode() === 'immediate') {
      render({ ...result.feedback, optionId }, before);
      document.getElementById('btn-next')?.focus({ preventScroll: true });
      $node.querySelector('.feedback')?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    } else {
      render();
      focusNode();
    }
  } catch (err) {
    console.error(err);
    toast(err.message, { type: 'error', timeout: 8000 });
  } finally {
    busy = false;
  }
}

async function takeBack() {
  session = await saveSession(session, undo(dialog, session.state));
  render();
  focusNode();
}

async function restart() {
  const ok = await confirmDialog({ title: t('restartQ', lang), body: t('restartBody', lang), confirmLabel: t('restart', lang), cancelLabel: lang === 'en' ? 'Cancel' : 'Abbrechen' });
  if (!ok) return;
  session = await createSession(dialog);
  render();
  focusNode();
}

// ── Start ───────────────────────────────────────────────────────────────────

applyStatic(document, lang);
menu();
try {
  session = await currentSession(dialog);
  render();
} catch (err) {
  console.error(err);
  $node.replaceChildren(h('p', {}, `${t('loadError', lang)} ${err.message}`));
}

// Another tab or an import changed the sessions: reload the active one.
db.onChange(async e => {
  if (e?.store && e.store !== 'sessions') return;
  if (busy) return;
  const fresh = await db.get('sessions', session.id);
  if (fresh && fresh.updatedAt !== session.updatedAt) { session = fresh; render(); }
});
