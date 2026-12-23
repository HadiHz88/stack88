import { readFile } from 'node:fs/promises';
import { satteri } from '@astrojs/markdown-satteri';
import { describe, expect, it } from 'vitest';

import { createStartRoutesPlugin } from './start-routes.plugin';

const docs = new URL('../../content/docs/', import.meta.url);

async function render(markdown: string, npmAvailable: boolean): Promise<string> {
  const processor = satteri({
    features: { directive: true },
    mdastPlugins: [createStartRoutesPlugin(npmAvailable)],
  });
  const renderer = await processor.createRenderer({ syntaxHighlight: false });
  const { code } = await renderer.render(markdown);
  return code;
}

async function renderPage(file: string, npmAvailable: boolean): Promise<string> {
  const source = await readFile(new URL(file, docs), 'utf8');
  return render(source.replace(/^---\n[\s\S]*?\n---\n/, ''), npmAvailable);
}

function routes(html: string) {
  return [...html.matchAll(/<input[^>]*value="(\w+)"( checked)?>/g)].map(([, route, checked]) => ({
    route,
    checked: checked !== undefined,
  }));
}

describe('start routes', () => {
  it('opens on the GitHub template, under a notice, while npm has no package', async () => {
    const html = await renderPage('getting-started.md', false);

    expect(html).toContain('<aside class="npm-notice">');
    expect(routes(html)).toEqual([
      { route: 'template', checked: true },
      { route: 'npm', checked: false },
    ]);
  });

  it('opens on the npm command, without the notice, once npm has it', async () => {
    const html = await renderPage('getting-started.md', true);

    expect(html).not.toContain('npm-notice');
    expect(routes(html)).toEqual([
      { route: 'npm', checked: true },
      { route: 'template', checked: false },
    ]);
  });

  it.each([true, false])('keeps the commands of both routes (npm available: %s)', async (npm) => {
    const html = await renderPage('getting-started.md', npm);

    expect(html).toMatch(/data-route="template"[\s\S]*create\.js --here/);
    expect(html).toMatch(/data-route="npm"[\s\S]*pnpm create @stack88 my-app/);
    expect(html).not.toContain(':::');
  });

  it('shows the notice on "Creating a project" only while npm has no package', async () => {
    expect(await renderPage('create-project.md', false)).toContain('npm-notice');
    expect(await renderPage('create-project.md', true)).not.toContain('npm-notice');
  });

  it('fails on a directive it does not know', async () => {
    await expect(render(':::note\nText\n:::', false)).rejects.toThrow('Unknown markdown directive');
  });
});
