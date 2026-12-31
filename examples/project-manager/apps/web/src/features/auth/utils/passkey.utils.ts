import { PASSKEY_CANCELLED_CODES } from '$/features/auth/model/auth.constants';
import { authErrorCode } from '$/features/auth/utils/auth-errors.utils';
import { isDesktop } from '$/lib/desktop.utils';

// The desktop webview serves `tauri://localhost`, an origin WebAuthn does not accept.
export function canUsePasskeys(): boolean {
  return !isDesktop() && typeof globalThis.PublicKeyCredential === 'function';
}

export function isPasskeyCancelled(error: unknown): boolean {
  const code = authErrorCode(error);

  return PASSKEY_CANCELLED_CODES.some((cancelled) => cancelled === code);
}
