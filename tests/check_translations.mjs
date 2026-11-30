// Checks the Filipino and Cebuano language packs against the English text in the app, and writes
// translations/review.csv (one row per text: English, Filipino, Cebuano) for native-speaker review.
//
//     node tests/check_translations.mjs
//
// Fails (exit code 1) when a pack is missing a text, has a {placeholder} or HTML tag that the
// English text does not (or the other way round), or a list with a different number of items.
// Packs: web/js/lang/<code>.js. Interface text is found from the t('...') calls in the code.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(ROOT, 'web');
const read = (f) => readFileSync(join(WEB, f), 'utf8');
const norm = (s) => s.replace(/\s+/g, ' ').trim();

// knowledge.js registers its English tables in KNOWLEDGE_EN as it loads (Node has no
// localStorage, so the app's language is English here).
const { KNOWLEDGE_EN, LANGUAGES } = await import('../web/js/i18n.js');
await import('../web/js/knowledge.js');

// ---- interface text used by the code
const keys = new Set(['Draft translation']); // read straight from each pack on the Language screen
const call = /\bt\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/g;
for (const f of ['js/app.js', 'js/ui.js']) {
  for (const m of read(f).matchAll(call)) keys.add(norm(m[2].replace(/\\(.)/g, '$1')));
}
const html = read('index.html');
for (const m of html.matchAll(/<[^>]*\bdata-i18n(?![-\w])[^>]*>([^<]+)</g)) keys.add(norm(m[1]));
for (const m of html.matchAll(/<[^>]*\baria-label="([^"]+)"[^>]*\bdata-i18n-label\b/g)) keys.add(norm(m[1]));
keys.add('Language'); // the header button's label, set in app.js

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const tags = (s) => [...s.matchAll(/<\/?(\w+)/g)].map((m) => m[0]).sort().join(',');

const packs = LANGUAGES.filter((l) => l.pack);
const problems = [];
const rows = [];

for (const key of [...keys].sort()) {
  const row = { area: 'interface', key: '', en: key };
  for (const l of packs) {
    const ui = Object.fromEntries(Object.entries(l.pack.ui).map(([k, v]) => [norm(k), v]));
    const v = ui[key];
    row[l.code] = v ?? '';
    if (v === undefined) problems.push(`${l.code}: missing interface text "${key}"`);
    else {
      if (placeholders(v) !== placeholders(key)) problems.push(`${l.code}: placeholders differ in "${key}"`);
      if (tags(v) !== tags(key)) problems.push(`${l.code}: HTML tags differ in "${key}"`);
    }
  }
  rows.push(row);
}
for (const l of packs) {
  for (const k of Object.keys(l.pack.ui)) if (!keys.has(norm(k))) problems.push(`${l.code}: unused interface text "${k}"`);
}

// ---- recommendation content (knowledge.js)
const KEEP = new Set(['status', 'sources']);
const get = (obj, path) => path.reduce((o, k) => o?.[k], obj);
function walk(value, path) {
  if (typeof value === 'string') {
    const row = { area: 'content', key: path.join('.'), en: value };
    for (const l of packs) {
      const v = get(l.pack.knowledge, path);
      row[l.code] = typeof v === 'string' ? v : '';
      if (typeof v !== 'string') problems.push(`${l.code}: missing content ${path.join('.')}`);
    }
    rows.push(row);
  } else if (Array.isArray(value)) {
    for (const l of packs) {
      const v = get(l.pack.knowledge, path);
      if (Array.isArray(v) && v.length !== value.length) {
        problems.push(`${l.code}: ${path.join('.')} has ${v.length} items, English has ${value.length}`);
      }
    }
    value.forEach((item, i) => walk(item, [...path, i]));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) if (!KEEP.has(k)) walk(v, [...path, k]);
  }
}
for (const [name, table] of Object.entries(KNOWLEDGE_EN)) walk(table, [name]);

// ---- review sheet
const cell = (s) => `"${String(s).replace(/"/g, '""')}"`;
const header = ['Area', 'Key', 'English', ...packs.map((l) => l.name), 'Reviewer notes'];
const csv = [header, ...rows.map((r) => [r.area, r.key, r.en, ...packs.map((l) => r[l.code]), ''])]
  .map((r) => r.map(cell).join(',')).join('\r\n');
mkdirSync(join(ROOT, 'translations'), { recursive: true });
writeFileSync(join(ROOT, 'translations', 'review.csv'), `﻿${csv}\r\n`, 'utf8'); // BOM: Excel opens it as UTF-8

console.log(`${rows.length} texts (${rows.filter((r) => r.area === 'interface').length} interface, ${rows.filter((r) => r.area === 'content').length} content); wrote translations/review.csv`);
for (const l of packs) console.log(`${l.name}: ${l.pack.reviewed ? 'reviewed' : 'draft, not yet reviewed by a native speaker'}`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
console.log('No missing or mismatched translations.');
