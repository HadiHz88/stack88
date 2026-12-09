import { describe, expect, it } from 'vitest';

import { lessonSchema } from './lesson.schema';

const entities = [
  { id: 'web', shape: 'box', at: [0, 0], size: [2, 2, 1], kind: 'sky', label: 'web' },
  { id: 'api', shape: 'box', at: [5, 0], size: [2, 2, 1], kind: 'sky', label: 'api' },
];
const links = [{ id: 'web-api', from: 'web', to: 'api' }];

function lessonWith(step: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  return {
    title: 'A lesson',
    caption: 'Two boxes and a cable.',
    entities,
    links,
    steps: [{ short: 'One', title: 'One', body: ['Text.'], ...step }],
    ...extra,
  };
}

describe('lessonSchema', () => {
  it('fills in the defaults a step may leave out', () => {
    const lesson = lessonSchema.parse(
      lessonWith({
        show: ['web', 'api'],
        links: [{ id: 'web-api' }],
        flows: [{ link: 'web-api', during: [0, 0.5] }],
      }),
    );

    expect(lesson.steps[0]).toMatchObject({
      changes: [],
      marks: [],
      links: [{ id: 'web-api', tone: 'idle' }],
      flows: [{ tone: 'signal', reverse: false, blocked: false, count: 1 }],
    });
  });

  it.each([
    ['shows an entity that does not exist', { show: ['web', 'mobile'] }],
    ['marks an entity it does not show', { show: ['web'], marks: [{ on: 'api', glow: true }] }],
    ['draws a link whose end it does not show', { show: ['web'], links: [{ id: 'web-api' }] }],
    [
      'sends a flow along a link it does not draw',
      { show: ['web', 'api'], flows: [{ link: 'web-api', during: [0, 1] }] },
    ],
    [
      'times a flow backwards',
      {
        show: ['web', 'api'],
        links: [{ id: 'web-api' }],
        flows: [{ link: 'web-api', during: [0.6, 0.2] }],
      },
    ],
  ])('rejects a step that %s', (_name, step) => {
    expect(lessonSchema.safeParse(lessonWith(step)).success).toBe(false);
  });

  it('rejects a link to an entity that does not exist', () => {
    const lesson = lessonWith(
      { show: ['web'] },
      { links: [{ id: 'web-db', from: 'web', to: 'db' }] },
    );

    expect(lessonSchema.safeParse(lesson).success).toBe(false);
  });
});
