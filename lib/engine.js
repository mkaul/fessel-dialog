// Dialogue engine for the format `fessel-dialog/1` — pure logic, no DOM,
// testable in Node. The UI (app.js, stand.js) only renders what this
// module computes.
//
// State (stored per session in IndexedDB):
//   { current, visits: {nodeId: n}, tags: {tagId: n}, history: [step], finished }
//   step = { node, option, visit, verdict, tags, at }
//
// Loops: an option may lead back to a node already visited. The node is
// then shown again, but never identically: viewNode() adds a `mirror`
// (what was chosen last time here, what has been gained or missed since)
// and the first matching node variant (`variants[].lead`). After
// MAX_VISITS a node is skipped in favour of its `exit` node, so nobody
// circles forever.

export const FORMAT = 'fessel-dialog/1';

// Sections group nodes and findings (in the Fessel-Dialog: the ten fetters).
// A dialogue may call them `sections` or, as the Fessel-Dialog does,
// `fetters`; nodes and tags refer to them by `section` or `fetter`.
const sectionsOf = dialog => dialog.sections ?? dialog.fetters ?? {};
const sectionOf = obj => obj?.section ?? obj?.fetter ?? null;
export const MAX_VISITS = 3;
export const VERDICTS = ['right', 'partial', 'miss', 'open'];
// A dialogue can add its own verdicts, e.g. ['match', 'near', 'far'] for
// comparing one's own judgement with a reference instead of grading it.
const verdictsOf = dialog => [...VERDICTS, ...(dialog.verdicts || [])];
export const KINDS = ['info', 'question', 'summary', 'end'];

const pick = (l10n, lang) => (l10n == null ? '' : typeof l10n === 'string' ? l10n : (l10n[lang] ?? l10n.de ?? ''));

// ── State ────────────────────────────────────────────────────────────────────

export function newState(dialog) {
  return { current: dialog.start, visits: { [dialog.start]: 1 }, tags: {}, history: [], finished: false };
}

export function classCounts(dialog, state, kinds = ['miss', 'partial']) {
  const counts = Object.fromEntries(Object.keys(dialog.classes || {}).map(k => [k, 0]));
  for (const [tagId, n] of Object.entries(state.tags)) {
    const tag = dialog.tags[tagId];
    if (tag?.class && kinds.includes(tag.kind)) counts[tag.class] = (counts[tag.class] || 0) + n;
  }
  return counts;
}

// ── Conditions ───────────────────────────────────────────────────────────────
// All keys present must hold (AND):
//   has: [tag…]      every tag collected at least once
//   any: [tag…]      at least one of them
//   not: [tag…]      none of them
//   visit: n         the current node is visited for at least the n-th time
//   visited: [node…] every listed node has been visited
//   unvisited: [node…] none of the listed nodes has been visited
//   classMin: {A: 2} at least n miss/partial findings of that class

export function evalCond(cond, state, dialog, nodeId = state.current) {
  if (!cond) return true;
  const has = t => (state.tags[t] || 0) > 0;
  if (cond.has && !cond.has.every(has)) return false;
  if (cond.any && !cond.any.some(has)) return false;
  if (cond.not && cond.not.some(has)) return false;
  if (cond.visit && (state.visits[nodeId] || 0) < cond.visit) return false;
  if (cond.visited && !cond.visited.every(n => (state.visits[n] || 0) > 0)) return false;
  if (cond.unvisited && cond.unvisited.some(n => (state.visits[n] || 0) > 0)) return false;
  if (cond.classMin) {
    const counts = classCounts(dialog, state);
    if (!Object.entries(cond.classMin).every(([k, n]) => (counts[k] || 0) >= n)) return false;
  }
  return true;
}

// `next` is a node id or a list of { when?, to } — the first matching wins.
export function resolveNext(next, state, dialog, nodeId) {
  if (typeof next === 'string') return next;
  for (const branch of next || []) if (evalCond(branch.when, state, dialog, nodeId)) return branch.to;
  return null;
}

export function branchTargets(next) {
  if (!next) return [];
  return typeof next === 'string' ? [next] : next.map(b => b.to);
}

// ── View ────────────────────────────────────────────────────────────────────

