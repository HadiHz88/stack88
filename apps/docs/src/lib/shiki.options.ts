import type { AstroUserConfig } from 'astro';

import { CODE_LANGUAGE_NAMES, COPIED_LABEL, COPY_LABEL, SHIKI_THEME_NAME } from './shiki.constants';

type ShikiConfig = NonNullable<NonNullable<AstroUserConfig['markdown']>['shikiConfig']>;
type ShikiTransformer = NonNullable<ShikiConfig['transformers']>[number];

const TITLE_PATTERN = /title="([^"]+)"/;

// Colours are role tokens, so code follows the theme like the rest of the page: violet for
// keywords and literals, muted for comments and punctuation, ink for everything else.
const theme = {
  name: SHIKI_THEME_NAME,
  type: 'light',
  fg: 'var(--ink)',
  bg: 'transparent',
  settings: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: 'var(--muted)', fontStyle: 'italic' },
    },
    {
      scope: ['keyword', 'storage', 'constant.language', 'entity.name.tag'],
      settings: { foreground: 'var(--accent)' },
    },
    {
      scope: ['string', 'constant.numeric', 'support.type.property-name.json'],
      settings: { foreground: 'var(--accent-strong)' },
    },
    {
      scope: ['entity.name.function', 'support.function', 'entity.name.type'],
      settings: { fontStyle: 'bold' },
    },
    {
      scope: ['punctuation', 'keyword.operator', 'meta.brace'],
      settings: { foreground: 'var(--muted)' },
    },
  ],
} satisfies NonNullable<ShikiConfig['theme']>;

// Wraps every block in a figure whose caption names the file (```ts title="app.ts") or the
// language. The copy button starts hidden: src/components/CodeCopy.astro reveals it, so a page
// without that script never shows a button that does nothing.
const codeFrame: ShikiTransformer = {
  name: 'code-frame',
  root(root) {
    const title = TITLE_PATTERN.exec(this.options.meta?.__raw ?? '')?.[1];
    const label = title ?? CODE_LANGUAGE_NAMES[this.options.lang] ?? '';
    const blocks = root.children.flatMap((node) => (node.type === 'doctype' ? [] : [node]));

    root.children = [
      {
        type: 'element',
        tagName: 'figure',
        properties: { className: ['code-frame'] },
        children: [
          {
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: [
              {
                type: 'element',
                tagName: 'span',
                properties: title ? { className: ['code-frame-file'] } : {},
                children: [{ type: 'text', value: label }],
              },
              {
                type: 'element',
                tagName: 'button',
                properties: {
                  type: 'button',
                  hidden: true,
                  dataCopy: '',
                  dataCopiedLabel: COPIED_LABEL,
                },
                children: [{ type: 'text', value: COPY_LABEL }],
              },
            ],
          },
          ...blocks,
        ],
      },
    ];
  },
};

export const SHIKI_OPTIONS: ShikiConfig = {
  theme,
  transformers: [codeFrame],
};
