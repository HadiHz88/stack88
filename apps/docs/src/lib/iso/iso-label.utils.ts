import { escapeXml, fmt, project, toneColor } from './iso-math.utils';
import { ISO_BADGE, ISO_COS, ISO_EDGE_LABEL, ISO_PILL, ISO_SIN } from './iso.constants';
import type { IsoBoxShape, IsoLabel, IsoPoint, IsoTone } from './iso.types';

// A tag in screen space, usually above a shape's `top`. The tone colours only the border.
export function isoPill([x, y]: IsoPoint, text: string, tone?: IsoTone): IsoLabel {
  const half = Math.round(text.length * ISO_PILL.CHAR_WIDTH + ISO_PILL.PADDING) / 2;
  const stroke = tone ? toneColor(tone) : 'var(--iso-edge)';
  return {
    svg:
      `<g class="iso-pill"><rect x="${fmt(x - half)}" y="${fmt(y - ISO_PILL.HALF_HEIGHT)}" width="${fmt(half * 2)}" height="${ISO_PILL.HALF_HEIGHT * 2}" rx="${ISO_PILL.HALF_HEIGHT}" fill="var(--iso-surface)" stroke="${stroke}" stroke-width="1.6"/>` +
      `<text x="${fmt(x)}" y="${fmt(y + ISO_PILL.BASELINE)}" text-anchor="middle" font-size="11.5" font-weight="500" fill="var(--iso-ink)">${escapeXml(text)}</text></g>`,
    pts: [
      [x - half, y - ISO_PILL.MARGIN],
      [x + half, y + ISO_PILL.MARGIN],
    ],
  };
}

// A round marker with one glyph, for a verdict on a link: blocked, allowed.
export function isoBadge([x, y]: IsoPoint, glyph: string, tone: IsoTone): IsoLabel {
  const r = ISO_BADGE.RADIUS;
  return {
    svg:
      `<g class="iso-badge"><circle cx="${fmt(x)}" cy="${fmt(y)}" r="${r}" fill="var(--iso-surface)" stroke="${toneColor(tone)}" stroke-width="1.8"/>` +
      `<text x="${fmt(x)}" y="${fmt(y + ISO_BADGE.BASELINE)}" text-anchor="middle" font-size="12" font-weight="700" fill="${toneColor(tone)}">${escapeXml(glyph)}</text></g>`,
    pts: [
      [x - r, y - r],
      [x + r, y + r],
    ],
  };
}

// Text lying along a box's +y edge, the one facing the viewer on the lower right. The -x edge of
// a box further back gets covered by whatever stands in front of it.
export function isoEdgeLabel(box: Pick<IsoBoxShape, 'bounds' | 'z'>, text: string): IsoLabel {
  const { x0, x1, y1 } = box.bounds;
  const from = project(x0, y1, box.z);
  const to = project(x1, y1, box.z);
  const x = (from[0] + to[0]) / 2 + ISO_SIN * ISO_EDGE_LABEL.OFFSET;
  const y = (from[1] + to[1]) / 2 + ISO_COS * ISO_EDGE_LABEL.OFFSET;
  return {
    svg: `<text x="${fmt(x)}" y="${fmt(y)}" transform="rotate(-${ISO_EDGE_LABEL.ROTATION} ${fmt(x)} ${fmt(y)})" text-anchor="middle" font-size="10.5" letter-spacing="1.2" fill="var(--iso-muted)">${escapeXml(text)}</text>`,
    pts: [
      [x - ISO_EDGE_LABEL.HALF_WIDTH, y + ISO_EDGE_LABEL.DROP],
      [x + ISO_EDGE_LABEL.HALF_WIDTH, y + ISO_EDGE_LABEL.DROP],
    ],
  };
}
