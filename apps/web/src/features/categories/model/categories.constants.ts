export const CATEGORIES_QUERY_KEYS = {
  LIST: ['categories', 'list'] as const,
} as const;

export const CATEGORY_VALIDATION_KEYS = {
  NAME_MIN: 'categories.form.nameMin',
  NAME_MAX: 'categories.form.nameMax',
  NAME_LETTERS: 'categories.form.nameLetters',
} as const;
