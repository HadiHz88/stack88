import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

import { resolveStartRoutes } from './start-routes-text.utils';

const page = await readFile(
  new URL('../../content/docs/getting-started.md', import.meta.url),
  'utf8',
);

describe('resolveStartRoutes', () => {
  it('leads with the GitHub template, under the notice, while npm has no package', () => {
    const text = resolveStartRoutes(page, false);

    expect(text).toMatch(
      /not available yet[\s\S]*\*\*GitHub template\.\*\*[\s\S]*--here[\s\S]*\*\*npm command\.\*\*[\s\S]*pnpm create @stack88/,
    );
    expect(text).not.toContain(':::');
  });

  it('leads with the npm command, without the notice, once npm has it', () => {
    const text = resolveStartRoutes(page, true);

    expect(text).toMatch(
      /\*\*npm command\.\*\*[\s\S]*pnpm create @stack88[\s\S]*\*\*GitHub template\.\*\*[\s\S]*--here/,
    );
    expect(text).not.toContain('not available yet');
    expect(text).not.toContain(':::');
  });

  it('fails on a directive it does not know', () => {
    expect(() => resolveStartRoutes(':::note\nText\n:::', false)).toThrow(
      'Unknown markdown directive',
    );
  });
});
