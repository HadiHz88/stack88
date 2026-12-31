// Order matters: Edge and Opera also announce "Chrome", and Chrome also announces "Safari".
export const BROWSER_PATTERNS = [
  { name: 'Edge', pattern: /Edg(?:e|A|iOS)?\//u },
  { name: 'Opera', pattern: /OPR\/|Opera/u },
  { name: 'Firefox', pattern: /Firefox\/|FxiOS\//u },
  { name: 'Chrome', pattern: /Chrome\/|CriOS\//u },
  { name: 'Safari', pattern: /Version\/[\d.]+.*Safari\//u },
] as const;

// iOS before macOS: iPads report "like Mac OS X".
export const OS_PATTERNS = [
  { name: 'iOS', pattern: /iPhone|iPad|iPod/u },
  { name: 'Android', pattern: /Android/u },
  { name: 'ChromeOS', pattern: /CrOS/u },
  { name: 'Windows', pattern: /Windows/u },
  { name: 'macOS', pattern: /Mac OS X|Macintosh/u },
  { name: 'Linux', pattern: /Linux/u },
] as const;

export const MOBILE_PATTERN = /Mobi|iPhone|iPod|Android/u;
