import axe from 'axe-core';

/** Run axe on a rendered container and return violations (colour contrast is checked by the token audit instead; jsdom cannot compute styles). */
export async function axeViolations(container: Element) {
  const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  return result.violations.map((v) => `${v.id}: ${v.help}`);
}
