#!/usr/bin/env node
/**
 * Migration step: Figma variables (legacy/figma-variables.json) -> DTCG token files (tokens/).
 *
 * Traditional workflow: values live in Figma; engineers re-type them into code by hand.
 * Agent-layer workflow: this script is the one-way bridge. Tokens in tokens/ become the
 * source of truth, and every generated token keeps a pointer back to its Figma variable
 * ($extensions["com.figma"]) so nothing is lost in the move.
 *
 * Usage: node scripts/figma-to-dtcg.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const legacy = JSON.parse(readFileSync(join(ROOT, 'legacy/figma-variables.json'), 'utf8'));
const C = legacy.collections;

const slug = (s) => String(s).trim().toLowerCase().replace(/\s+/g, '-');
const path = (name) => name.split('/').map(slug);

// Where each Figma collection lands in the DTCG tree.
const PREFIX = {
  'Aderant/colors': ['color', 'aderant'],
  'encora/colors': ['color', 'legacy', 'encora'],
  'material/colors': ['color', 'legacy', 'material'],
  'Color Tokens': ['color'],
  palette: ['color', 'legacy', 'mui'],
  spacing: ['space'],
  shape: ['radius'],
  Elevation: ['elevation'],
  breakpoints: ['breakpoint'],
};

/** Figma variable -> DTCG path (array of keys). */
function dtcgPath(collection, name) {
  if (collection === 'Color Tokens' && name.startsWith('components/')) {
    return ['component', ...path(name.slice('components/'.length))];
  }
  if (collection === 'Typography') {
    const [group, key] = name.split('/');
    const g = { 'Font Family': 'family', 'Font Size': 'size', 'Line Height': 'line-height', 'Font Weight': 'weight', 'Letter Spacing': 'letter-spacing' }[group];
    return ['font', g, slug(key)];
  }
  return [...PREFIX[collection], ...path(name)];
}

function typeOf(collection, name) {
  if (collection === 'Typography') {
    if (name.startsWith('Font Family')) return 'fontFamily';
    if (name.startsWith('Font Weight')) return 'fontWeight';
    return 'dimension';
  }
  if (['spacing', 'shape', 'Elevation', 'breakpoints'].includes(collection)) return 'dimension';
  return 'color';
}

/** "{Aderant/colors:Grey/700}" -> "{color.aderant.grey.700}"; literals pass through. */
function convertValue(raw, type) {
  if (typeof raw === 'string' && raw.startsWith('{')) {
    const [collection, name] = raw.slice(1, -1).split(':');
    return `{${dtcgPath(collection, name).join('.')}}`;
  }
  if (type === 'dimension') return { value: raw, unit: 'px' };
  return raw;
}

function setDeep(obj, keys, leaf) {
  let o = obj;
  for (const k of keys.slice(0, -1)) o = o[k] ??= {};
  o[keys.at(-1)] = leaf;
}

const files = {}; // relative path -> token tree
const add = (file, keys, leaf) => setDeep((files[file] ??= {}), keys, leaf);

for (const [collection, def] of Object.entries(C)) {
  for (const [name, raw] of Object.entries(def.variables)) {
    const keys = dtcgPath(collection, name);
    const $type = typeOf(collection, name);
    const ext = { 'com.figma': { collection, variable: name } };
    if (def.foreign) ext['com.figma'].foreign = true;

    if (Array.isArray(raw)) {
      // Moded collection: one file per mode. Base/Light -> light, Dark -> dark.
      const isComponent = keys[0] === 'component';
      const dir = isComponent ? 'component' : 'semantic';
      const base = collection === 'palette' ? 'legacy-mui-palette' : 'color';
      ['light', 'dark'].forEach((mode, i) => {
        add(`${dir}/${base}.${mode}.tokens.json`, keys, { $type, $value: convertValue(raw[i], $type), $extensions: ext });
      });
    } else {
      const file = def.foreign ? 'primitive/legacy-color.tokens.json'
        : collection === 'Aderant/colors' ? 'primitive/color.tokens.json'
        : collection === 'Typography' ? 'primitive/typography.tokens.json'
        : 'primitive/scale.tokens.json';
      add(file, keys, { $type, $value: convertValue(raw, $type), $extensions: ext });
    }
  }
}

let count = 0;
for (const [rel, tree] of Object.entries(files)) {
  const out = join(ROOT, 'tokens', rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(tree, null, 2) + '\n');
  count++;
}
const total = Object.values(C).reduce((n, c) => n + Object.keys(c.variables).length, 0);
console.log(`Migrated ${total} Figma variables into ${count} DTCG files under tokens/.`);
