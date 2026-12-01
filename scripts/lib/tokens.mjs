// Shared helpers: load DTCG token files for a mode, flatten, and resolve aliases.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = new URL('../..', import.meta.url).pathname;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.tokens.json') ? [join(dir, e.name)] : []);
}

export function filesForMode(mode) {
  return walk(join(ROOT, 'tokens')).filter((f) => {
    const rel = f.slice(ROOT.length);
    if (rel.includes('/density/')) return rel.endsWith('comfortable.tokens.json');
    if (rel.includes('.light.')) return mode === 'light';
    if (rel.includes('.dark.')) return mode === 'dark';
    return true;
  });
}

/** Flatten every file into { 'color.primary.main': { $type, $value, $extensions, $deprecated, file } }. */
export function load(mode) {
  const out = {};
  for (const file of filesForMode(mode)) {
    const rel = file.slice(ROOT.length);
    const rec = (node, path) => {
      if (node && typeof node === 'object' && '$value' in node) {
        out[path.join('.')] = { ...node, file: rel };
        return;
      }
      for (const [k, v] of Object.entries(node ?? {})) if (!k.startsWith('$')) rec(v, [...path, k]);
    };
    rec(JSON.parse(readFileSync(file, 'utf8')), []);
  }
  return out;
}

export const isAlias = (v) => typeof v === 'string' && /^\{[^}]+\}$/.test(v);

/** Resolve a token to its final literal value, following aliases. Returns { value, chain }. */
export function resolve(tokens, key, chain = []) {
  const t = tokens[key];
  if (!t) return { value: undefined, chain: [...chain, key], missing: true };
  if (isAlias(t.$value)) return resolve(tokens, t.$value.slice(1, -1), [...chain, key]);
  return { value: t.$value, chain: [...chain, key] };
}
