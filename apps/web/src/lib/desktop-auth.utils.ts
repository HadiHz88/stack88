import {
  DESKTOP_AUTH_TOKEN_HEADER,
  DESKTOP_AUTH_TOKEN_STORAGE_KEY,
} from './desktop-auth.constants';
import { isDesktop } from './desktop.utils';

export function readDesktopAuthToken(): string | undefined {
  if (!isDesktop()) {
    return undefined;
  }

  return window.localStorage.getItem(DESKTOP_AUTH_TOKEN_STORAGE_KEY) ?? undefined;
}

export function storeDesktopAuthToken(response: Response): void {
  const token = response.headers.get(DESKTOP_AUTH_TOKEN_HEADER);

  if (isDesktop() && token) {
    window.localStorage.setItem(DESKTOP_AUTH_TOKEN_STORAGE_KEY, token);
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
