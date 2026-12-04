// Tauri defines `isTauri` on the webview's global object; a browser never does.
export function isDesktop(): boolean {
  return 'isTauri' in globalThis;
}

export function isMacDesktop(): boolean {
  return isDesktop() && navigator.userAgent.includes('Mac OS X');
}
