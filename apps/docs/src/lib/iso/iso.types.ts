import type { ISO_KINDS, ISO_TONES } from './iso.constants';

export type IsoKind = (typeof ISO_KINDS)[number];
export type IsoTone = (typeof ISO_TONES)[number];

export type IsoPoint = readonly [x: number, y: number];
export type IsoAnchor = readonly [x: number, y: number, z: number];
export type IsoOutlinePoint = readonly [x: number, y: number, angle: number];
export type IsoBounds = { x0: number; y0: number; x1: number; y1: number };
export type IsoViewBox = readonly [x: number, y: number, width: number, height: number];

export type IsoLabel = { svg: string; pts: IsoPoint[] };
export type IsoShape = IsoLabel & { depth: number; top: IsoPoint };
export type IsoBoxShape = IsoShape & { bounds: IsoBounds; z: number };

export type IsoBoxOptions = {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  r?: number;
  kind: IsoKind;
  label?: string;
  glow?: number;
  glowTone?: IsoTone;
};

export type IsoBoxGeometry = {
  ground: IsoOutlinePoint[];
  top: IsoPoint[];
  silhouette: IsoPoint[];
  bounds: IsoBounds;
  r: number;
  z: number;
  h: number;
};

export type IsoPuckOptions = {
  x: number;
  y: number;
  z?: number;
  r: number;
  h: number;
  kind: IsoKind;
  label?: string;
  glow?: number;
  glowTone?: IsoTone;
  bands?: number;
};

export type IsoPuckGeometry = {
  cx: number;
  top: number;
  bottom: number;
  rx: number;
  ry: number;
};

export type IsoPersonOptions = {
  x: number;
  y: number;
  z?: number;
  kind: IsoKind;
};

export type IsoCableOptions = {
  width?: number;
  tone?: IsoTone;
  halo?: boolean;
};

export type IsoPacketOptions = {
  radius?: number;
  tone?: IsoTone;
  reverse?: boolean;
};

export type IsoSceneLayers = {
  floor: IsoLabel[];
  links: string[];
  packets: string[];
  objects: IsoShape[];
  over: IsoLabel[];
};

export type IsoFrameHandler = (elapsed: number, reduced: boolean) => boolean;

export type IsoPlayer = {
  readonly paused: boolean;
  restart: () => void;
  toggle: () => boolean;
  setVisible: (visible: boolean) => void;
};
