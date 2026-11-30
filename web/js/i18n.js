// Language options (paper, Future Work: Filipino and Cebuano).
//
// Interface text is written in English in the code and passed through t(): the English text is
// the key, so a missing translation simply shows English. Recommendation content in
// knowledge.js goes through localize(), which overlays the language pack on the English entries.
// Packs live in js/lang/<code>.js. tests/check_translations.mjs lists anything missing and writes
// translations/review.csv for native-speaker review.
//
// Changing the language reloads the page (instant from the offline cache), so every module
// builds its text once, in the chosen language.

import ceb from './lang/ceb.js';
import fil from './lang/fil.js';

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', locale: 'en-PH', pack: null },
  { code: 'fil', name: 'Filipino', native: 'Filipino (Tagalog)', locale: 'fil-PH', pack: fil },
  { code: 'ceb', name: 'Cebuano', native: 'Bisaya (Cebuano)', locale: 'ceb-PH', pack: ceb },
];

const stored = (() => {
  try { return typeof window === 'undefined' ? null : localStorage.getItem('lang'); } catch { return null; }
})();
export const LANG = LANGUAGES.find((l) => l.code === stored) || LANGUAGES[0];
const pack = LANG.pack;

/** True while the chosen language's translation has not been checked by a native speaker. */
export const DRAFT = !!pack && !pack.reviewed;

const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const UI = Object.fromEntries(Object.entries(pack?.ui || {}).map(([k, v]) => [norm(k), v]));

/** Interface text and knowledge fields with no translation in the chosen language (for tests). */
export const missing = new Set();

/** Translates interface text. `{name}` placeholders are filled from vars (values are not escaped). */
export function t(text, vars) {
  const key = norm(text);
  let out = UI[key];
  if (out === undefined) {
    if (pack) missing.add(key);
    out = key;
  }
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : out;
}

// Knowledge fields that are codes, not text.
const KEEP = new Set(['status', 'sources']);

/** English knowledge tables, kept for the translation review sheet. */
export const KNOWLEDGE_EN = {};

/**
 * Returns `base` (an English knowledge table from knowledge.js) with the chosen language's
 * translations laid over it. Lists are replaced whole; anything untranslated stays English.
 */
export function localize(name, base) {
  KNOWLEDGE_EN[name] = base;
  const over = pack?.knowledge?.[name];
  const walk = (b, o, path) => {
    if (typeof b === 'string') {
      if (typeof o === 'string') return o;
      if (pack) missing.add(path);
      return b;
    }
    if (Array.isArray(b)) {
      if (Array.isArray(o) && o.length) return o;
      if (pack && b.length) missing.add(path);
      return b;
    }
    if (b && typeof b === 'object') {
      return Object.fromEntries(Object.entries(b).map(([k, v]) => [k, KEEP.has(k) ? v : walk(v, o?.[k], `${path}.${k}`)]));
    }
    return b;
  };
  return walk(base, over, name);
}

/** Saves the choice and reloads so every screen is rebuilt in the new language. */
export function setLanguage(code) {
  if (!LANGUAGES.some((l) => l.code === code) || code === LANG.code) return;
  localStorage.setItem('lang', code);
  location.reload();
}

if (typeof window !== 'undefined') window.__i18n = { missing, LANG };
