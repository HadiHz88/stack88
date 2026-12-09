import { ISO_COS, ISO_EASE_OUT_POWER, ISO_HALF, ISO_SIN, ISO_UNIT } from './iso.constants';
import type { IsoPoint, IsoTone } from './iso.types';

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

export function easeInOut(t: number): number {
  return t < ISO_HALF ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
}

export function easeOut(t: number): number {
  return 1 - (1 - t) ** ISO_EASE_OUT_POWER;
}

export function loopPhase(elapsed: number, period: number): number {
  return (elapsed % period) / period;
}

export function windowPhase(t: number, from: number, to: number): number | undefined {
  return t < from || t >= to ? undefined : (t - from) / (to - from);
}

export function fmt(value: number): string {
  return value.toFixed(1);
}

export function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function toneColor(tone: IsoTone): string {
  return `var(--iso-${tone})`;
}

export function project(x: number, y: number, z = 0): IsoPoint {
  return [(x + y) * ISO_COS * ISO_UNIT, (y - x) * ISO_SIN * ISO_UNIT - z * ISO_UNIT];
}

export function unproject([sx, sy]: IsoPoint): IsoPoint {
  const sum = sx / (ISO_COS * ISO_UNIT);
  const difference = sy / (ISO_SIN * ISO_UNIT);
  return [(sum - difference) / 2, (sum + difference) / 2];
}

// A circle on the ground becomes an ellipse on screen.
export function groundEllipse(radius: number): IsoPoint {
  return [radius * Math.SQRT2 * ISO_COS * ISO_UNIT, radius * Math.SQRT2 * ISO_SIN * ISO_UNIT];
}

function joinPoints(points: readonly IsoPoint[]): string {
  return points.map((point) => `${fmt(point[0])},${fmt(point[1])}`).join('L');
}

export function openPath(points: readonly IsoPoint[]): string {
  return `M${joinPoints(points)}`;
}

export function closedPath(points: readonly IsoPoint[]): string {
  return `M${joinPoints(points)}Z`;
}
