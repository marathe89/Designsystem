#!/usr/bin/env node
/**
 * Codemod: rename a token without breaking anyone.
 *
 *   node scripts/codemods/rename-token.mjs component.button.primary-disbale component.button.primary-disabled
 *
 * 1. Moves the token to its new path in every token file (all modes).
 * 2. Leaves a deprecated alias at the old path, so consumers outside this repo keep working.
 * 3. Rewrites aliases inside tokens/ to point at the new path.
 * 4. Rewrites var(--ds-old) to var(--ds-new) in src/.
 * Then the audit's `deprecated-in-use` rule and lint:usage's `deprecated-token` warning
 * track anything still on the old name until the alias is removed in a major version.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [from, to] = process.argv.slice(2);
if (!from || !to) { console.error('Usage: rename-token.mjs <old.token.path> <new.token.path>'); process.exit(1); }
const ROOT = new URL('../..', import.meta.url).pathname;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const cssVar = (p) => '--ds-' + p.replace(/\./g, '-');
const get = (o, keys) => keys.reduce((a, k) => a?.[k], o);
const set = (o, keys, v) => { let n = o; for (const k of keys.slice(0, -1)) n = n[k] ??= {}; n[keys.at(-1)] = v; };

const today = new Date().toISOString().slice(0, 10);
let moved = 0, aliases = 0, usages = 0;

for (const file of walk(join(ROOT, 'tokens')).filter((f) => f.endsWith('.tokens.json'))) {
  const json = JSON.parse(readFileSync(file, 'utf8'));
  let changed = false;
  const token = get(json, from.split('.'));
  if (token && '$value' in token) {
    set(json, to.split('.'), token);
    set(json, from.split('.'), {
      $type: token.$type,
      $value: `{${to}}`,
      $deprecated: `Renamed to ${to} on ${today}. Use ${cssVar(to)}. Removed in the next major version.`,
    });
    moved++; changed = true;
  }
  const text = JSON.stringify(json, null, 2).replaceAll(`"{${from}}"`, () => { aliases++; return `"{${to}}"`; });
  // keep the deprecated alias itself pointing at the new token (already does), undo nothing else
  if (changed || text !== JSON.stringify(json, null, 2)) writeFileSync(file, text + '\n');
}

for (const file of walk(join(ROOT, 'src')).filter((f) => /\.(css|tsx?)$/.test(f))) {
  const src = readFileSync(file, 'utf8');
  const out = src.replaceAll(`var(${cssVar(from)})`, () => { usages++; return `var(${cssVar(to)})`; });
  if (out !== src) writeFileSync(file, out);
}

// Known issues follow the token to its new name, so renaming never hides or invents debt.
const baselineFile = join(ROOT, 'tokens/audit-baseline.json');
const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'));
baseline.known = baseline.known.map((id) => id.startsWith("naming:") ? id : id.replace(`:${from}:`, `:${to}:`).replace(` on ${from}:`, ` on ${to}:`)).sort();
writeFileSync(baselineFile, JSON.stringify(baseline, null, 2) + '\n');

console.log(`Renamed ${from} -> ${to}: ${moved} token definitions moved (deprecated alias left behind), ${aliases} token aliases and ${usages} CSS usages updated.`);
console.log('Next: npm run check. If the audit lists fixed baseline issues, delete those lines from tokens/audit-baseline.json.');
