import { describe, expect, it } from 'vitest';

import type { DocsTextPage } from './docs-text.types';
import { renderLlmsFull, renderLlmsIndex } from './docs-text.utils';
import { lessonSchema } from './lesson.schema';

const site = { name: 'stack88', summary: 'A template.' };

const lesson = lessonSchema.parse({
  title: 'One gate',
  caption: 'A conveyor.',
  entities: [{ id: 'api', shape: 'box', at: [0, 0], size: [1, 1, 1], kind: 'sky' }],
  steps: [
    {
      short: 'Pass',
      title: 'A change passes',
      body: ['It runs `pnpm check`.'],
      callout: { kind: 'warn', text: 'Mind the gap.' },
      changes: [['-', 'dead code']],
      show: ['api'],
    },
  ],
});

const pages: DocsTextPage[] = [
  {
    id: 'gate',
    title: 'The gate',
    description: 'Seven steps.',
    section: 'Fundamentals',
    order: 1,
    body: 'See [Introduction](/docs/).',
    lesson,
    extra: '## Buttons',
  },
  {
    id: 'index',
    title: 'Introduction',
    description: 'What it is.',
    section: 'Start here',
    order: 1,
    body: ':::npm-notice\nNot on npm yet.\n:::\n\nWelcome.',
  },
];

describe('renderLlmsIndex', () => {
  it('follows the llms.txt format: title, summary, then links by section', () => {
    const text = renderLlmsIndex(site, pages);

    expect(text).toMatch(/^# stack88\n\n> A template\.\n\n/);
    expect(text).toContain(
      '## Start here\n\n- [Introduction](https://stack88.hadihz.me/docs/): What it is.\n\n## Fundamentals\n\n- [The gate](https://stack88.hadihz.me/docs/gate/): Seven steps.',
    );
    expect(text).toContain('(https://stack88.hadihz.me/llms-full.txt)');
  });
});

describe('renderLlmsFull', () => {
  it('writes every page in sidebar order, with links that work outside the site', () => {
    const text = renderLlmsFull(site, pages, false);

    expect(text.indexOf('# Introduction')).toBeLessThan(text.indexOf('# The gate'));
    expect(text).toContain('Source: https://stack88.hadihz.me/docs/gate/');
    expect(text).toContain('[Introduction](https://stack88.hadihz.me/docs/)');
  });

  it('spells out what a page shows beside its text', () => {
    const text = renderLlmsFull(site, pages, false);

    expect(text).toContain(
      '### 1. A change passes\n\nIt runs `pnpm check`.\n\nWarning: Mind the gap.\n\n- Removed: dead code\n\n## Buttons',
    );
  });

  it('says what the site says about npm', () => {
    expect(renderLlmsFull(site, pages, false)).toContain('Not on npm yet.');
    expect(renderLlmsFull(site, pages, true)).not.toContain('Not on npm yet.');
  });
});
