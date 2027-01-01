import { describe, expect, it } from 'vitest';

import { foldCatalogs, foldPluralKeys } from './i18n.utils.js';

describe('foldPluralKeys', () => {
  it('folds i18next plural siblings into one @nestjs/i18n plural leaf', () => {
    expect(
      foldPluralKeys({
        admin: { selected_one: '{count} selected', selected_other: '{count} selected' },
        title: 'Users',
      }),
    ).toEqual({
      admin: { selected: { one: '{count} selected', other: '{count} selected' } },
      title: 'Users',
    });
  });

  it('keeps every Arabic form and leaves keys that only contain an underscore alone', () => {
    expect(
      foldPluralKeys({
        not_multiple_of: 'x',
        max_items_zero: '0',
        max_items_one: '1',
        max_items_two: '2',
        max_items_few: '3',
        max_items_many: '11',
        max_items_other: '100',
      }),
    ).toEqual({
      not_multiple_of: 'x',
      max_items: { zero: '0', one: '1', two: '2', few: '3', many: '11', other: '100' },
    });
  });

  it('folds every locale of a catalog set', () => {
    expect(foldCatalogs({ en: { a_one: 'one', a_other: 'many' } })).toEqual({
      en: { a: { one: 'one', other: 'many' } },
    });
  });
});
