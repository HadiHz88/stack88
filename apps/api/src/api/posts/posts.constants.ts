export const POST_RELATIONS = {
  author: { columns: { id: true, name: true, image: true } },
  categories: { columns: { id: true, name: true, slug: true }, orderBy: { name: 'asc' } },
} as const;
