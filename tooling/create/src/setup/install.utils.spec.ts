import { describe, expect, it } from 'vitest';

import { countLockfilePackages, installShare, readInstallLine } from './install.utils.js';
import { EMPTY_INSTALL_PROGRESS } from './setup.constants.js';

const LOCKFILE = `---
lockfileVersion: '9.0'

packages:

  pnpm@12.0.0:
    resolution: {integrity: sha512-a}

snapshots:

  pnpm@12.0.0: {}

---
lockfileVersion: '9.0'

importers:

  .:
    devDependencies: {}

packages:

  zod@4.0.0:
    resolution: {integrity: sha512-b}

snapshots:

  '@scope/a@1.0.0':
    dependencies:
      zod: 4.0.0

  zod@4.0.0: {}

  ink@8.0.0(react@19.3.1): {}
`;

function event(fields: Record<string, unknown>): string {
  return JSON.stringify({ time: 0, level: 'debug', ...fields });
}

describe('countLockfilePackages', () => {
  it('counts the snapshots of the last document', () => {
    expect(countLockfilePackages(LOCKFILE)).toBe(3);
  });

  it('knows nothing without snapshots', () => {
    expect(countLockfilePackages("lockfileVersion: '9.0'\n")).toBeUndefined();
  });
});

describe('readInstallLine', () => {
  it('counts reused, downloaded, linked and skipped packages', () => {
    const lines = [
      event({ name: 'pnpm:progress', status: 'resolved', packageId: 'a' }),
      event({ name: 'pnpm:progress', status: 'found_in_store', packageId: 'a' }),
      event({ name: 'pnpm:progress', status: 'fetched', packageId: 'b' }),
      event({ name: 'pnpm:progress', status: 'imported', packageId: 'a' }),
      event({ name: 'pnpm:progress', status: 'imported', packageId: 'b' }),
      event({ name: 'pnpm:skipped-optional-dependency', details: 'Unsupported platform' }),
      'Progress: resolved 2, reused 1',
    ];

    expect(lines.reduce(readInstallLine, EMPTY_INSTALL_PROGRESS)).toEqual({
      ...EMPTY_INSTALL_PROGRESS,
      reused: 1,
      downloaded: 1,
      imported: 2,
      skipped: 1,
    });
  });

  it('keeps the message of an error', () => {
    const line = event({ name: 'pnpm', level: 'error', message: 'No matching version for zod' });

    expect(readInstallLine(EMPTY_INSTALL_PROGRESS, line).error).toBe('No matching version for zod');
  });

  it('returns the same progress for a line that changes nothing', () => {
    const line = event({ name: 'pnpm:stage', stage: 'importing_started' });

    expect(readInstallLine(EMPTY_INSTALL_PROGRESS, line)).toBe(EMPTY_INSTALL_PROGRESS);
  });
});

describe('installShare', () => {
  it('measures linked packages against the lockfile, less the skipped ones', () => {
    expect(installShare({ ...EMPTY_INSTALL_PROGRESS, expected: 12, skipped: 2, imported: 5 })).toBe(
      0.5,
    );
  });

  it('stops short of full until the install is over', () => {
    expect(installShare({ ...EMPTY_INSTALL_PROGRESS, expected: 4, imported: 9 })).toBe(0.99);
  });

  it('has no share without a lockfile', () => {
    expect(installShare({ ...EMPTY_INSTALL_PROGRESS, imported: 9 })).toBeUndefined();
  });
});
