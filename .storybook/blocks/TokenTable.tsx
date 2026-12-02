import manifest from '../../build/tokens.manifest.json';

type Token = (typeof manifest.tokens)[number] & { darkValue?: string; aliasOf?: string; figma?: { collection?: string; variable?: string } };
const byVar = new Map((manifest.tokens as Token[]).map((t) => [t.cssVar, t]));

const cell = { padding: 'var(--ds-space-s1) var(--ds-space-s2)', borderBottom: 'var(--ds-component-button-border-width) solid var(--ds-color-text-disabled)', textAlign: 'left', verticalAlign: 'top' } as const;
const code = { fontFamily: 'ui-monospace, monospace', fontSize: 'var(--ds-font-size-50)' } as const;

/**
 * Lists every token a component's CSS uses, read from the CSS source and the token manifest at build time.
 * Generated, so it cannot go stale: add a token to the CSS and it appears here.
 */
export function TokenTable({ css }: { css: string }) {
  const used = [...new Set([...css.matchAll(/var\((--ds-[a-z0-9-]+)/g)].map((m) => m[1]))];
  const rows = used.map((v) => byVar.get(v)).filter((t): t is Token => Boolean(t))
    .sort((a, b) => a.tier.localeCompare(b.tier) || a.token.localeCompare(b.token));
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead>
        <tr>{['Token', 'Tier', 'Light', 'Dark', 'Aliases', 'Figma variable'].map((h) => <th key={h} style={cell}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((t) => (
          <tr key={t.cssVar}>
            <td style={{ ...cell, ...code }}>{t.cssVar}</td>
            <td style={cell}>{t.tier}</td>
            <td style={{ ...cell, ...code }}>{String(t.value)}</td>
            <td style={{ ...cell, ...code }}>{t.darkValue ?? '='}</td>
            <td style={{ ...cell, ...code }}>{t.aliasOf ?? ''}</td>
            <td style={{ ...cell, ...code }}>{t.figma ? `${t.figma.collection} / ${t.figma.variable}` : ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type Decision = { id: string; figma: string; code: string; status: string; by: string | null };

/** Renders the recorded differences between Figma and code (spec/figma/<name>.json "decisions"). */
export function DecisionTable({ decisions }: { decisions: Decision[] }) {
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead>
        <tr>{['Decision', 'Figma', 'Code', 'Status'].map((h) => <th key={h} style={cell}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {decisions.map((d) => (
          <tr key={d.id}>
            <td style={{ ...cell, ...code }}>{d.id}</td>
            <td style={cell}>{d.figma}</td>
            <td style={cell}>{d.code}</td>
            <td style={cell}><strong>{d.status}</strong>{d.by ? ` (${d.by})` : ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
