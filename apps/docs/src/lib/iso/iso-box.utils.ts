import {
  clamp01,
  closedPath,
  escapeXml,
  fmt,
  openPath,
  project,
  toneColor,
} from './iso-math.utils';
import { convexHull, faceRun, roundedRect } from './iso-outline.utils';
import { ISO_BOX, ISO_FRONT_EDGES, ISO_RIGHT_FACE } from './iso.constants';
import type { IsoBoxGeometry, IsoBoxOptions, IsoBoxShape, IsoKind, IsoPoint } from './iso.types';

function boxGeometry({ x, y, z = 0, w, d, h, r = ISO_BOX.RADIUS }: IsoBoxOptions): IsoBoxGeometry {
  const bounds = { x0: x - w / 2, y0: y - d / 2, x1: x + w / 2, y1: y + d / 2 };
  const ground = roundedRect(bounds, r);
  const top = ground.map((point) => project(point[0], point[1], z + h));
  const bottom = ground.map((point) => project(point[0], point[1], z));
  return { ground, top, silhouette: convexHull([...top, ...bottom]), bounds, r, z, h };
}

function boxSides({ ground, silhouette, z, h }: IsoBoxGeometry, kind: IsoKind): string {
  const outline = closedPath(silhouette);
  const drop =
    ISO_BOX.SHADOW_DROP + Math.min(h, ISO_BOX.SHADOW_HEIGHT_CAP) * ISO_BOX.SHADOW_PER_UNIT;
  const face = faceRun(ground, ISO_RIGHT_FACE);
  const rightFace = [
    ...face.map((point) => project(point[0], point[1], z + h)),
    ...face.toReversed().map((point) => project(point[0], point[1], z)),
  ];
  return (
    `<path d="${outline}" transform="translate(0 ${fmt(drop)})" fill="var(--iso-shadow)" opacity=".22" filter="url(#iso-blur-lg)"/>` +
    `<path d="${outline}" fill="url(#iso-${kind}-side)"/>` +
    `<path d="${closedPath(rightFace)}" fill="var(--iso-shade)" opacity=".07"/>`
  );
}

function insetTop({ bounds, r, z, h }: IsoBoxGeometry): IsoPoint[] {
  const { x0, y0, x1, y1 } = bounds;
  const inset = Math.min(
    ISO_BOX.INSET_MAX,
    (x1 - x0) * ISO_BOX.INSET_RATIO,
    (y1 - y0) * ISO_BOX.INSET_RATIO,
  );
  const inner = { x0: x0 + inset, y0: y0 + inset, x1: x1 - inset, y1: y1 - inset };
  return roundedRect(inner, Math.max(ISO_BOX.INSET_MIN_RADIUS, r - inset)).map((point) =>
    project(point[0], point[1], z + h + ISO_BOX.INSET_LIFT),
  );
}

function boxTop(geometry: IsoBoxGeometry, options: IsoBoxOptions): string {
  const { ground, top, z, h } = geometry;
  const { kind, glow = 0, glowTone = 'signal' } = options;
  const inset = closedPath(insetTop(geometry));
  const lit = (clamp01(glow) * ISO_BOX.GLOW_OPACITY).toFixed(2);
  const glint = openPath(
    faceRun(ground, ISO_FRONT_EDGES).map((point) => project(point[0], point[1], z + h)),
  );
  return (
    `<path d="${closedPath(top)}" fill="var(--iso-${kind}-t2)"/>` +
    `<path d="${inset}" fill="url(#iso-${kind}-top)"/>` +
    `<path d="${inset}" fill="${toneColor(glowTone)}" opacity="${lit}" filter="url(#iso-blur-sm)"/>` +
    `<path d="${inset}" transform="translate(0 -1.5)" fill="#fff" opacity=".18" filter="url(#iso-blur-sm)"/>` +
    `<path d="${glint}" transform="translate(0 1.4)" fill="none" stroke="var(--iso-rim)" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="${glint}" transform="translate(0 3.4)" fill="none" stroke="var(--iso-shade)" stroke-opacity=".08" stroke-width="2.4" stroke-linecap="round"/>`
  );
}

function boxLabel(centre: IsoPoint, kind: IsoKind, label?: string): string {
  if (label === undefined) {
    return '';
  }
  const baseline = centre[1] + ISO_BOX.LABEL_SIZE * ISO_BOX.LABEL_BASELINE;
  return `<text x="${fmt(centre[0])}" y="${fmt(baseline)}" text-anchor="middle" font-size="${ISO_BOX.LABEL_SIZE}" font-weight="600" fill="var(--iso-${kind}-ink, var(--iso-on-pastel))">${escapeXml(label)}</text>`;
}

// Platforms, servers and blocks. Layers run back to front: shadow, sides, right-face shade, top
// rim, inset top, highlight, bevel glint, then the ink outline that makes it read as drawn.
export function isoBox(options: IsoBoxOptions): IsoBoxShape {
  const { x, y, z = 0, h, kind, label } = options;
  const geometry = boxGeometry(options);
  const centre = project(x, y, z + h);
  const outline = `<path d="${closedPath(geometry.silhouette)}" fill="none" stroke="var(--iso-outline)" stroke-width="1.8" stroke-linejoin="round"/>`;
  return {
    svg: `<g class="iso-box">${boxSides(geometry, kind)}${boxTop(geometry, options)}${outline}${boxLabel(centre, kind, label)}</g>`,
    depth: project(x, y, z)[1],
    pts: geometry.silhouette,
    top: [centre[0], Math.min(...geometry.top.map((point) => point[1]))],
    bounds: geometry.bounds,
    z,
  };
}
