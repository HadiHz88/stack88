import { afterEach, describe, expect, it, vi } from 'vitest';

import { DESKTOP_AUTH_TOKEN_STORAGE_KEY } from './desktop-auth.constants';
import {
  clearDesktopAuthToken,
  desktopAuthHeaders,
  setDesktopTwoFactorHeader,
  storeDesktopAuthToken,
} from './desktop-auth.utils';
import { isDesktop } from './desktop.utils';

function tokenResponse(token: string): Response {
  return new Response(null, { headers: { 'set-auth-token': token } });
}

afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
});

describe('in a browser', () => {
  it('is not the desktop app', () => {
    expect(isDesktop()).toBe(false);
  });

  it('never stores the token or sends a bearer header, so cookies stay the only credential', () => {
    storeDesktopAuthToken(tokenResponse('session-token'));

    expect(window.localStorage.getItem(DESKTOP_AUTH_TOKEN_STORAGE_KEY)).toBeNull();
    expect(desktopAuthHeaders()).toEqual({});
  });
});

describe('in the Tauri webview', () => {
  it('stores the issued token and sends it as a bearer header', () => {
    vi.stubGlobal('isTauri', true);

    expect(desktopAuthHeaders()).toEqual({});

    storeDesktopAuthToken(tokenResponse('session-token'));

    expect(desktopAuthHeaders()).toEqual({ authorization: 'Bearer session-token' });
  });

  it('keeps the current token when a response issues none', () => {
    vi.stubGlobal('isTauri', true);
    storeDesktopAuthToken(tokenResponse('session-token'));

    storeDesktopAuthToken(new Response(null));

    expect(desktopAuthHeaders()).toEqual({ authorization: 'Bearer session-token' });
  });

  it('forgets the token on clear', () => {
    vi.stubGlobal('isTauri', true);
    storeDesktopAuthToken(tokenResponse('session-token'));

    clearDesktopAuthToken();

    expect(desktopAuthHeaders()).toEqual({});
  });
  it('sends a pending challenge until a session is issued, never its revoked token', () => {
    vi.stubGlobal('isTauri', true);
    const response = tokenResponse('revoked-token');
    response.headers.set('set-two-factor-challenge', 'pending');

    storeDesktopAuthToken(response);

    const pending = new Headers();
    setDesktopTwoFactorHeader(pending);
    expect(pending.get('x-two-factor-challenge')).toBe('pending');
    expect(desktopAuthHeaders()).toEqual({});

    storeDesktopAuthToken(tokenResponse('session-token'));

    const signedIn = new Headers();
    setDesktopTwoFactorHeader(signedIn);
    expect(signedIn.has('x-two-factor-challenge')).toBe(false);
    expect(desktopAuthHeaders()).toEqual({ authorization: 'Bearer session-token' });
  });
});
