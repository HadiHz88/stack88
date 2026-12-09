import {
  ISO_CORNER_SAMPLES,
  ISO_EPSILON,
  ISO_HALF_TURN,
  ISO_MIN_RADIUS,
  ISO_QUARTER_TURN,
} from './iso.constants';
import type { IsoBounds, IsoOutlinePoint, IsoPoint } from './iso.types';

// A rounded rectangle on the ground. Each point carries the angle it faces, so a caller can pick
// the stretch of outline that faces the viewer.
export function roundedRect({ x0, y0, x1, y1 }: IsoBounds, radius: number): IsoOutlinePoint[] {
  const r = Math.max(ISO_MIN_RADIUS, Math.min(radius, (x1 - x0) / 2, (y1 - y0) / 2));
  const corners = [
    [x1 - r, y1 - r],
    [x0 + r, y1 - r],
    [x0 + r, y0 + r],
    [x1 - r, y0 + r],
  ] as const;

  return corners.flatMap(([cx, cy], corner) =>
    Array.from({ length: ISO_CORNER_SAMPLES + 1 }, (_, sample): IsoOutlinePoint => {
      const angle = ISO_QUARTER_TURN * (corner + sample / ISO_CORNER_SAMPLES);
      const radians = (angle * Math.PI) / ISO_HALF_TURN;
      return [cx + r * Math.cos(radians), cy + r * Math.sin(radians), angle];
    }),
  );
}

export function faceRun(
  outline: readonly IsoOutlinePoint[],
  [from, to]: readonly [number, number],
): IsoOutlinePoint[] {
  return outline.filter((point) => point[2] >= from - ISO_EPSILON && point[2] <= to + ISO_EPSILON);
}

function cross(origin: IsoPoint, a: IsoPoint, b: IsoPoint): number {
  return (a[0] - origin[0]) * (b[1] - origin[1]) - (a[1] - origin[1]) * (b[0] - origin[0]);
}

function bendsInward(chain: readonly IsoPoint[], next: IsoPoint): boolean {
  const last = chain.at(-1);
  const previous = chain[chain.length - 2];
  return last !== undefined && previous !== undefined && cross(previous, last, next) <= 0;
}

function halfHull(sorted: readonly IsoPoint[]): IsoPoint[] {
  const chain: IsoPoint[] = [];
  for (const point of sorted) {
    while (bendsInward(chain, point)) {
      chain.pop();
    }
    chain.push(point);
  }
  chain.pop();
  return chain;
}

// The silhouette of any extruded shape is the hull of its top and bottom outlines.
export function convexHull(points: readonly IsoPoint[]): IsoPoint[] {
  const sorted = points.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [...halfHull(sorted), ...halfHull(sorted.toReversed())];
}
