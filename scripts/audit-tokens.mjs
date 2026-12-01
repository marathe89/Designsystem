#!/usr/bin/env node
/**
 * Token audit: the governance checks a human reviewer misses in a Figma variables panel.
 *
 * Rules
 *   broken-alias        an alias points at a token that does not exist
 *   dark-placeholder    a dark-mode value is a literal white placeholder where light mode is a real colour
 *   foreign-palette     a semantic/component token borrows a colour from another library (Encora, Material)
 *   duplicate-source    two collections define the same role with different values (two sources of truth)
 *   naming              a token name breaks the naming rules or uses an unknown state suffix
 *   contrast            a declared foreground/background pair fails WCAG 2.1 AA (4.5:1)
 *   deprecated-in-use   a component token aliases a deprecated token
 *
 * Known legacy issues imported from Figma are recorded in tokens/audit-baseline.json.
 * The audit fails (exit 1) only on NEW issues, so debt is visible but cannot grow.
 *
 * Usage: node scripts/audit-tokens.mjs [--report docs/audit-report.md] [--update-baseline]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, load, resolve, isAlias } from './lib/tokens.mjs';

const args = process.argv.slice(2);
const reportPath = args.includes('--report') ? args[args.indexOf('--report') + 1] : null;
const updateBaseline = args.includes('--update-baseline');

const modes = { light: load('light'), dark: load('dark') };
const issues = [];
const add = (rule, token, mode, message) => issues.push({ id: `${rule}:${token}:${mode}`, rule, token, mode, message });

// ---------- helpers ----------
function rgba(hex) {
  const h = String(hex).replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return { r: parseInt(n.slice(0, 2), 16), g: parseInt(n.slice(2, 4), 16), b: parseInt(n.slice(4, 6), 16), a: n.length === 8 ? parseInt(n.slice(6, 8), 16) / 255 : 1 };
}
const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
const lum = ({ r, g, b }) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (fgHex, bgHex, baseHex = '#FFFFFF') => {
  const bg = over(rgba(bgHex), rgba(baseHex));
  const fg = over(rgba(fgHex), bg);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};
const isWhite = (hex) => typeof hex === 'string' && /^#ffffff([0-9a-f]{2})?$/i.test(hex);
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

// ---------- rules ----------
const SEGMENT = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const STATE_SUFFIXES = ['hover-01', 'hover-02', 'disable', 'disabled', 'focus', 'selected'];
const ROLE_WORDS = ['primary', 'secondary', 'danger', 'info', 'positive', 'fill'];

for (const [mode, tokens] of Object.entries(modes)) {
  for (const [key, t] of Object.entries(tokens)) {
    const isPrimitive = key.startsWith('color.aderant') || key.startsWith('color.legacy') || /^(font|space|radius|elevation|breakpoint)\./.test(key);

    // broken-alias
    if (isAlias(t.$value) && resolve(tokens, key).missing) add('broken-alias', key, mode, `aliases ${t.$value}, which does not exist`);

    // foreign-palette (semantic/component only)
    if (!isPrimitive && !key.startsWith('color.legacy')) {
      const { chain } = resolve(tokens, key);
      const foreign = chain.find((k) => k.startsWith('color.legacy.'));
      if (foreign) add('foreign-palette', key, mode, `resolves to ${foreign}, a colour from another library`);
    }

    // deprecated-in-use
    if (isAlias(t.$value)) {
      const target = tokens[t.$value.slice(1, -1)];
      if (target?.$deprecated) add('deprecated-in-use', key, mode, `aliases deprecated token ${t.$value}`);
    }

    // naming (check once, in light)
    if (mode === 'light' && !t.$deprecated) {
      const segs = key.split('.');
      const bad = segs.find((s) => !SEGMENT.test(s));
      if (bad) add('naming', key, 'all', `segment "${bad}" is not lower-kebab-case`);
      if (key.startsWith('component.button.') || key.startsWith('component.iconbutton.')) {
        const leaf = segs.at(-1);
        const role = ROLE_WORDS.find((r) => leaf === r || leaf.startsWith(r + '-'));
        const suffix = role && leaf !== role ? leaf.slice(role.length + 1) : null;
        if (suffix && !STATE_SUFFIXES.includes(suffix)) {
          const guess = STATE_SUFFIXES.map((s) => [s, lev(s, suffix)]).sort((a, b) => a[1] - b[1])[0];
          add('naming', key, 'all', `unknown state suffix "${suffix}"${guess[1] <= 2 ? ` (did you mean "${guess[0]}"?)` : ''}`);
        }
      }
    }
  }
}

// dark-placeholder: dark literal white where light resolves to a non-white colour
for (const [key, t] of Object.entries(modes.dark)) {
  if (!t.file.includes('.dark.') || t.$type !== 'color' || isAlias(t.$value) || key.startsWith('color.legacy.')) continue;
  if (/(text|icon|contrast|on-color|white)/.test(key)) continue; // light-on-dark is expected for these roles
  const lightVal = resolve(modes.light, key).value;
  if (isWhite(t.$value) && lightVal && !isWhite(lightVal)) {
    add('dark-placeholder', key, 'dark', `dark value is ${t.$value} but light is ${lightVal}; looks like an unfinished placeholder`);
  }
}

// duplicate-source: the MUI palette and Color Tokens both define a role
for (const [key, t] of Object.entries(modes.light)) {
  if (!key.startsWith('color.legacy.mui.')) continue;
  const twin = key.replace('color.legacy.mui.', 'color.');
  if (modes.light[twin]) {
    const a = resolve(modes.light, key).value; const b = resolve(modes.light, twin).value;
    if (String(a).toLowerCase() !== String(b).toLowerCase()) add('duplicate-source', twin, 'light', `also defined by the MUI palette as ${key} (${a} vs ${b})`);
  }
}

// contrast pairs declared by the system
const PAIRS = [
  ['color.text.primary', 'color.layer.background'],
  ['color.text.secondary', 'color.layer.default'],
  ['color.text.on-color-primary', 'component.button.primary'],
  ['color.text.on-color-primary', 'component.button.primary-hover-01'],
  ['component.tabs.label', 'color.layer.default'],
  ['component.tabs.label-selected', 'color.layer.default'],
  ...['default', 'info', 'success', 'warning', 'error'].map((s) => [`component.badge.${s}.fg`, `component.badge.${s}.bg`]),
];
for (const [mode, tokens] of Object.entries(modes)) {
  const page = resolve(tokens, 'color.layer.default').value ?? '#FFFFFF';
  for (const [fg, bg] of PAIRS) {
    const f = resolve(tokens, fg).value; const b = resolve(tokens, bg).value;
    if (!f || !b) continue;
    const ratio = contrast(f, b, mode === 'dark' ? '#121212' : page);
    if (ratio < 4.5) add('contrast', `${fg} on ${bg}`, mode, `${ratio.toFixed(2)}:1 (${f} on ${b}); AA needs 4.5:1`);
  }
}

// ---------- baseline & output ----------
const baselineFile = join(ROOT, 'tokens/audit-baseline.json');
const baseline = existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')).known : [];
const known = new Set(baseline);
const fresh = issues.filter((i) => !known.has(i.id));
const fixed = baseline.filter((id) => !issues.some((i) => i.id === id));

if (updateBaseline) {
  writeFileSync(baselineFile, JSON.stringify({
    $description: 'Known token issues carried over from the Figma library. New issues fail CI; fixing one means deleting its line here.',
    known: issues.map((i) => i.id).sort(),
  }, null, 2) + '\n');
  console.log(`Baseline updated: ${issues.length} known issues.`);
}

const byRule = issues.reduce((m, i) => ((m[i.rule] ??= []).push(i), m), {});
console.log(`Token audit: ${issues.length} issues (${issues.length - fresh.length} known legacy, ${fresh.length} new)`);
for (const [rule, list] of Object.entries(byRule)) console.log(`  ${rule.padEnd(18)} ${list.length}`);
if (fixed.length) console.log(`\n${fixed.length} baseline issue(s) are fixed; remove them from tokens/audit-baseline.json:\n  ${fixed.join('\n  ')}`);

if (reportPath) {
  const lines = ['# Token audit report', '', 'Generated by `npm run audit:report` from the tokens migrated out of the Aderant Figma library.', '',
    `**${issues.length} issues** across ${Object.keys(byRule).length} rules. None of these were visible as errors in Figma.`, '',
    '| Rule | Count |', '| --- | --- |', ...Object.entries(byRule).map(([r, l]) => `| ${r} | ${l.length} |`), ''];
  for (const [rule, list] of Object.entries(byRule)) {
    lines.push(`## ${rule}`, '', '| Token | Mode | Finding |', '| --- | --- | --- |');
    for (const i of list) lines.push(`| \`${i.token}\` | ${i.mode} | ${i.message} |`);
    lines.push('');
  }
  writeFileSync(join(ROOT, reportPath), lines.join('\n'));
  console.log(`\nReport written to ${reportPath}`);
}

if (fresh.length && !updateBaseline) {
  console.error('\nNEW issues (not in baseline). Fix these before merging:');
  for (const i of fresh) console.error(`  [${i.rule}] ${i.token} (${i.mode}): ${i.message}`);
  process.exit(1);
}
