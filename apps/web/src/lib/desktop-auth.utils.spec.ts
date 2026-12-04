import { afterEach, describe, expect, it, vi } from 'vitest';

import { DESKTOP_AUTH_TOKEN_STORAGE_KEY } from './desktop-auth.constants';
import {
  clearDesktopAuthToken,
  desktopAuthHeaders,
  storeDesktopAuthToken,
} from './desktop-auth.utils';
import { isDesktop } from './desktop.utils';

function tokenResponse(token: string): Response {
  return new Response(null, { headers: { 'set-auth-token': token } });
}

afterEach(() => {
  window.localStorage.clear();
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
});
