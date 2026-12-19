/**
 * Keyboard focus indicator tests (Issue #241)
 *
 * Verifies that the global :focus-visible rule in globals.css draws a visible
 * outline for keyboard users, uses the focus-ring token, and that the token is
 * defined for both light and dark themes.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

const GLOBALS_CSS = readFileSync(
  path.resolve(__dirname, '../styles/globals.css'),
  'utf8',
);
const TOKENS_CSS = readFileSync(
  path.resolve(__dirname, '../styles/tokens.css'),
  'utf8',
);

/** Body of the first top-level `:focus-visible { ... }` rule (no nested braces). */
function getFocusVisibleRule(css: string): string {
  const match = css.match(/(?:^|\s):focus-visible\s*\{([^}]*)\}/m);
  if (!match) throw new Error(':focus-visible rule not found in globals.css');
  return match[1];
}

describe('global keyboard focus indicator (Issue #241)', () => {
  it('defines a :focus-visible outline rule in globals.css', () => {
    const rule = getFocusVisibleRule(GLOBALS_CSS);
    expect(rule).toMatch(/outline\s*:\s*2px\s+solid\s+var\(--color-focus-ring\)\s*!important/);
  });

  it('offsets the outline so it does not overlap the control edge', () => {
    const rule = getFocusVisibleRule(GLOBALS_CSS);
    expect(rule).toMatch(/outline-offset\s*:\s*2px/);
  });

  it('is declared inside the base layer so component styles can still override it', () => {
    const baseStart = GLOBALS_CSS.indexOf('@layer base');
    const componentsStart = GLOBALS_CSS.indexOf('@layer components');
    const ruleIndex = GLOBALS_CSS.indexOf(':focus-visible {');
    expect(baseStart).toBeGreaterThan(-1);
    expect(ruleIndex).toBeGreaterThan(baseStart);
    expect(ruleIndex).toBeLessThan(componentsStart);
  });

  it('defines --color-focus-ring in both light and dark themes', () => {
    expect(TOKENS_CSS).toMatch(/:root\s*\{[^}]*--color-focus-ring\s*:/);
    expect(TOKENS_CSS).toMatch(
      /\[data-theme=['"]dark['"]\]\s*\{[^}]*--color-focus-ring\s*:/,
    );
  });
});
