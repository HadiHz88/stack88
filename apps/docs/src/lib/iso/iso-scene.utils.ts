import { fmt, lerp, project, unproject } from './iso-math.utils';
import { ISO_GRADIENT, ISO_KINDS, ISO_SCENE_PADDING } from './iso.constants';
import type { IsoKind, IsoPoint, IsoSceneLayers, IsoViewBox } from './iso.types';

function gradient(
  id: string,
  end: IsoPoint,
  stops: readonly (readonly [number, string])[],
): string {
  const marks = stops.map(
    ([offset, token]) => `<stop offset="${offset}" style="stop-color:var(${token})"/>`,
  );
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${end[0]}" y2="${end[1]}">${marks.join('')}</linearGradient>`;
}

// Stops read the tokens through `style`, so a theme change recolours the shapes with no redraw.
function kindGradients(kind: IsoKind): string {
  const top = [`--iso-${kind}-t1`, `--iso-${kind}-t2`] as const;
  const side = [`--iso-${kind}-s1`, `--iso-${kind}-s2`] as const;
  const lit = [ISO_GRADIENT.CYLINDER_LIT, side[0]] as const;
  return [
    gradient(`iso-${kind}-top`, ISO_GRADIENT.TOP_END, [
      [0, top[0]],
      [1, top[1]],
    ]),
    gradient(`iso-${kind}-side`, ISO_GRADIENT.SIDE_END, [
      [0, side[0]],
      [1, side[1]],
    ]),
    gradient(`iso-${kind}-cyl`, ISO_GRADIENT.CYLINDER_END, [[0, side[0]], lit, [1, side[1]]]),
  ].join('');
}

export function isoDefs(): string {
  return (
    ISO_KINDS.map(kindGradients).join('') +
    `<filter id="iso-blur-lg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>` +
    `<filter id="iso-blur-sm" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>` +
    `<radialGradient id="iso-grid-fade" cx="50%" cy="55%" r="60%"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>`
  );
}

export function fitViewBox(points: readonly IsoPoint[], padding = ISO_SCENE_PADDING): IsoViewBox {
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const x = Math.min(...xs) - padding;
  const y = Math.min(...ys) - padding;
  return [x, y, Math.max(...xs) + padding - x, Math.max(...ys) + padding - y];
}

export function formatViewBox(viewBox: IsoViewBox): string {
  return viewBox.map(fmt).join(' ');
}

export function lerpViewBox(from: IsoViewBox, to: IsoViewBox, t: number): IsoViewBox {
  return [
    lerp(from[0], to[0], t),
    lerp(from[1], to[1], t),
    lerp(from[2], to[2], t),
    lerp(from[3], to[3], t),
  ];
}

// A close-up of `focus` with the proportions of `whole`, so the stage keeps its height while the
// camera moves. It never zooms past `maxZoom` and never leaves the whole view.
export function frameViewBox(focus: IsoViewBox, whole: IsoViewBox, maxZoom: number): IsoViewBox {
  const aspect = whole[2] / whole[3];
  const width = Math.max(focus[2], focus[3] * aspect, whole[2] / maxZoom);
  const height = width / aspect;
  const centred = [focus[0] + (focus[2] - width) / 2, focus[1] + (focus[3] - height) / 2] as const;
  return [
    Math.max(whole[0], Math.min(centred[0], whole[0] + whole[2] - width)),
    Math.max(whole[1], Math.min(centred[1], whole[1] + whole[3] - height)),
    width,
    height,
  ];
}

function gridLines(viewBox: IsoViewBox): string {
  const [x, y, width, height] = viewBox;
  const corners = [
    unproject([x, y]),
    unproject([x + width, y]),
    unproject([x, y + height]),
    unproject([x + width, y + height]),
  ];
  const xs = corners.map((corner) => corner[0]);
  const ys = corners.map((corner) => corner[1]);
  const [x0, x1] = [Math.floor(Math.min(...xs)), Math.ceil(Math.max(...xs))];
  const [y0, y1] = [Math.floor(Math.min(...ys)), Math.ceil(Math.max(...ys))];
  const line = (from: IsoPoint, to: IsoPoint) =>
    `M${fmt(from[0])},${fmt(from[1])}L${fmt(to[0])},${fmt(to[1])}`;

  let path = '';
  for (let column = x0; column <= x1; column++) {
    path += line(project(column, y0), project(column, y1));
  }
  for (let row = y0; row <= y1; row++) {
    path += line(project(x0, row), project(x1, row));
  }
  return path;
}

// The floor: a world-unit grid across the whole view, faded towards its edges.
export function isoGrid(viewBox: IsoViewBox): string {
  const box = `x="${fmt(viewBox[0])}" y="${fmt(viewBox[1])}" width="${fmt(viewBox[2])}" height="${fmt(viewBox[3])}"`;
  return (
    `<mask id="iso-grid-mask" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="url(#iso-grid-fade)"/></mask>` +
    `<path d="${gridLines(viewBox)}" stroke="var(--iso-grid)" stroke-width="1" fill="none" mask="url(#iso-grid-mask)"/>`
  );
}

export function scenePoints(layers: IsoSceneLayers): IsoPoint[] {
  return [...layers.floor, ...layers.objects, ...layers.over].flatMap((item) => item.pts);
}

// Painter's order: floor, cables, packets, then objects from the back of the scene to the front
// (a larger screen y is nearer), then labels over everything.
export function isoScene({ floor, links, packets, objects, over }: IsoSceneLayers): string {
  const sorted = objects.toSorted((a, b) => a.depth - b.depth);
  return [
    ...floor.map((item) => item.svg),
    ...links,
    ...packets,
    ...sorted.map((item) => item.svg),
    ...over.map((item) => item.svg),
  ].join('');
}
