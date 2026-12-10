import { describe, expect, it } from 'vitest';

import { parseFileTree } from './file-tree-parse.utils';
import { renderFileTree } from './file-tree-render.utils';
import { FILE_TREE_LOGOS } from './file-tree.constants';

function render(source: string): string {
  return renderFileTree(parseFileTree(source));
}

describe('renderFileTree', () => {
  it('draws a folder with entries as an open <details> and an empty one as a plain row', () => {
    const html = render('src/\n  main.ts\ndist/');

    expect(html.match(/<details open>/g)).toHaveLength(1);
    expect(html).toContain('<div class="file-tree-row">');
  });

  it('escapes names and notes, and keeps backticks in a note as code', () => {
    const html = render('<domain>/  bounds from `user.constants.ts` & more');

    expect(html).toContain('&lt;domain&gt;/');
    expect(html).toContain('<code>user.constants.ts</code> &amp; more');
  });

  it('sizes the name column only when a line carries a note', () => {
    expect(render('main.ts')).not.toContain('has-notes');
    expect(render('src/\n  main.ts  the entry')).toContain('has-notes');
  });

  it('gives a spec file its own logo rather than the language one', () => {
    const typescript = render('note.schema.ts');

    expect(render('note.schema.spec.ts')).not.toBe(
      typescript.replace('note.schema.ts', 'note.schema.spec.ts'),
    );
  });

  it('finds every logo it names in Simple Icons', () => {
    for (const { ends } of FILE_TREE_LOGOS) {
      expect(() => render(`file${ends}`)).not.toThrow();
    }
  });
});
