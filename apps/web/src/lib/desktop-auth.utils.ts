import {
  TWO_FACTOR_CHALLENGE_REQUEST_HEADER,
  TWO_FACTOR_CHALLENGE_RESPONSE_HEADER,
} from '@stack88/schemas';

import {
  DESKTOP_AUTH_TOKEN_HEADER,
  DESKTOP_AUTH_TOKEN_STORAGE_KEY,
  DESKTOP_TWO_FACTOR_STORAGE_KEY,
} from './desktop-auth.constants';
import { isDesktop } from './desktop.utils';

export function readDesktopAuthToken(): string | undefined {
  if (!isDesktop()) {
    return undefined;
  }

  return window.localStorage.getItem(DESKTOP_AUTH_TOKEN_STORAGE_KEY) ?? undefined;
}

export function storeDesktopAuthToken(response: Response): void {
  if (!isDesktop()) {
    return;
  }

  const challenge = response.headers.get(TWO_FACTOR_CHALLENGE_RESPONSE_HEADER);
  const token = response.headers.get(DESKTOP_AUTH_TOKEN_HEADER);

  // A challenge comes with the token of the session the API has just revoked, so it goes first.
  if (challenge) {
    window.sessionStorage.setItem(DESKTOP_TWO_FACTOR_STORAGE_KEY, challenge);
  } else if (token) {
    window.localStorage.setItem(DESKTOP_AUTH_TOKEN_STORAGE_KEY, token);
    window.sessionStorage.removeItem(DESKTOP_TWO_FACTOR_STORAGE_KEY);
  }
}

export function setDesktopTwoFactorHeader(headers: Headers): void {
  const challenge = isDesktop()
    ? window.sessionStorage.getItem(DESKTOP_TWO_FACTOR_STORAGE_KEY)
    : null;

  if (challenge !== null) {
    headers.set(TWO_FACTOR_CHALLENGE_REQUEST_HEADER, challenge);
  }
}

export function clearDesktopAuthToken(): void {
  if (isDesktop()) {
    window.localStorage.removeItem(DESKTOP_AUTH_TOKEN_STORAGE_KEY);
  }
}

export function desktopAuthHeaders(): Record<string, string> {
  const token = readDesktopAuthToken();

  return token === undefined ? {} : { authorization: `Bearer ${token}` };
}
