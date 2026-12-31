import { encode } from 'uqr';

import { AUTH_QR_QUIET_ZONE } from '$/features/auth/model/auth.constants';
import type { QrCodeMatrix } from '$/features/auth/model/auth.types';

export function qrCodeMatrix(text: string): QrCodeMatrix {
  const { data } = encode(text, { border: 0 });
  const segments = data.flatMap((row, y) =>
    row.flatMap((dark, x) =>
      dark ? [`M${x + AUTH_QR_QUIET_ZONE} ${y + AUTH_QR_QUIET_ZONE}h1v1h-1z`] : [],
    ),
  );

  return { path: segments.join(''), size: data.length + AUTH_QR_QUIET_ZONE * 2 };
}
