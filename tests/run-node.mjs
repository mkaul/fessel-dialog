#!/usr/bin/env node
// Runs every environment-independent test in Node (no browser needed).
//   npm test
import { runTests } from './suite.js';

const results = await runTests({
  env: 'any',
  onResult: r => console.log(r.ok ? '✓' : '✗', r.name, r.ok ? '' : `\n    → ${r.error}`),
});
const failed = results.filter(r => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} bestanden${failed ? ` – ${failed} fehlgeschlagen` : ''}.`);
console.log('Browser-spezifische Tests (IndexedDB, Service Worker): npm run test:browser oder /tests/ im Browser öffnen.');
process.exit(failed ? 1 : 0);
