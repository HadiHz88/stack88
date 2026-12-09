import { describe, expect, it } from 'vitest';

import {
  isLessonMoving,
  lessonCameras,
  lessonViewBox,
  renderLessonFrame,
} from './lesson-scene.utils';
import { LESSON_BLOCK_GLYPH } from './lesson.constants';
import { lessonSchema } from './lesson.schema';

const lesson = lessonSchema.parse({
  title: 'A lesson',
  caption: 'Three boxes.',
  entities: [
    { id: 'web', shape: 'box', at: [0, 0], size: [2, 2, 1], kind: 'sky', label: 'web' },
    { id: 'api', shape: 'box', at: [5, 0], size: [2, 2, 1], kind: 'sky', label: 'api' },
    { id: 'infra', shape: 'box', at: [5, 9], size: [2, 2, 1], kind: 'amber', label: 'infra' },
  ],
  links: [{ id: 'web-api', from: 'web', to: 'api' }],
  steps: [
    { short: 'Map', title: 'Map', body: ['Text.'], show: ['web', 'api', 'infra'] },
    {
      short: 'Blocked',
      title: 'Blocked',
      body: ['Text.'],
      show: ['web', 'api'],
      links: [{ id: 'web-api' }],
      flows: [{ link: 'web-api', during: [0, 0.6], tone: 'accent', blocked: true }],
      marks: [{ on: 'web', pill: 'no entry' }],
    },
  ],
});

describe('renderLessonFrame', () => {
  it('draws only what the step shows', () => {
    const map = renderLessonFrame(lesson, { step: 0, elapsed: 0, still: true });
    const blocked = renderLessonFrame(lesson, { step: 1, elapsed: 0, still: true });

    expect(map).toContain('>infra<');
    expect(blocked).not.toContain('>infra<');
    expect(blocked).toContain('no entry');
  });

  it('draws the same still frame whatever the clock says', () => {
    const early = renderLessonFrame(lesson, { step: 1, elapsed: 0, still: true });
    const late = renderLessonFrame(lesson, { step: 1, elapsed: 1234, still: true });

    expect(late).toBe(early);
    expect(early).toContain(LESSON_BLOCK_GLYPH);
  });

  it('marks a refused flow only once the dot has been stopped', () => {
    const { cycle } = lesson.steps[1] ?? { cycle: 0 };
    const leaving = renderLessonFrame(lesson, { step: 1, elapsed: cycle * 0.1, still: false });
    const stopped = renderLessonFrame(lesson, { step: 1, elapsed: cycle * 0.8, still: false });

    expect(leaving).not.toContain(LESSON_BLOCK_GLYPH);
    expect(stopped).toContain(LESSON_BLOCK_GLYPH);
  });
});

describe('isLessonMoving', () => {
  it('lets the loop stop once a step with no flow has settled', () => {
    expect(isLessonMoving(lesson, { step: 0, elapsed: 0, still: false })).toBe(true);
    expect(isLessonMoving(lesson, { step: 0, elapsed: 5000, still: false })).toBe(false);
    expect(isLessonMoving(lesson, { step: 1, elapsed: 5000, still: false })).toBe(true);
  });
});

describe('lessonCameras', () => {
  it('closes in on a step that shows less, and never leaves the whole scene', () => {
    const whole = lessonViewBox(lesson);
    const [wholeX, wholeY, wholeWidth] = whole;
    const [map, blocked = whole] = lessonCameras(lesson);
    const [x, y, width] = blocked;

    expect(map).toEqual(whole);
    expect(width).toBeLessThan(wholeWidth);
    expect(x).toBeGreaterThanOrEqual(wholeX);
    expect(y).toBeGreaterThanOrEqual(wholeY);
    expect(x + width).toBeLessThanOrEqual(wholeX + wholeWidth);
  });
});
