// DOM rendering shared by the dialogue and the progress page.
import { h } from './ui.js';
import { parseRich, nearMissURL } from './richtext.js';
import { t } from './i18n.js';

const pick = (l10n, lang) => (l10n == null ? '' : typeof l10n === 'string' ? l10n : (l10n[lang] ?? l10n.de ?? ''));

function inline(tokens) {
  return tokens.map(tok => {
    switch (tok.type) {
      case 'link': return tok.alt
        ? h('a', { href: tok.href, target: '_blank', rel: 'noopener', class: 'canon-alt', title: tok.title, 'aria-label': tok.title }, tok.text)
        : h('a', { href: tok.href, target: '_blank', rel: 'noopener', class: tok.canon ? 'canon' : null, title: tok.canon && tok.href.includes('palikanon.com') && /_idx|sn_00/.test(tok.href) ? 'Index auf palikanon.com' : null }, tok.text);
      case 'em': return h('i', { class: 'pali' }, tok.text);
      case 'strong': return h('strong', {}, tok.text);
      default: return tok.text;
    }
  });
}

// Paragraphs as <p> elements (or inline content for a single short line).
export function rich(text, lang, { inlineOnly = false } = {}) {
  const paras = parseRich(text, lang);
  if (inlineOnly) return h('span', {}, ...paras.flatMap((p, i) => (i ? [' ', ...inline(p)] : inline(p))));
  const frag = document.createDocumentFragment();
  for (const p of paras) frag.append(h('p', {}, ...inline(p)));
  return frag;
}

export function verdictBadge(verdict, lang) {
  if (!verdict) return null;
  return h('span', { class: `verdict verdict-${verdict}` }, t('verdict', lang)[verdict]);
}

export function classBadge(dialog, cls, lang) {
  if (!cls) return null;
  const c = dialog.classes[cls];
  return h('span', { class: `cls cls-${cls}`, title: `${t('classTitle', lang)} ${cls}: ${pick(c.name, lang)} — ${pick(c.q, lang)}` }, cls);
}

// One finding (tag) with its class and links into the Near-Misses map.
export function tagChip(dialog, tv, lang, { count = 0 } = {}) {
  return h('li', { class: `tag tag-${tv.kind}` },
    classBadge(dialog, tv.class, lang),
    h('span', { class: 'tag-label' }, rich(tv.label, lang, { inlineOnly: true })),
    count > 1 && h('span', { class: 'tag-count', title: '×' }, `×${count}`),
    ...(tv.map || []).map(id => h('a', {
      class: 'tag-map', href: nearMissURL(id, lang), target: '_blank', rel: 'noopener',
      title: `${t('mapLink', lang)}: ${pick(dialog.nearMisses?.[id], lang) || id}`,
    }, `↗ ${pick(dialog.nearMisses?.[id], lang) || id}`)),
  );
}

export function tagList(dialog, tags, lang) {
  return h('ul', { class: 'tags' }, ...tags.map(tv => tagChip(dialog, tv, lang, { count: tv.count })));
}

// The badge already says "Daneben"/"Teilweise"; drop the same word when a
// feedback text opens with it as a sentence of its own ("Daneben. …").
export function withoutVerdictWord(text, verdict, lang) {
  const word = t('verdict', lang)?.[verdict];
  if (!word || !text) return text;
  const prefix = `${word}. `;
  return text.startsWith(prefix) ? text.slice(prefix.length) : text;
}

export function feedbackBlock(dialog, fb, lang) {
  return h('div', { class: `feedback feedback-${fb.verdict}`, role: 'status' },
    h('div', { class: 'feedback-head' }, verdictBadge(fb.verdict, lang)),
    h('div', { class: 'feedback-text' }, rich(withoutVerdictWord(fb.text, fb.verdict, lang), lang)),
    fb.tags?.length ? tagList(dialog, fb.tags, lang) : null,
  );
}

// Class overview A–G as small bars.
export function classBars(dialog, counts, lang) {
  const max = Math.max(1, ...Object.values(counts));
  return h('ul', { class: 'class-bars' }, ...Object.entries(dialog.classes).map(([k, c]) =>
    h('li', { class: counts[k] ? '' : 'is-zero' },
      h('span', { class: `cls cls-${k}` }, k),
      h('span', { class: 'class-name' }, pick(c.name, lang)),
      h('span', { class: 'class-bar', style: `--w:${(counts[k] / max) * 100}%`, 'aria-hidden': 'true' }),
      h('span', { class: 'class-count' }, String(counts[k] || 0)),
      h('span', { class: 'class-q muted small' }, pick(c.q, lang)),
    )));
}

// Summary of a fetter (or of everything) — used by summary/end nodes and
// the progress page. withFeedback: list every answer with its feedback.
export function summaryBlock(dialog, sum, lang, { withFeedback = false, openFeedback = false } = {}) {
  const group = (title, items, cls) => h('section', { class: `sum-group ${cls}` },
    h('h3', {}, title, ' ', h('span', { class: 'muted' }, `(${items.length})`)),
    items.length ? tagList(dialog, items, lang) : h('p', { class: 'muted small' }, t('sumNone', lang)));
  const anyClass = Object.values(sum.classes).some(n => n > 0);
  return h('div', { class: 'summary stack' },
    h('p', { class: 'muted small' }, `${t('answered', lang)(sum.answered)} · ${t('tally', lang)(sum.verdicts)}`),
    group(t('sumInsights', lang), sum.insights, 'is-insight'),
    group(t('sumPartial', lang), sum.partial, 'is-partial'),
    group(t('sumMisses', lang), sum.misses, 'is-miss'),
    sum.open.length ? group(t('sumOpen', lang), sum.open, 'is-open') : null,
    anyClass && h('section', { class: 'sum-group' },
      h('h3', {}, t('sumClasses', lang)),
      h('p', { class: 'muted small' }, t('sumClassesHint', lang)),
      classBars(dialog, sum.classes, lang)),
    withFeedback && sum.steps.length ? h('section', { class: 'sum-group' },
      h('h3', {}, t('sumFeedback', lang)),
      h('ol', { class: 'steps' }, ...sum.steps.map(st => h('li', {},
        h('details', { open: openFeedback },
          h('summary', {}, verdictBadge(st.verdict, lang), ' ', h('strong', {}, st.title), h('span', { class: 'muted small' }, t('visit', lang)(st.visit))),
          h('p', { class: 'small muted' }, rich(st.question, lang, { inlineOnly: true })),
          h('p', { class: 'answer' }, h('span', { class: 'muted small' }, `${t('yourAnswer', lang)}: `), rich(st.answer, lang, { inlineOnly: true })),
          feedbackBlock(dialog, st, lang)))))) : null,
  );
}

export { pick };
