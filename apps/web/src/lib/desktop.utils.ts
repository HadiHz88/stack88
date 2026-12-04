// Tauri defines `isTauri` on the webview's global object; a browser never does.
export function isDesktop(): boolean {
  return 'isTauri' in globalThis;
}
