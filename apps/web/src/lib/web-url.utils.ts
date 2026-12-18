// A page an emailed link opens: on the web app's own origin, or on VITE_WEB_URL when the app runs
// where a browser cannot follow (the desktop shell's tauri:// origin).
export function webPageUrl(
  path: string,
  configuredOrigin: string | undefined,
  currentOrigin: string,
): string {
  return new URL(path, configuredOrigin ?? currentOrigin).href;
}
