// World units to pixels. World x runs up-right on screen, y runs down-right, z is height.
export const ISO_UNIT = 26;
export const ISO_COS = Math.cos(Math.PI / 6);
export const ISO_SIN = 0.5;

// Each kind needs --iso-<kind>-t1, -t2 (top face) and -s1, -s2 (sides) in src/styles/iso.css.
export const ISO_KINDS = ['slab', 'violet', 'teal', 'amber', 'sky', 'rose'] as const;

// Each tone is one --iso-<tone> colour in src/styles/iso.css.
export const ISO_TONES = ['idle', 'signal', 'return', 'ok', 'bad', 'accent'] as const;

export const ISO_HALF = 0.5;
export const ISO_EASE_OUT_POWER = 3;
export const ISO_EPSILON = 1e-6;

export const ISO_CORNER_SAMPLES = 6;
export const ISO_MIN_RADIUS = 0.001;
export const ISO_QUARTER_TURN = 90;
export const ISO_HALF_TURN = 180;

// Outward angles on a rounded outline: 0 faces +x, 90 faces +y. The +y face is the one on the
// lower right of the screen, and 45 to 225 are the top face's two edges nearest the viewer.
export const ISO_RIGHT_FACE = [45, 135] as const;
export const ISO_FRONT_EDGES = [45, 225] as const;

export const ISO_BOX = {
  RADIUS: 0.45,
  INSET_MAX: 0.16,
  INSET_RATIO: 0.07,
  INSET_MIN_RADIUS: 0.05,
  INSET_LIFT: 0.02,
  SHADOW_DROP: 6,
  SHADOW_HEIGHT_CAP: 1.5,
  SHADOW_PER_UNIT: 2,
  LABEL_SIZE: 12,
  LABEL_BASELINE: 0.35,
  GLOW_OPACITY: 0.6,
} as const;

export const ISO_PUCK = {
  RIM_INSET_X: 2.8,
  RIM_INSET_Y: 1.7,
  TOP_LIFT: 0.9,
  SHADOW_DROP: 6,
  SHADOW_GROW_X: 5,
  SHADOW_GROW_Y: 3,
  GLOW_SCALE: 0.62,
  GLOW_OPACITY: 0.8,
  GLOW_MIN: 0.01,
  SHINE_OFFSET_X: 0.3,
  SHINE_OFFSET_Y: 0.34,
  SHINE_RADIUS_X: 0.36,
  SHINE_RADIUS_Y: 0.26,
  LABEL_BASELINE: 4.5,
  FOOT_MARGIN: 8,
} as const;

export const ISO_PERSON = {
  RADIUS: 0.3,
  HEIGHT: 0.55,
  NECK: 0.42,
  HEAD_SCALE: 0.75,
  SHINE_OFFSET_X: 0.3,
  SHINE_OFFSET_Y: 0.35,
  SHINE_RADIUS: 0.35,
} as const;

export const ISO_CABLE = {
  Z: 0.5,
  WIDTH: 3,
  HALO_GROW: 12,
  OUTLINE_GROW: 2.6,
  TUBE_RATIO: 0.3,
  TUBE_MIN: 0.8,
  TUBE_LIFT: 0.18,
} as const;

export const ISO_PACKET = {
  RADIUS: 4,
  INSET: 0.14,
  FADE: 0.12,
} as const;

export const ISO_PILL = {
  CHAR_WIDTH: 6.9,
  PADDING: 18,
  HALF_HEIGHT: 11,
  MARGIN: 12,
  BASELINE: 4,
} as const;

export const ISO_BADGE = {
  RADIUS: 9,
  BASELINE: 4.2,
} as const;

export const ISO_EDGE_LABEL = {
  OFFSET: 16,
  ROTATION: 30,
  HALF_WIDTH: 60,
  DROP: 18,
} as const;

// Top faces shade along a diagonal, box sides top to bottom, and cylinders left (lit) to right.
export const ISO_GRADIENT = {
  TOP_END: [0.35, 1],
  SIDE_END: [0, 1],
  CYLINDER_END: [1, 0],
  CYLINDER_LIT: 0.4,
} as const;

export const ISO_SCENE_PADDING = 22;
