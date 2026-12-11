import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { CHANGELOG_SECTION_TYPES } from './changelog.constants';
import { codeSegments, laneOf, lanesOf, parseChangelog } from './changelog.utils';

const CHANGELOG = `# Changelog

## [0.2.0](https://github.com/acme/app/compare/v0.1.0...v0.2.0) (2026-12-10)


### ⚠ BREAKING CHANGES

* **api:** drop the v1 routes

### Features

* **docs:** add the tutorial ([#45](https://github.com/acme/app/issues/45)) ([abc1234](https://github.com/acme/app/commit/abc1234def))
* **schemas:** add the \`notes\` schema ([def5678](https://github.com/acme/app/commit/def5678))


### Bug Fixes

* keep tooling output out of depcruise ([52fc80e](https://github.com/acme/app/commit/52fc80e))


### Code Refactoring

* **api:** own the session types

## 0.1.0 (2026-12-08)


### Features

* **web:** add admin bulk actions ([#3](https://github.com/acme/app/issues/3))
`;

describe('parseChangelog', () => {
  const [latest, first] = parseChangelog(CHANGELOG);

  it('reads each release with its version, date and compare link', () => {
    expect(latest).toMatchObject({
      version: '0.2.0',
      date: '2026-12-10',
      url: 'https://github.com/acme/app/compare/v0.1.0...v0.2.0',
    });
    expect(first).toMatchObject({ version: '0.1.0', date: '2026-12-08' });
    expect(first).not.toHaveProperty('url');
  });

  it('reads type, scope, lane and links off each change', () => {
    expect(latest?.changes).toEqual([
      { type: 'breaking', scope: 'api', lane: 'api', text: 'drop the v1 routes' },
      {
        type: 'feat',
        scope: 'docs',
        lane: 'sites',
        text: 'add the tutorial',
        pr: { label: '#45', url: 'https://github.com/acme/app/issues/45' },
        commit: { label: 'abc1234', url: 'https://github.com/acme/app/commit/abc1234def' },
      },
      {
        type: 'feat',
        scope: 'schemas',
        lane: 'packages',
        text: 'add the `notes` schema',
        commit: { label: 'def5678', url: 'https://github.com/acme/app/commit/def5678' },
      },
      {
        type: 'fix',
        lane: 'repo',
        text: 'keep tooling output out of depcruise',
        commit: { label: '52fc80e', url: 'https://github.com/acme/app/commit/52fc80e' },
      },
      { type: 'refactor', scope: 'api', lane: 'api', text: 'own the session types' },
    ]);
  });

  it('returns nothing for a changelog with no release yet', () => {
    expect(parseChangelog('# Changelog\n')).toEqual([]);
  });
});

describe('laneOf', () => {
  it('sends an unknown or missing scope to the repo lane', () => {
    expect(laneOf('deps')).toBe('repo');
    expect(laneOf(undefined)).toBe('repo');
  });
});

describe('lanesOf', () => {
  it('lists the lanes a release touches in graph order', () => {
    const [latest] = parseChangelog(CHANGELOG);
    expect(latest && lanesOf(latest)).toEqual(['api', 'sites', 'packages', 'repo']);
  });
});

describe('codeSegments', () => {
  it('splits inline code from text', () => {
    expect(codeSegments('add the `notes` schema')).toEqual([
      { code: false, value: 'add the ' },
      { code: true, value: 'notes' },
      { code: false, value: ' schema' },
    ]);
  });
});

describe('CHANGELOG_SECTION_TYPES', () => {
  const readRoot = (file: string) =>
    readFileSync(new URL(`../../../../../${file}`, import.meta.url), 'utf8');

  it('names every section release-please-config.json still writes', () => {
    const config = JSON.parse(readRoot('release-please-config.json')) as {
      packages: Record<
        string,
        { 'changelog-sections': { type: string; section: string; hidden?: boolean }[] }
      >;
    };
    const visible = (config.packages['.']?.['changelog-sections'] ?? []).filter(
      (section) => !section.hidden,
    );

    expect(visible.length).toBeGreaterThan(0);
    for (const { type, section } of visible) {
      expect(CHANGELOG_SECTION_TYPES).toHaveProperty([section], type);
    }
  });

  it('reads every section CHANGELOG.md already holds as a commit type', () => {
    const known = new Set<string>(Object.values(CHANGELOG_SECTION_TYPES));
    const types = parseChangelog(readRoot('CHANGELOG.md')).flatMap((release) =>
      release.changes.map((change) => change.type),
    );

    expect(types.length).toBeGreaterThan(0);
    expect(types.filter((type) => !known.has(type))).toEqual([]);
  });
});
