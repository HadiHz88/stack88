import { describe, expect, it } from 'vitest';

import { AUTH_QR_QUIET_ZONE } from '$/features/auth/model/auth.constants';

import { qrCodeMatrix } from './qr-code.utils';

describe('qrCodeMatrix', () => {
  it('draws one square per dark module inside a quiet zone', () => {
    const { path, size } = qrCodeMatrix('otpauth://totp/stack88:ada?secret=JBSWY3DPEHPK3PXP');

    // Version 3 (29 modules) fits this URI at the default error correction level.
    expect(size).toBe(29 + AUTH_QR_QUIET_ZONE * 2);
    expect(path.startsWith(`M${AUTH_QR_QUIET_ZONE} ${AUTH_QR_QUIET_ZONE}h1v1h-1z`)).toBe(true);
  });
});
