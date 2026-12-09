import { z } from 'astro/zod';

import { ISO_KINDS, ISO_TONES } from '~/lib/iso/iso.constants';

import {
  LESSON_CALLOUT_KINDS,
  LESSON_CHANGE_SIGNS,
  LESSON_CYCLE_MS,
  LESSON_LINK_WIDTH,
} from './lesson.constants';

const point = z.tuple([z.number(), z.number()]);
const size = z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]);
const fraction = z.number().min(0).max(1);
// A stretch of the step's cycle, as fractions of it.
const span = z.tuple([fraction, fraction]).refine(([from, to]) => from < to);
const kind = z.enum(ISO_KINDS);
const tone = z.enum(ISO_TONES);

const placed = { id: z.string(), at: point, z: z.number().default(0), kind };

const entitySchema = z.discriminatedUnion('shape', [
  z.object({ ...placed, shape: z.literal('box'), size, label: z.string().optional() }),
  z.object({ ...placed, shape: z.literal('slab'), size, edge: z.string().optional() }),
  z.object({
    ...placed,
    shape: z.literal('puck'),
    radius: z.number().positive(),
    height: z.number().positive(),
    bands: z.number().int().min(0).default(0),
    label: z.string().optional(),
  }),
  z.object({ ...placed, shape: z.literal('crowd'), spots: z.array(point).min(1) }),
]);

const linkSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  width: z.number().positive().default(LESSON_LINK_WIDTH),
});

const stepSchema = z.object({
  short: z.string(),
  title: z.string(),
  body: z.array(z.string()).min(1),
  callout: z.object({ kind: z.enum(LESSON_CALLOUT_KINDS), text: z.string() }).optional(),
  changes: z.array(z.tuple([z.enum(LESSON_CHANGE_SIGNS), z.string()])).default([]),
  cycle: z.number().positive().default(LESSON_CYCLE_MS),
  show: z.array(z.string()).min(1),
  links: z.array(z.object({ id: z.string(), tone: tone.default('idle') })).default([]),
  flows: z
    .array(
      z.object({
        link: z.string(),
        during: span,
        tone: tone.default('signal'),
        reverse: z.boolean().default(false),
        blocked: z.boolean().default(false),
        count: z.number().int().positive().default(1),
      }),
    )
    .default([]),
  marks: z
    .array(
      z.object({
        on: z.string(),
        during: span.default([0, 1]),
        pill: z.string().optional(),
        tone: tone.optional(),
        kind: kind.optional(),
        glow: z.boolean().default(false),
        dim: z.boolean().default(false),
      }),
    )
    .default([]),
});

export const lessonSchema = z
  .object({
    title: z.string(),
    caption: z.string(),
    entities: z.array(entitySchema).min(1),
    links: z.array(linkSchema).default([]),
    steps: z.array(stepSchema).min(1),
  })
  .superRefine((lesson, context) => {
    const entities = new Set(lesson.entities.map((entity) => entity.id));
    const ends = new Map(lesson.links.map((link) => [link.id, [link.from, link.to] as const]));
    const report = (message: string) => {
      context.addIssue({ code: 'custom', message });
    };

    for (const [id, [from, to]] of ends) {
      if (!entities.has(from) || !entities.has(to)) {
        report(`Link "${id}" joins an entity that does not exist.`);
      }
    }
    for (const step of lesson.steps) {
      const shown = new Set(step.show);
      const drawn = new Set(step.links.map((link) => link.id));
      const strays = [
        ...step.show.filter((id) => !entities.has(id)),
        ...step.marks.map((mark) => mark.on).filter((id) => !shown.has(id)),
        ...step.links
          .flatMap((link) => ends.get(link.id) ?? [link.id])
          .filter((id) => !shown.has(id)),
        ...step.flows.map((flow) => flow.link).filter((id) => !drawn.has(id)),
      ];
      if (strays.length > 0) {
        report(`Step "${step.short}" refers to what it does not show: ${strays.join(', ')}.`);
      }
    }
  });
