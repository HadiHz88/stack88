import { MS_PER_SECOND, SECONDS_PER_MINUTE } from './ui.constants.js';

export function formatDuration(milliseconds: number): string {
  const seconds = milliseconds / MS_PER_SECOND;
  if (seconds < SECONDS_PER_MINUTE) {
    return `${seconds.toFixed(1)}s`;
  }
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const rest = String(Math.round(seconds % SECONDS_PER_MINUTE)).padStart(2, '0');

  return `${String(minutes)}m ${rest}s`;
}
