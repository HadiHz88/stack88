import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { hasProjectNode } from './node-version.utils.js';
import { PROJECT_NODE_MAJOR } from './project.constants.js';

describe('hasProjectNode', () => {
  it('asks for the version the template pins', async () => {
    const pinned = await readFile(resolve(import.meta.dirname, '../../../../.nvmrc'), 'utf8');

    expect(PROJECT_NODE_MAJOR).toBe(Number(pinned));
  });

  it.each([
    [`${PROJECT_NODE_MAJOR}.0.0`, true],
    ['24.14.1', false],
    [`${PROJECT_NODE_MAJOR + 1}.0.0`, false],
  ])('reads %s as %s', (version, expected) => {
    expect(hasProjectNode(version)).toBe(expected);
  });
});
