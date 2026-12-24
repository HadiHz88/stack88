import { describe, expect, it } from 'vitest';

import { MEMBERS } from './ui-examples.constants';
import {
  extractType,
  isLeadExample,
  listComponentFiles,
  pageExampleIds,
  queryMembers,
  uiPageHeadings,
} from './ui-examples.utils';

describe('uiPageHeadings', () => {
  it('lists a component page: its examples but the lead one, then its props and files', () => {
    const [lead, ...others] = pageExampleIds('ui/select-field');

    expect(lead && isLeadExample(lead)).toBe(true);
    expect(uiPageHeadings('ui/select-field', true).map(({ slug }) => slug)).toEqual([
      ...others,
      'props',
      'change-it',
    ]);
  });

  it('gives a page without examples none', () => {
    expect(uiPageHeadings('ui/theming', false)).toEqual([]);
  });
});

describe('listComponentFiles', () => {
  it('keeps one folder, the look before the parts', () => {
    const files = listComponentFiles(
      ['ui/menu/Menu.tsx', 'ui/menu/menu.styles.ts', 'ui/menu-bar/MenuBar.tsx'],
      'menu',
    );

    expect(files.map(({ name }) => name)).toEqual(['menu.styles.ts', 'Menu.tsx']);
    expect(files[0]?.url).toContain('/packages/ui/src/components/menu/menu.styles.ts');
  });
});

describe('extractType', () => {
  const source = [
    "import type { Ref } from 'react';",
    'export type Option<Value extends string = string> = {\n  value: Value;\n};',
    "export type OptionsProps = Pick<Option, 'value'> & {\n  onPick: (value: string) => void;\n};",
  ].join('\n\n');

  it('takes one whole declaration', () => {
    expect(extractType(source, 'Option')).toBe(
      'export type Option<Value extends string = string> = {\n  value: Value;\n};',
    );
    expect(extractType(source, 'OptionsProps')).toMatch(/^export type OptionsProps[\s\S]*\n\};$/);
  });

  it('finds nothing for a type the file does not export', () => {
    expect(extractType(source, 'Ref')).toBeUndefined();
  });
});

describe('queryMembers', () => {
  it('returns one page and the full count', () => {
    const { rows, total } = queryMembers({ pageSize: 10, page: 2 });

    expect(total).toBe(MEMBERS.length);
    expect(rows).toHaveLength(MEMBERS.length - 10);
  });

  it('sorts either way', () => {
    expect(queryMembers({}).rows[0]?.name).toBe('Ada Lovelace');
    expect(queryMembers({ sort: '-joined' }).rows[0]?.name).toBe('Radia Perlman');
  });

  it('filters by name, whatever the case', () => {
    expect(queryMembers({ q: 'HOPPER' }).rows.map((member) => member.name)).toEqual([
      'Grace Hopper',
    ]);
  });
});
