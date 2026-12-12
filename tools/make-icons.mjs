#!/usr/bin/env node
// Generates the default app icons (icons/icon-{32,180,192,512,1024}.png).
//   node tools/make-icons.mjs [--from #3b82f6] [--to #6366f1] [--out icons]
// For emoji/custom icons use tools/icon-generator.html in the browser.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { encodePng, drawDefaultIcon, ICON_SIZES } from './png.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function makeIcons({ from = '#3b82f6', to = '#6366f1', out = path.join(root, 'icons') } = {}) {
  await mkdir(out, { recursive: true });
  for (const size of ICON_SIZES) {
    const file = path.join(out, `icon-${size}.png`);
    await writeFile(file, await encodePng(size, size, drawDefaultIcon(size, from, to)));
  }
  return ICON_SIZES.map(s => path.join(out, `icon-${s}.png`));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { from: { type: 'string' }, to: { type: 'string' }, out: { type: 'string' } } });
  const files = await makeIcons({ ...values, out: values.out && path.resolve(values.out) });
  files.forEach(f => console.log('✓', path.relative(process.cwd(), f)));
}
