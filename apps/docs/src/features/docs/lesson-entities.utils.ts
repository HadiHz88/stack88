import { isoBox } from '~/lib/iso/iso-box.utils';
import { isoEdgeLabel, isoPill } from '~/lib/iso/iso-label.utils';
import { clamp01, easeOut, fmt, windowPhase } from '~/lib/iso/iso-math.utils';
import { isoPerson, isoPuck } from '~/lib/iso/iso-puck.utils';
import type { IsoLabel, IsoPoint, IsoSceneLayers, IsoShape } from '~/lib/iso/iso.types';

import {
  LESSON_DIM_OPACITY,
  LESSON_ENTER_DROP,
  LESSON_ENTER_MS,
  LESSON_IDLE_STATE,
  LESSON_PILL_GAP,
  LESSON_STILL_GLOW,
} from './lesson.constants';
import type {
  Lesson,
  LessonEntity,
  LessonEntityState,
  LessonMark,
  LessonMoment,
  LessonPresence,
} from './lesson.types';

function applyMark(state: LessonEntityState, mark: LessonMark, pulse: number): LessonEntityState {
  // A pill brings its own tone, so a later plain pill does not inherit an earlier verdict's colour.
  const label =
    mark.pill === undefined
      ? { pill: state.pill, tone: mark.tone ?? state.tone }
      : { pill: mark.pill, tone: mark.tone };
  return {
    ...label,
    kind: mark.kind ?? state.kind,
    glow: mark.glow ? pulse : state.glow,
    dim: mark.dim || state.dim,
  };
}

// Marks apply in order and a later one wins. A still frame applies them all: the step's end state.
function entityStates({ step, t, still }: LessonMoment): Map<string, LessonEntityState> {
  const states = new Map<string, LessonEntityState>();
  for (const mark of step.marks) {
    const phase = still ? 1 : windowPhase(t, mark.during[0], mark.during[1]);
    if (phase !== undefined) {
      const pulse = still ? LESSON_STILL_GLOW : Math.sin(phase * Math.PI);
      states.set(mark.on, applyMark(states.get(mark.on) ?? LESSON_IDLE_STATE, mark, pulse));
    }
  }
  return states;
}

function entityShapes(entity: LessonEntity, state: LessonEntityState): IsoShape[] {
  const [x, y] = entity.at;
  const look = { x, y, z: entity.z, kind: state.kind ?? entity.kind };
  const light = { glow: state.glow, glowTone: state.tone };
  if (entity.shape === 'crowd') {
    return entity.spots.map(([dx, dy]) => isoPerson({ ...look, x: x + dx, y: y + dy }));
  }
  if (entity.shape === 'puck') {
    const { radius: r, height: h, bands, label } = entity;
    return [isoPuck({ ...look, ...light, r, h, bands, label })];
  }
  const [w, d, h] = entity.size;
  const label = entity.shape === 'box' ? entity.label : undefined;
  return [isoBox({ ...look, ...light, w, d, h, label })];
}

function presence(id: string, state: LessonEntityState, moment: LessonMoment): LessonPresence {
  const entering = !moment.still && moment.entered.has(id);
  const arrived = entering ? clamp01(moment.elapsed / LESSON_ENTER_MS) : 1;
  return {
    opacity: (state.dim ? LESSON_DIM_OPACITY : 1) * arrived,
    lift: (1 - easeOut(arrived)) * LESSON_ENTER_DROP,
  };
}

function present<Item extends IsoLabel>(item: Item, { opacity, lift }: LessonPresence): Item {
  if (opacity >= 1 && lift <= 0) {
    return item;
  }
  return {
    ...item,
    svg: `<g opacity="${opacity.toFixed(2)}" transform="translate(0 ${fmt(-lift)})">${item.svg}</g>`,
  };
}

function pillSpot(shapes: readonly IsoShape[]): IsoPoint {
  const tops = shapes.map((shape) => shape.top);
  const x = tops.reduce((sum, top) => sum + top[0], 0) / tops.length;
  return [x, Math.min(...tops.map((top) => top[1])) - LESSON_PILL_GAP];
}

function entityLabels(
  entity: LessonEntity,
  state: LessonEntityState,
  shapes: readonly IsoShape[],
): IsoLabel[] {
  const labels: IsoLabel[] = [];
  if (entity.shape === 'slab' && entity.edge !== undefined) {
    const [x, y] = entity.at;
    const [w, d] = entity.size;
    const bounds = { x0: x - w / 2, y0: y - d / 2, x1: x + w / 2, y1: y + d / 2 };
    labels.push(isoEdgeLabel({ bounds, z: entity.z }, entity.edge));
  }
  if (state.pill !== undefined) {
    labels.push(isoPill(pillSpot(shapes), state.pill, state.tone));
  }
  return labels;
}

// Slabs are floor: they sit under the cables. Everything else stands on it, sorted by depth.
export function lessonEntities(
  lesson: Lesson,
  moment: LessonMoment,
): Pick<IsoSceneLayers, 'floor' | 'objects' | 'over'> {
  const states = entityStates(moment);
  const floor: IsoLabel[] = [];
  const objects: IsoShape[] = [];
  const over: IsoLabel[] = [];

  for (const entity of lesson.entities) {
    if (moment.step.show.includes(entity.id)) {
      const state = states.get(entity.id) ?? LESSON_IDLE_STATE;
      const look = presence(entity.id, state, moment);
      const shapes = entityShapes(entity, state);
      const labels = entityLabels(entity, state, shapes).map((label) => present(label, look));
      const drawn = shapes.map((shape) => present(shape, look));
      if (entity.shape === 'slab') {
        floor.push(...drawn, ...labels);
      } else {
        objects.push(...drawn);
        over.push(...labels);
      }
    }
  }
  return { floor, objects, over };
}
