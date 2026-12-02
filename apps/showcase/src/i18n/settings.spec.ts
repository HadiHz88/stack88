import { readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import i18nextPlugin from '@inlang/plugin-i18next';
import { describe, expect, it } from 'vitest';

import { DEFAULT_SHOWCASE_LOCALE, SHOWCASE_LOCALES } from '$/i18n/i18n.constants';

const projectRoot = new URL('../../', import.meta.url);

const settings = JSON.parse(
  readFileSync(new URL('project.inlang/settings.json', projectRoot), 'utf8'),
) as { baseLocale: string; locales: string[]; modules: string[] };

describe('project.inlang/settings.json', () => {
  it('stays aligned with src/i18n/i18n.constants.ts', () => {
    expect(settings.baseLocale).toBe(DEFAULT_SHOWCASE_LOCALE);
    expect(settings.locales).toEqual([...SHOWCASE_LOCALES]);
  });

  it('points `modules` at the installed plugin entry', () => {
    const firstModule = settings.modules[0];
    if (!firstModule) {
      throw new Error('Expected at least one module in project.inlang/settings.json');
    }

    const resolvedInSettings = realpathSync(new URL(firstModule, projectRoot));
    const resolvedByNode = realpathSync(
      createRequire(import.meta.url).resolve('@inlang/plugin-i18next'),
    );

    expect(settings.modules).toHaveLength(1);
    expect(resolvedInSettings).toBe(resolvedByNode);
  });

  it('names the settings block after the plugin key', () => {
    expect(settings).toHaveProperty(i18nextPlugin.key);
  });
});