export function tagView(dialog, tagId, lang) {
  const tag = dialog.tags[tagId];
  if (!tag) return { id: tagId, label: tagId };
  const section = sectionOf(tag);
  return { id: tagId, label: pick(tag.label, lang), kind: tag.kind, section, fetter: section, class: tag.class || null, map: tag.map || [] };
}

function mirrorFor(dialog, state, nodeId, lang) {
  const visit = state.visits[nodeId] || 0;
  if (visit < 2) return null;
  // Last time this node was answered.
  let lastIndex = -1;
  for (let i = state.history.length - 1; i >= 0; i--) if (state.history[i].node === nodeId) { lastIndex = i; break; }
  if (lastIndex < 0) return { visit, last: null, gained: [], missed: [], path: [] };
  const lastStep = state.history[lastIndex];
  const node = dialog.nodes[nodeId];
  const lastOption = node.options?.find(o => o.id === lastStep.option);
  const since = state.history.slice(lastIndex + 1);
  const seen = new Set();
  const gained = [];
  const missed = [];
  for (const step of [lastStep, ...since]) {
    for (const t of step.tags) {
      if (seen.has(t)) continue;
      seen.add(t);
      const tv = tagView(dialog, t, lang);
      if (tv.kind === 'insight') gained.push(tv);
      else if (tv.kind === 'miss' || tv.kind === 'partial') missed.push(tv);
    }
  }
  const path = since.map(s => pick(dialog.nodes[s.node]?.title, lang)).filter(Boolean);
  return { visit, last: lastOption ? { id: lastOption.id, text: pick(lastOption.text, lang), verdict: lastStep.verdict } : null, gained, missed, path };
}

function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
}

export function viewNode(dialog, state, lang = 'de', nodeId = state.current) {
  const node = dialog.nodes[nodeId];
  if (!node) throw new Error(`Unbekannter Knoten: ${nodeId}`);
  const mirror = mirrorFor(dialog, state, nodeId, lang);
  // Variants are checked on every visit; those meant for returns carry
  // `when: { visit: 2 }`. The generic mirror only appears on returns.
  const variant = (node.variants || []).find(v => evalCond(v.when, state, dialog, nodeId)) || null;
  const vars = { last: mirror?.last?.text ?? '', visit: mirror?.visit ?? 1 };
  const sectionId = sectionOf(node);
  const section = sectionId != null ? sectionsOf(dialog)[sectionId] : null;
  return {
    id: nodeId,
    kind: node.kind,
    section: sectionId,
    sectionName: section ? pick(section.name, lang) : '',
    // Fessel-Dialog names, kept for its pages.
    fetter: sectionId,
    fetterName: section ? pick(section.name, lang) : '',
    fetterPali: section?.pali ?? '',
    title: pick(node.title, lang),
    text: pick(variant?.text, lang) || pick(node.text, lang),
    question: pick(variant?.q, lang) || pick(node.q, lang),
    lead: variant?.lead ? fill(pick(variant.lead, lang), vars) : '',
    mirror,
    options: (node.options || []).map(o => ({
      id: o.id,
      text: pick(o.text, lang),
      previous: mirror?.last?.id === o.id,
    })),
    summaryOf: node.kind === 'summary' ? (node.summaryOf ?? sectionId) : null,
  };
}

// ── Transition ──────────────────────────────────────────────────────────────

function enter(state, dialog, target) {
  let to = target;
  const skipped = [];
  // Loop breaker: a node shown MAX_VISITS times hands over to its exit
  // (a node id or a list of { when?, to } like `next`).
  for (let guard = 0; guard < 10 && (state.visits[to] || 0) >= MAX_VISITS && dialog.nodes[to]?.exit; guard++) {
    const exit = resolveNext(dialog.nodes[to].exit, state, dialog, to);
    if (!exit || exit === to) break;
    skipped.push(to);
    to = exit;
  }
  state.visits[to] = (state.visits[to] || 0) + 1;
  state.current = to;
  if (dialog.nodes[to]?.kind === 'end') state.finished = true;
  return { to, skipped };
}

