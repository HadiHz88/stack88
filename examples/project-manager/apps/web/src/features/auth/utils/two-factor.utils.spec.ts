import { describe, expect, it } from 'vitest';

import { totpSecretFromUri } from './two-factor.utils';

describe('totpSecretFromUri', () => {
  it('groups the secret in fours for typing it by hand', () => {
    expect(
      totpSecretFromUri(
        'otpauth://totp/project-manager:ada?secret=JBSWY3DPEHPK3PXP&issuer=project-manager',
      ),
    ).toBe('JBSW Y3DP EHPK 3PXP');
  });

  it('returns an empty string for a URI without a secret', () => {
    expect(totpSecretFromUri('not a uri')).toBe('');
  });
});
