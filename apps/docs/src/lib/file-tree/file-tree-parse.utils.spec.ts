import { describe, expect, it } from 'vitest';

import { parseFileTree } from './file-tree-parse.utils';

const SOURCE = `apps/web/src/features/notes/
  api/
    notes.api.ts        one function per endpoint
  model/
    notes.constants.ts  query keys
infra/                  the Pulumi program
`;

describe('parseFileTree', () => {
  it('nests each line under the folder one level of indentation above it', () => {
    const [feature, infra] = parseFileTree(SOURCE);

    expect(feature?.children.map((folder) => folder.name)).toEqual(['api/', 'model/']);
    expect(feature?.children[0]?.children[0]).toMatchObject({
      name: 'notes.api.ts',
      note: 'one function per endpoint',
      folder: false,
    });
    expect(infra).toMatchObject({ name: 'infra/', note: 'the Pulumi program', children: [] });
  });

  it('reads a trailing slash, or entries below, as a folder', () => {
    const [empty, implied] = parseFileTree('dist/\nsrc\n  main.ts');

    expect(empty?.folder).toBe(true);
    expect(implied?.folder).toBe(true);
    expect(implied?.children[0]?.folder).toBe(false);
  });

  it('keeps a name with single spaces whole', () => {
    expect(parseFileTree('<timestamp> add notes/  generated')[0]).toMatchObject({
      name: '<timestamp> add notes/',
      note: 'generated',
    });
  });
});
