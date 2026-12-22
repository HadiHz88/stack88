import { describe, expect, it } from 'vitest';

import { toSlug } from './slug.utils.js';

describe('toSlug', () => {
  it.each([
    ['Hello, World!', 'hello-world'],
    ['  --Drizzle 1.0 --  ', 'drizzle-1-0'],
    ['Déjà vu à Orléans', 'deja-vu-a-orleans'],
    ['مرحبًا بالعالم', 'مرحبًا-بالعالم'],
    ['آخر الأخبار', 'آخر-الأخبار'],
    ['हिन्दी में', 'हिन्दी-में'],
  ])('turns %j into %j', (text, slug) => {
    expect(toSlug(text)).toBe(slug);
  });
});
