import { clamp01, fmt, lerp, project, toneColor } from './iso-math.utils';
import { ISO_CABLE, ISO_PACKET } from './iso.constants';
import type { IsoAnchor, IsoCableOptions, IsoPacketOptions, IsoPoint } from './iso.types';

function segment(from: IsoPoint, to: IsoPoint): string {
  return `M${fmt(from[0])},${fmt(from[1])}L${fmt(to[0])},${fmt(to[1])}`;
}

// Four strokes on one segment: selection halo, ink outline, coloured core, and a thin highlight
// shifted up so the line reads as a tube.
export function isoCable(from: IsoAnchor, to: IsoAnchor, options: IsoCableOptions = {}): string {
  const { width = ISO_CABLE.WIDTH, tone = 'idle', halo = false } = options;
  const path = segment(project(...from), project(...to));
  const tube = Math.max(ISO_CABLE.TUBE_MIN, width * ISO_CABLE.TUBE_RATIO);
  const glow = halo
    ? `<path d="${path}" stroke="${toneColor(tone)}" stroke-opacity=".3" stroke-width="${fmt(width + ISO_CABLE.HALO_GROW)}" stroke-linecap="round"/>`
    : '';
  return (
    `${glow}<path d="${path}" stroke="var(--iso-outline)" stroke-width="${fmt(width + ISO_CABLE.OUTLINE_GROW)}" stroke-linecap="round"/>` +
    `<path d="${path}" stroke="${toneColor(tone)}" stroke-width="${fmt(width)}" stroke-linecap="round"/>` +
    `<path d="${path}" stroke="var(--iso-tube)" stroke-width="${fmt(tube)}" stroke-linecap="round" transform="translate(0 -${fmt(width * ISO_CABLE.TUBE_LIFT)})"/>`
  );
}

// Drawn on the floor before the platforms, so a shadow disappears under whatever it passes.
export function isoCableShadows(pairs: readonly (readonly [IsoAnchor, IsoAnchor])[]): string {
  const path = pairs
    .map(([from, to]) => segment(project(from[0], from[1]), project(to[0], to[1])))
    .join('');
  return `<path d="${path}" stroke="var(--iso-shadow)" stroke-opacity=".12" stroke-width="5" stroke-linecap="round" fill="none" filter="url(#iso-blur-sm)"/>`;
}

// Where a packet is at `t` (0..1) of its trip. It starts and stops short of both ends, so it never
// shows inside a shape.
export function packetPosition(from: IsoAnchor, to: IsoAnchor, t: number): IsoPoint {
  const start = project(...from);
  const end = project(...to);
  const along = ISO_PACKET.INSET + (1 - 2 * ISO_PACKET.INSET) * t;
  return [lerp(start[0], end[0], along), lerp(start[1], end[1], along)];
}

export function isoPacket(
  from: IsoAnchor,
  to: IsoAnchor,
  t: number,
  options: IsoPacketOptions = {},
): string {
  const { radius = ISO_PACKET.RADIUS, tone = 'signal', reverse = false } = options;
  const [x, y] = packetPosition(from, to, reverse ? 1 - t : t);
  const opacity = clamp01(Math.min(t / ISO_PACKET.FADE, (1 - t) / ISO_PACKET.FADE));
  return `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(radius)}" fill="${toneColor(tone)}" stroke="var(--iso-outline)" stroke-width="1.4" opacity="${opacity.toFixed(2)}"/>`;
}
