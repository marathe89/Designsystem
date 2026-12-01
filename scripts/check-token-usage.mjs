#!/usr/bin/env node
/**
 * Token usage check: every token a component uses must exist, be the right tier, and not be deprecated.
 * This is the check that catches an agent (or a person) inventing a token name or reaching for a raw palette colour.
 *
 *   unknown-token     var(--ds-*) that is not in build/tokens.manifest.json      -> error
 *   primitive-colour  component CSS uses a palette colour (color.aderant.*, color.legacy.*) directly -> error
 *   raw-colour-tsx    a hex colour literal in a .tsx file                         -> error
 *   deprecated-token  uses a token marked $deprecated                             -> warning (with replacement)
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const manifestFile = join(ROOT, 'build/tokens.manifest.json');
if (!existsSync(manifestFile)) { console.error('Run `npm run tokens` first.'); process.exit(1); }
const tokens = JSON.parse(readFileSync(manifestFile, 'utf8')).tokens;
const byVar = Object.fromEntries(tokens.map((t) => [t.cssVar, t]));

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = walk(join(ROOT, 'src'));
const errors = []; const warnings = [];

for (const file of files) {
  const rel = file.slice(ROOT.length);
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    const at = `${rel}:${i + 1}`;
    if (file.endsWith('.css')) {
      for (const [, name] of line.matchAll(/var\((--ds-[a-z0-9-]+)/g)) {
        const t = byVar[name];
        if (!t) {
          const words = name.replace('--ds-', '').split('-');
          const near = Object.keys(byVar)
            .map((v) => [v, words.filter((w) => v.replace('--ds-', '').split('-').includes(w)).length])
            .filter(([v, n]) => n >= 2 && byVar[v].tier !== 'primitive')
            .sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).slice(0, 3).map(([v]) => v);
          errors.push(`${at}  unknown-token     ${name} does not exist${near.length ? `. Similar: ${near.join(', ')}` : ''}`);
        } else if (t.type === 'color' && t.tier === 'primitive') {
          errors.push(`${at}  primitive-colour  ${name} is a palette colour. Use a semantic or component token that aliases it.`);
        } else if (t.deprecated) {
          warnings.push(`${at}  deprecated-token  ${name}: ${typeof t.deprecated === 'string' ? t.deprecated : 'deprecated'}`);
        }
      }
    }
    if (file.endsWith('.tsx') && !file.endsWith('.stories.tsx') && !line.trim().startsWith('//') && /['"`]#[0-9a-fA-F]{3,8}['"`]/.test(line)) {
      errors.push(`${at}  raw-colour-tsx    hex colour literal in a component. Use a --ds-* token in CSS.`);
    }
  });
}

warnings.forEach((w) => console.warn('warning  ' + w));
errors.forEach((e) => console.error('error    ' + e));
console.log(`Token usage: ${files.length} files checked, ${errors.length} errors, ${warnings.length} warnings.`);
process.exit(errors.length ? 1 : 0);
