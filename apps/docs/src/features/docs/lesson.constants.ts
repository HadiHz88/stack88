export const LESSON_CALLOUT_KINDS = ['tip', 'note', 'warn'] as const;

// What a step did to the scene: added, changed, removed.
export const LESSON_CHANGE_SIGNS = ['+', '~', '-'] as const;

export const LESSON_CYCLE_MS = 3600;

// Shapes new to a step drop in from above while they fade in.
export const LESSON_ENTER_MS = 520;
export const LESSON_ENTER_DROP = 14;

// The camera closes in on what a step shows, up to this many times the whole view.
export const LESSON_CAMERA_MS = 700;
export const LESSON_MAX_ZOOM = 1.7;

export const LESSON_IDLE_STATE = { glow: 0, dim: false } as const;
export const LESSON_DIM_OPACITY = 0.38;
export const LESSON_PILL_GAP = 14;
export const LESSON_STILL_GLOW = 0.7;

export const LESSON_LINK_WIDTH = 3;
export const LESSON_PACKET_STAGGER = 0.14;

// A blocked packet travels this far along its link, turns red and falls back.
export const LESSON_BLOCK_REACH = 0.5;
export const LESSON_BLOCK_GLYPH = '✕';

export const LESSON_STEP_KEYS = { ArrowLeft: -1, ArrowRight: 1 } as const;
