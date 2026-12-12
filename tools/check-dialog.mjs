#!/usr/bin/env node
// Validates data/dialog.js: targets, reachability, loops (exits and
// variants), tags, both languages, canon references, Near-Misses ids.
//   node tools/check-dialog.mjs     (also part of `npm run check`)
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateDialog } from '../lib/engine.js';

// Entry ids of map-buddha.html (Near-Misses, version 3, 2026-12-08).
export const NEAR_MISS_IDS = new Set(['glas', 'perennial', 'seele', 'selbst', 'manifest', 'jetzt', 'inflation', 'hongaku',
  'einverstanden', 'antinom', 'niemand', 'aal', 'bypass', 'mcmind', 'nihil', 'nihilismus', 'reduktiv', 'depers', 'bindung',
  'mitleid', 'zenwar', 'egotot', 'stufen', 'spirmat', 'jhana', 'zeuge']);

export async function checkDialog(root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')) {
  const { default: dialog } = await import(pathToFileURL(path.join(root, 'data/dialog.js')).href);
  const result = validateDialog(dialog);
  for (const [id, tag] of Object.entries(dialog.tags)) {
    for (const m of tag.map || []) if (!NEAR_MISS_IDS.has(m)) result.errors.push(`Tag ${id}: Near-Misses-Eintrag „${m}“ unbekannt`);
  }
  return { ...result, dialog };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, warnings, nodeCount, tagCount, cyclic } = await checkDialog();
  warnings.forEach(w => console.warn('⚠️ ', w));
  errors.forEach(e => console.error('✗ ', e));
  if (errors.length) { console.error(`\n${errors.length} Fehler im Dialog.`); process.exit(1); }
  console.log(`✓ Dialog: ${nodeCount} Knoten, ${tagCount} Befunde, ${cyclic.length} Knoten in Kreisen, alle mit Ausweg und Variante.`);
}
