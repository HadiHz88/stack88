import { clamp01, escapeXml, fmt, groundEllipse, project, toneColor } from './iso-math.utils';
import { ISO_PERSON, ISO_PUCK, ISO_UNIT } from './iso.constants';
import type {
  IsoPersonOptions,
  IsoPuckGeometry,
  IsoPuckOptions,
  IsoShape,
  IsoTone,
} from './iso.types';

function puckGeometry({ x, y, z = 0, r, h }: IsoPuckOptions): IsoPuckGeometry {
  const [cx, bottom] = project(x, y, z);
  const [rx, ry] = groundEllipse(r);
  return { cx, bottom, top: bottom - h * ISO_UNIT, rx, ry };
}

// Two quarter arcs per half: a single 180 degree SVG arc is ambiguous.
function halfEllipse({ cx, rx, ry }: IsoPuckGeometry, y: number, direction: 1 | -1): string {
  const arc = `A${fmt(rx)},${fmt(ry)} 0 0 0 `;
  return `${arc}${fmt(cx)},${fmt(y + direction * ry)}${arc}${fmt(cx + direction * rx)},${fmt(y)}`;
}

function frontArc(geometry: IsoPuckGeometry, y: number): string {
  return `M${fmt(geometry.cx - geometry.rx)},${fmt(y)}${halfEllipse(geometry, y, 1)}`;
}

function silhouette(geometry: IsoPuckGeometry): string {
  const { cx, top, bottom, rx } = geometry;
  return (
    `M${fmt(cx - rx)},${fmt(top)}L${fmt(cx - rx)},${fmt(bottom)}${halfEllipse(geometry, bottom, 1)}` +
    `L${fmt(cx + rx)},${fmt(top)}${halfEllipse(geometry, top, -1)}Z`
  );
}

function ellipse(cx: number, cy: number, radii: readonly [number, number]): string {
  return `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(radii[0])}" ry="${fmt(radii[1])}"`;
}

function puckBody(geometry: IsoPuckGeometry, { kind, bands = 0 }: IsoPuckOptions): string {
  const { cx, top, bottom, rx, ry } = geometry;
  const shadow = [rx + ISO_PUCK.SHADOW_GROW_X, ry + ISO_PUCK.SHADOW_GROW_Y] as const;
  const rings = Array.from({ length: bands }, (_, band) => {
    const y = top + ((bottom - top) * (band + 1)) / (bands + 1);
    return `<path d="${frontArc(geometry, y)}" fill="none" stroke="var(--iso-outline)" stroke-opacity=".35" stroke-width="1.3"/>`;
  });
  return (
    `${ellipse(cx, bottom + ISO_PUCK.SHADOW_DROP, shadow)} fill="var(--iso-shadow)" opacity=".28" filter="url(#iso-blur-lg)"/>` +
    `<path d="${silhouette(geometry)}" fill="url(#iso-${kind}-cyl)"/>${rings.join('')}`
  );
}

function puckGlow(geometry: IsoPuckGeometry, glow: number, tone: IsoTone): string {
  const strength = clamp01(glow);
  if (strength < ISO_PUCK.GLOW_MIN) {
    return '';
  }
  const radii = [geometry.rx * ISO_PUCK.GLOW_SCALE, geometry.ry * ISO_PUCK.GLOW_SCALE] as const;
  const opacity = (strength * ISO_PUCK.GLOW_OPACITY).toFixed(2);
  return `${ellipse(geometry.cx, geometry.top - ISO_PUCK.TOP_LIFT, radii)} fill="${toneColor(tone)}" opacity="${opacity}" filter="url(#iso-blur-sm)"/>`;
}

function puckTop(geometry: IsoPuckGeometry, options: IsoPuckOptions): string {
  const { cx, top, rx, ry } = geometry;
  const { kind, glow = 0, glowTone = 'signal' } = options;
  const inset = ellipse(cx, top - ISO_PUCK.TOP_LIFT, [
    rx - ISO_PUCK.RIM_INSET_X,
    ry - ISO_PUCK.RIM_INSET_Y,
  ]);
  const shine = ellipse(cx - rx * ISO_PUCK.SHINE_OFFSET_X, top - ry * ISO_PUCK.SHINE_OFFSET_Y, [
    rx * ISO_PUCK.SHINE_RADIUS_X,
    ry * ISO_PUCK.SHINE_RADIUS_Y,
  ]);
  return (
    `${ellipse(cx, top, [rx, ry])} fill="var(--iso-${kind}-t2)"/>` +
    `${inset} fill="url(#iso-${kind}-top)"/>${puckGlow(geometry, glow, glowTone)}` +
    `${shine} fill="#fff" opacity=".55" filter="url(#iso-blur-sm)"/>` +
    `${inset} fill="none" stroke="var(--iso-rim)" stroke-width="1.2"/>` +
    `<path d="${frontArc(geometry, top)}" fill="none" stroke="var(--iso-outline)" stroke-opacity=".3" stroke-width="1.2"/>`
  );
}

// Cylinders: nodes, databases (tall, with bands), coins. `glow` 0..1 lights the top face.
export function isoPuck(options: IsoPuckOptions): IsoShape {
  const geometry = puckGeometry(options);
  const { cx, top, bottom, rx, ry } = geometry;
  const outline = `<path d="${silhouette(geometry)}" fill="none" stroke="var(--iso-outline)" stroke-width="1.9" stroke-linejoin="round"/>`;
  const label =
    options.label === undefined
      ? ''
      : `<text x="${fmt(cx)}" y="${fmt(top + ISO_PUCK.LABEL_BASELINE)}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--iso-${options.kind}-ink, var(--iso-on-pastel))">${escapeXml(options.label)}</text>`;
  return {
    svg: `<g class="iso-puck">${puckBody(geometry, options)}${puckTop(geometry, options)}${outline}${label}</g>`,
    depth: bottom,
    pts: [
      [cx - rx, top - ry],
      [cx + rx, bottom + ry + ISO_PUCK.FOOT_MARGIN],
    ],
    top: [cx, top - ry],
  };
}

export function isoPerson({ x, y, z = 0, kind }: IsoPersonOptions): IsoShape {
  const body = isoPuck({ x, y, z, r: ISO_PERSON.RADIUS, h: ISO_PERSON.HEIGHT, kind });
  const [cx, bottom] = project(x, y, z);
  const radius = ISO_PERSON.RADIUS * ISO_UNIT * ISO_PERSON.HEAD_SCALE;
  const cy = bottom - (ISO_PERSON.HEIGHT + ISO_PERSON.NECK) * ISO_UNIT;
  const shineX = cx - radius * ISO_PERSON.SHINE_OFFSET_X;
  const shineY = cy - radius * ISO_PERSON.SHINE_OFFSET_Y;
  const head =
    `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(radius)}" fill="url(#iso-${kind}-top)" stroke="var(--iso-outline)" stroke-width="1.6"/>` +
    `<circle cx="${fmt(shineX)}" cy="${fmt(shineY)}" r="${fmt(radius * ISO_PERSON.SHINE_RADIUS)}" fill="#fff" opacity=".6" filter="url(#iso-blur-sm)"/>`;
  return {
    svg: `<g class="iso-person">${body.svg}${head}</g>`,
    depth: bottom,
    pts: [[cx - radius, cy - radius], ...body.pts],
    top: [cx, cy - radius],
  };
}