// Answer the current node. Info/summary nodes take optionId 'next'.
// Returns a NEW state plus the feedback to show.
export function choose(dialog, state, optionId, at = new Date().toISOString(), lang = 'de') {
  const s = structuredClone(state);
  const nodeId = s.current;
  const node = dialog.nodes[nodeId];
  if (!node) throw new Error(`Unbekannter Knoten: ${nodeId}`);
  if (node.kind === 'end') throw new Error('Der Dialog ist beendet.');

  let option = null;
  let next;
  if (node.kind === 'question') {
    option = node.options.find(o => o.id === optionId);
    if (!option) throw new Error(`Unbekannte Antwort ${optionId} in ${nodeId}`);
    next = option.next;
  } else {
    next = node.next;
  }

  const tags = option?.tags || [];
  for (const t of tags) s.tags[t] = (s.tags[t] || 0) + 1;
  const step = { node: nodeId, option: option ? option.id : 'next', visit: s.visits[nodeId] || 1, verdict: option?.verdict ?? null, tags, at };
  s.history.push(step);

  // Branch conditions see the tags of this very answer.
  const target = resolveNext(next, s, dialog, nodeId);
  if (!target) throw new Error(`Kein Sprungziel in ${nodeId}`);
  const { to, skipped } = enter(s, dialog, target);

  return {
    state: s,
    to,
    skipped,
    feedback: option ? {
      verdict: option.verdict,
      text: pick(option.fb, lang),
      tags: tags.map(t => tagView(dialog, t, lang)),
    } : null,
  };
}

// Rebuild a state from a list of answers (used for "undo").
export function replay(dialog, steps) {
  let s = newState(dialog);
  for (const step of steps) s = choose(dialog, s, step.option, step.at).state;
  return s;
}

export function undo(dialog, state) {
  if (!state.history.length) return state;
  return replay(dialog, state.history.slice(0, -1));
}

// ── Summaries ───────────────────────────────────────────────────────────────

export function feedbackFor(dialog, step, lang = 'de') {
  const node = dialog.nodes[step.node];
  const option = node?.options?.find(o => o.id === step.option);
  return {
    node: step.node,
    title: pick(node?.title, lang),
    question: pick(node?.q, lang),
    answer: option ? pick(option.text, lang) : '',
    verdict: step.verdict,
    text: option ? pick(option.fb, lang) : '',
    tags: step.tags.map(t => tagView(dialog, t, lang)),
    visit: step.visit,
    at: step.at,
  };
}

// section: a section id (a fetter number in the Fessel-Dialog), or null for all.
export function summarize(dialog, state, section = null, lang = 'de') {
  const inScope = f => section == null || f === section;
  const verdicts = Object.fromEntries(verdictsOf(dialog).map(v => [v, 0]));
  const out = { insights: [], misses: [], partial: [], open: [], verdicts, answered: 0, steps: [] };
  for (const [tagId, n] of Object.entries(state.tags)) {
    const tv = tagView(dialog, tagId, lang);
    if (!inScope(tv.section)) continue;
    const entry = { ...tv, count: n };
    if (tv.kind === 'insight') out.insights.push(entry);
    else if (tv.kind === 'miss') out.misses.push(entry);
    else if (tv.kind === 'partial') out.partial.push(entry);
    else out.open.push(entry);
  }
  for (const step of state.history) {
    const node = dialog.nodes[step.node];
    if (node?.kind !== 'question' || !inScope(sectionOf(node))) continue;
    out.answered++;
    if (step.verdict) out.verdicts[step.verdict]++;
    out.steps.push(feedbackFor(dialog, step, lang));
  }
  const counts = Object.fromEntries(Object.keys(dialog.classes || {}).map(k => [k, 0]));
  for (const t of [...out.misses, ...out.partial]) if (t.class) counts[t.class] += t.count;
  out.classes = counts;
  return out;
}

// ── Validation (used by tools/check-dialog.mjs and the tests) ────────────────

function texts(obj, where, errors, langs) {
  if (obj == null) return;
  if (typeof obj === 'string') { errors.push(`${where}: Text ohne Sprachangabe`); return; }
  for (const l of langs) if (!obj[l] || !String(obj[l]).trim()) errors.push(`${where}: Text „${l}“ fehlt`);
}

function condTags(cond) {
  if (!cond) return [];
  return [...(cond.has || []), ...(cond.any || []), ...(cond.not || [])];
}

