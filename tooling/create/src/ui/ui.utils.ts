import { MS_PER_SECOND, PERCENT_WIDTH, SECONDS_PER_MINUTE } from './ui.constants.js';

const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 0 });

export function formatDuration(milliseconds: number): string {
  const seconds = milliseconds / MS_PER_SECOND;
  if (seconds < SECONDS_PER_MINUTE) {
    return `${seconds.toFixed(1)}s`;
  }
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const rest = String(Math.round(seconds % SECONDS_PER_MINUTE)).padStart(2, '0');

  return `${String(minutes)}m ${rest}s`;
}

export function formatPercent(share: number): string {
  return percent.format(share).padStart(PERCENT_WIDTH);
}
