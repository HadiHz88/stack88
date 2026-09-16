import { readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import i18nextPlugin from '@inlang/plugin-i18next';
import { describe, expect, it } from 'vitest';

import { defaultLocale, locales } from '$/i18n/config';

const projectRoot = new URL('../../', import.meta.url);

const settings = JSON.parse(
  readFileSync(new URL('project.inlang/settings.json', projectRoot), 'utf8'),
) as { baseLocale: string; locales: string[]; modules: string[] };

describe('project.inlang/settings.json', () => {
  it('stays aligned with src/i18n/config.ts', () => {
    expect(settings.baseLocale).toBe(defaultLocale);
    expect(settings.locales).toEqual([...locales]);
  });

  it('points `modules` at the installed plugin entry', () => {
    const resolvedInSettings = realpathSync(new URL(settings.modules[0]!, projectRoot));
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