// Tarjan's strongly connected components — nodes inside a cycle.
function cyclicNodes(nodes, edges) {
  let index = 0;
  const idx = new Map(), low = new Map(), onStack = new Set(), stack = [], cyclic = new Set();
  function strong(v) {
    idx.set(v, index); low.set(v, index); index++;
    stack.push(v); onStack.add(v);
    for (const w of edges.get(v) || []) {
      if (!idx.has(w)) { strong(w); low.set(v, Math.min(low.get(v), low.get(w))); }
      else if (onStack.has(w)) low.set(v, Math.min(low.get(v), idx.get(w)));
    }
    if (low.get(v) === idx.get(v)) {
      const comp = [];
      let w;
      do { w = stack.pop(); onStack.delete(w); comp.push(w); } while (w !== v);
      if (comp.length > 1 || (edges.get(v) || []).includes(v)) comp.forEach(c => cyclic.add(c));
    }
  }
  for (const v of nodes) if (!idx.has(v)) strong(v);
  return cyclic;
}

function backEdgeTargets(start, edges) {
  const state = new Map(); // 1 = on stack, 2 = done
  const targets = new Set();
  const walk = v => {
    state.set(v, 1);
    for (const w of edges.get(v) || []) {
      if (state.get(w) === 1) targets.add(w);
      else if (!state.has(w)) walk(w);
    }
    state.set(v, 2);
  };
  if (edges.has(start)) walk(start);
  return targets;
}

