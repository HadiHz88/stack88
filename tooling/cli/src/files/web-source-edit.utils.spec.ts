import { describe, expect, it } from 'vitest';

import { CliError } from '../cli/cli.error.js';
import { toDomainNames } from '../naming/naming.utils.js';
import { addI18nNamespace, addNavLink } from './web-source-edit.utils.js';

const names = toDomainNames({ name: 'blog-posts', entity: undefined }, '@acme');

const I18N = `import enCommon from '@acme/i18n/locales/en/common.json';
import frCommon from '@acme/i18n/locales/fr/common.json';

export const I18N_NAMESPACES = ['common'] as const;

export const I18N_RESOURCES = {
  en: { common: enCommon },
  fr: { common: frCommon },
} as const satisfies Record<string, object>;
`;

const NAV = `import { GearSixIcon, HouseIcon } from '@acme/ui/icons';

export function HeaderNav() {
  return (
    <NavBar>
      <HeaderNavLink exact icon={<HouseIcon />} to="/" />
      <HeaderNavLink icon={<GearSixIcon />} to="/settings" />
    </NavBar>
  );
}
`;

describe('addI18nNamespace', () => {
  const add = (source: string, locales: readonly string[]) =>
    addI18nNamespace({ path: 'i18n.constants.ts', source, names, locales });

  it('imports the catalog of each language and lists the namespace', () => {
    const result = add(I18N, ['en', 'fr']);

    expect(result).toContain(
      "import enBlogPosts from '@acme/i18n/locales/en/blog-posts.json';\n" +
        "import frBlogPosts from '@acme/i18n/locales/fr/blog-posts.json';",
    );
    expect(result).toContain("['common', 'blog-posts'] as const");
    expect(result).toContain("en: { common: enCommon, 'blog-posts': enBlogPosts }");
    expect(result).toContain("fr: { common: frCommon, 'blog-posts': frBlogPosts }");
  });

  it('works for a project with one language', () => {
    const english = I18N.replace(/.*fr.*\n/g, '');

    expect(add(english, ['en'])).toContain("en: { common: enCommon, 'blog-posts': enBlogPosts }");
  });

  it('refuses a language the app does not load', () => {
    expect(() => add(I18N, ['en', 'de'])).toThrow(/no "de" in I18N_RESOURCES/);
  });

  it('refuses a file without the namespaces', () => {
    expect(() => add('export {};\n', ['en'])).toThrow(CliError);
  });
});

describe('addNavLink', () => {
  const add = (source: string) => addNavLink({ path: 'HeaderNav.tsx', source, names });

  it('adds the link before the settings, with its icon', () => {
    const result = add(NAV);

    expect(result).toMatch(
      /to="\/" \/>\s+<HeaderNavLink[\s\S]*to="\/blog-posts"[\s\S]*GearSixIcon/,
    );
    expect(result).toContain('import { ListBulletsIcon, GearSixIcon, HouseIcon } from');
  });

  it('puts the link last when there is no settings link', () => {
    expect(add(NAV.replace(/.*\/settings.*\n/, ''))).toMatch(
      /to="\/blog-posts"\s+\/>\s*<\/NavBar>/,
    );
  });

  it('imports the icon once for two features', () => {
    expect(add(add(NAV)).match(/ListBulletsIcon,/g)).toHaveLength(1);
  });

  it('refuses a file without navigation', () => {
    expect(() => add('export const x = 1;\n')).toThrow(/no navigation/);
  });
});
