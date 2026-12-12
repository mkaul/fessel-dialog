import { runTests } from './suite.js';
import { h } from '../lib/ui.js';

const list = document.getElementById('results');
const summary = document.getElementById('summary');

const results = await runTests({
  env: 'browser',
  onResult: r => list.append(h('div', { class: 'result' },
    h('span', {}, r.ok ? '✅' : '❌'),
    h('span', {}, r.name, r.error && h('span', { class: 'error' }, r.error)),
    h('time', {}, `${Math.round(r.ms)} ms`))),
});

const failed = results.filter(r => !r.ok).length;
summary.textContent = failed
  ? `${failed} von ${results.length} Tests fehlgeschlagen.`
  : `Alle ${results.length} Tests bestanden.`;
// Read by tools/test-browser.mjs (headless Chrome).
summary.dataset.status = failed ? 'fail' : 'pass';
document.title = `${failed ? '✗' : '✓'} Selbsttest`;
