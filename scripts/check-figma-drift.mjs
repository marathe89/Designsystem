#!/usr/bin/env node
/**
 * Figma drift check: compares a component's Figma spec (spec/figma/<name>.json) with its code.
 * The token audit checks that the tokens are healthy. This checks that the component still matches the design.
 *
 *   missing-prop     a Figma property or boolean has no prop in the component's TypeScript props
 *   missing-value    a Figma variant value has no matching value in the prop's union type
 *   missing-token    a size or shape value from Figma has no component token
 *   value-mismatch   the component token exists but its value differs from Figma
 *   not-wired        the token exists but the component CSS never uses it
 *   decision         a known, recorded difference (accepted -> info, needs-designer -> warning)
 *
 * Usage: node scripts/check-figma-drift.mjs [button] [--report docs/drift/button.md]
 * Exit 1 when there is any error. Warnings and accepted decisions do not fail the build.
 */
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const reportIdx = args.indexOf('--report');
const reportPath = reportIdx >= 0 ? args[reportIdx + 1] : null;
const only = args.filter((a, i) => !a.startsWith('--') && (reportIdx < 0 || i !== reportIdx + 1));

const manifestFile = join(ROOT, 'build/tokens.manifest.json');
if (!existsSync(manifestFile)) { console.error('Run `npm run tokens` first.'); process.exit(1); }
const tokens = Object.fromEntries(JSON.parse(readFileSync(manifestFile, 'utf8')).tokens.map((t) => [t.token, t]));

// Props a native <button> already has. The component does not need to declare them.
const NATIVE = new Set(['disabled']);
const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const px = (n) => `${n}px`;

const specs = readdirSync(join(ROOT, 'spec/figma')).filter((f) => f.endsWith('.json'))
  .filter((f) => !only.length || only.includes(f.replace('.json', '')));

const md = [];
let totalErrors = 0;

for (const file of specs) {
  const spec = JSON.parse(readFileSync(join(ROOT, 'spec/figma', file), 'utf8'));
  const name = spec.component;
  const tsx = readFileSync(join(ROOT, `src/components/${name}/${name}.tsx`), 'utf8');
  const css = readFileSync(join(ROOT, `src/components/${name}/${name}.css`), 'utf8');
  const base = `component.${name.toLowerCase()}`;
  const findings = [];
  const add = (level, rule, msg) => findings.push({ level, rule, msg });

  const hasProp = (p) => NATIVE.has(p) || new RegExp(`^\\s*${p}\\??:`, 'm').test(tsx);
  const unionValues = (type) => {
    const m = tsx.match(new RegExp(`export type ${type}\\s*=([^;]+);`));
    return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : null;
  };

  // 1. Variant properties -> props and union values
  for (const [figmaProp, p] of Object.entries(spec.properties)) {
    if (p.codeProp && p.values) {
      if (!hasProp(p.codeProp)) { add('error', 'missing-prop', `Figma "${figmaProp}" has no \`${p.codeProp}\` prop.`); }
      else {
        const vals = unionValues(p.codeType) ?? [];
        for (const [fv, cv] of Object.entries(p.values)) {
          if (!vals.includes(cv)) add('error', 'missing-value', `Figma ${figmaProp}=${fv} has no \`${p.codeProp}="${cv}"\`.`);
        }
      }
    }
    for (const [fv, prop] of Object.entries(p.booleans ?? {})) {
      if (!hasProp(prop)) add('error', 'missing-prop', `Figma ${figmaProp}=${fv} has no \`${prop}\` prop.`);
    }
  }

  // 2. Sizes -> component tokens, values, CSS wiring
  const checkToken = (path, expected, label) => {
    const t = tokens[path];
    if (!t) { add('error', 'missing-token', `${label}: no token \`${path}\` (Figma: ${expected}).`); return; }
    if (String(t.value) !== String(expected)) add('error', 'value-mismatch', `${label}: \`${path}\` is ${t.value}, Figma is ${expected}.`);
    if (!css.includes(t.cssVar)) add('error', 'not-wired', `${label}: \`${t.cssVar}\` is never used in ${name}.css.`);
  };
  for (const [size, s] of Object.entries(spec.sizes ?? {})) {
    for (const field of ['height', 'paddingInline', 'fontSize', 'fontWeight', 'radius', 'iconSize', 'iconOnlySize']) {
      if (s[field] === undefined) continue;
      checkToken(`${base}.size.${size}.${kebab(field)}`, field === 'fontWeight' ? s[field] : px(s[field]), `Size ${size} ${field}`);
    }
    if (!css.includes(`[data-size="${size}"]`)) add('error', 'not-wired', `Size ${size}: no \`[data-size="${size}"]\` rule in ${name}.css.`);
  }
  for (const [shape, s] of Object.entries(spec.shapes ?? {})) {
    checkToken(`${base}.shape.${kebab(shape)}-radius`, px(s.radius), `Shape ${shape} radius`);
  }

  // 3. Recorded decisions
  for (const d of spec.decisions ?? []) {
    add(d.status === 'accepted' ? 'info' : 'warning', 'decision', `${d.id} (${d.status}${d.by ? `, ${d.by}` : ''}): ${d.code}`);
  }

  const errors = findings.filter((f) => f.level === 'error');
  totalErrors += errors.length;
  console.log(`\n${name}: Figma ${spec.source.componentSet} (${spec.source.variantCount} variants) vs src/components/${name}`);
  for (const f of findings) console.log(`  ${f.level.padEnd(7)} ${f.rule.padEnd(14)} ${f.msg}`);
  console.log(`  ${errors.length} errors, ${findings.filter((f) => f.level === 'warning').length} warnings`);

  md.push(`## ${name}`, '', `Figma: [${spec.source.componentSet}](${spec.source.file}?node-id=${spec.source.componentSet.replace(':', '-')}), ${spec.source.variantCount} variants, extracted ${spec.source.extractedAt}.`, '',
    errors.length ? `**${errors.length} drift errors.**` : '**In sync with Figma.**', '',
    '| Level | Rule | Finding |', '| --- | --- | --- |',
    ...findings.map((f) => `| ${f.level} | ${f.rule} | ${f.msg.replace(/\|/g, '\\|')} |`), '');
}

if (reportPath) {
  mkdirSync(dirname(join(ROOT, reportPath)), { recursive: true });
  writeFileSync(join(ROOT, reportPath), ['# Figma drift report', '', 'Generated by `npm run drift:report`. Do not edit.', '', ...md].join('\n'));
  console.log(`\nWrote ${reportPath}`);
}
process.exit(totalErrors ? 1 : 0);