export function validateDialog(dialog) {
  const errors = [];
  const warnings = [];
  const langs = dialog.langs || ['de', 'en'];
  if (dialog.format !== FORMAT) errors.push(`format ist „${dialog.format}“, erwartet „${FORMAT}“`);
  const nodes = dialog.nodes || {};
  const ids = Object.keys(nodes);
  if (!nodes[dialog.start]) errors.push(`Startknoten „${dialog.start}“ fehlt`);

  for (const [id, tag] of Object.entries(dialog.tags || {})) {
    if (!['insight', 'miss', 'partial', 'open'].includes(tag.kind)) errors.push(`Tag ${id}: kind „${tag.kind}“ unbekannt`);
    if (tag.class && !dialog.classes?.[tag.class]) errors.push(`Tag ${id}: Klasse ${tag.class} unbekannt`);
    if (sectionOf(tag) != null && !sectionsOf(dialog)[sectionOf(tag)]) errors.push(`Tag ${id}: Abschnitt ${sectionOf(tag)} unbekannt`);
    texts(tag.label, `Tag ${id}`, errors, langs);
  }

  const edges = new Map();
  // Edges that can lead back to a visited node. A branch guarded by
  // `unvisited: [target]` can never cause a return, so it is left out here.
  const loopEdges = new Map();
  const returning = next => (typeof next === 'string' ? [next]
    : (next || []).filter(b => !(b.when?.unvisited || []).includes(b.to)).map(b => b.to));
  const usedTags = new Set();
  const checkTag = (t, where) => { usedTags.add(t); if (!dialog.tags?.[t]) errors.push(`${where}: Tag „${t}“ ist nicht definiert`); };

  for (const id of ids) {
    const n = nodes[id];
    const where = `Knoten ${id}`;
    const out = [];
    const back = [];
    if (!KINDS.includes(n.kind)) errors.push(`${where}: kind „${n.kind}“ unbekannt`);
    if (sectionOf(n) != null && !sectionsOf(dialog)[sectionOf(n)]) errors.push(`${where}: Abschnitt ${sectionOf(n)} unbekannt`);
    texts(n.title, `${where} title`, errors, langs);
    if (n.text) texts(n.text, `${where} text`, errors, langs);
    if (n.kind === 'question') {
      texts(n.q, `${where} q`, errors, langs);
      if (!Array.isArray(n.options) || n.options.length < 2) errors.push(`${where}: braucht mindestens zwei Antworten`);
      const optIds = new Set();
      for (const o of n.options || []) {
        const ow = `${where} Antwort ${o.id}`;
        if (optIds.has(o.id)) errors.push(`${ow}: doppelte id`);
        optIds.add(o.id);
        if (!verdictsOf(dialog).includes(o.verdict)) errors.push(`${ow}: verdict „${o.verdict}“ unbekannt`);
        texts(o.text, `${ow} text`, errors, langs);
        texts(o.fb, `${ow} fb`, errors, langs);
        (o.tags || []).forEach(t => checkTag(t, ow));
        if (!o.next) errors.push(`${ow}: next fehlt`);
        if (Array.isArray(o.next)) {
          o.next.forEach(b => condTags(b.when).forEach(t => checkTag(t, ow)));
          if (o.next.length && o.next[o.next.length - 1].when) warnings.push(`${ow}: letzte Verzweigung hat eine Bedingung – kein sicherer Standardweg`);
        }
        out.push(...branchTargets(o.next));
        back.push(...returning(o.next));
      }
    } else if (n.kind === 'info' || n.kind === 'summary') {
      if (!n.next) errors.push(`${where}: next fehlt`);
      out.push(...branchTargets(n.next));
      back.push(...returning(n.next));
    }
    for (const v of n.variants || []) {
      condTags(v.when).forEach(t => checkTag(t, `${where} Variante`));
      if (!v.lead && !v.q && !v.text) errors.push(`${where}: Variante ohne lead/q/text`);
      if (v.lead) texts(v.lead, `${where} Variante lead`, errors, langs);
      if (v.q) texts(v.q, `${where} Variante q`, errors, langs);
    }
    if (n.exit) {
      out.push(...branchTargets(n.exit));
      if (Array.isArray(n.exit)) n.exit.forEach(b => condTags(b.when).forEach(t => checkTag(t, `${where} exit`)));
    }
    for (const t of out) if (!nodes[t]) errors.push(`${where}: Sprungziel „${t}“ existiert nicht`);
    edges.set(id, out.filter(t => nodes[t]));
    loopEdges.set(id, back.filter(t => nodes[t]));
  }

  // Reachability from start, and every node must be able to reach an end.
  const reach = new Set();
  const queue = nodes[dialog.start] ? [dialog.start] : [];
  while (queue.length) { const v = queue.shift(); if (reach.has(v)) continue; reach.add(v); queue.push(...(edges.get(v) || [])); }
  for (const id of ids) if (!reach.has(id)) errors.push(`Knoten ${id} ist vom Start aus nicht erreichbar`);

  const ends = ids.filter(id => nodes[id].kind === 'end');
  if (!ends.length) errors.push('Kein Endknoten (kind: "end")');
  const reverse = new Map(ids.map(id => [id, []]));
  for (const [v, ws] of edges) for (const w of ws) reverse.get(w).push(v);
  const canEnd = new Set();
  const q2 = [...ends];
  while (q2.length) { const v = q2.shift(); if (canEnd.has(v)) continue; canEnd.add(v); q2.push(...reverse.get(v)); }
  for (const id of ids) if (!canEnd.has(id)) errors.push(`Knoten ${id} führt nie zu einem Ende`);

  // Loops: any cycle contains a back edge of a depth-first walk from the
  // start. Its target is where a return happens, so it needs an exit (loop
  // breaker) and should have a variant that changes how it reads.
  const loopTargets = backEdgeTargets(dialog.start, loopEdges);
  for (const id of ids) if (!loopEdges.has(id)) loopEdges.set(id, []);
  const cyclic = cyclicNodes(ids, loopEdges);
  // Every node inside a cycle (strongly connected component) needs an exit,
  // so a return can always be broken; and should have its own variant.
  for (const id of cyclic) {
    const n = nodes[id];
    if (!n.exit) errors.push(`Knoten ${id} liegt in einem Kreis, hat aber kein „exit“`);
    else if (branchTargets(n.exit).includes(id)) errors.push(`Knoten ${id}: exit zeigt auf sich selbst`);
    if (!(n.variants || []).length) warnings.push(`Knoten ${id} liegt in einem Kreis, hat aber keine eigene Variante (nur der allgemeine Spiegel)`);
  }

  for (const id of Object.keys(dialog.tags || {})) if (!usedTags.has(id)) warnings.push(`Tag ${id} wird nirgends vergeben`);

  return { errors, warnings, loopTargets: [...loopTargets], cyclic: [...cyclic], nodeCount: ids.length, tagCount: Object.keys(dialog.tags || {}).length };
}
