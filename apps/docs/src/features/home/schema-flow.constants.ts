import type { SchemaConsumer } from '~/features/home/home.types';

export const SCHEMA_DEMO_FILE = 'packages/schemas/src/note.schema.ts';

export const CONTRACT_DEMO_PATH = 'packages/contracts';

export const CONTRACT_DEMO_ENDPOINTS = [
  { method: 'GET', path: '/v1/notes' },
  { method: 'POST', path: '/v1/notes' },
  { method: 'PATCH', path: '/v1/notes/:id' },
] as const;

export const SCHEMA_CONSUMERS = [
  {
    path: 'apps/api',
    note: 'home:contracts.api',
    icon: 'nestjs',
    code: { before: 'slugify(note.', after: ')' },
  },
  {
    path: 'apps/web',
    note: 'home:contracts.web',
    icon: 'react',
    code: { before: '<h2>{note.', after: '}</h2>' },
  },
  {
    path: 'apps/mobile',
    note: 'home:contracts.mobile',
    icon: 'expo',
    code: { before: '<Text>{note.', after: '}</Text>' },
  },
] as const satisfies readonly SchemaConsumer[];

/*
 * The beams between the three columns, drawn at one unit per pixel of a 27.5rem stage. The first
 * leaves the schema at its `title` line; the last three end at the middle of each app's card.
 */
export const SCHEMA_BEAMS = {
  toContract: { width: 64, height: 440, paths: ['M0 112C40 112 24 220 64 220'] },
  toApps: {
    width: 80,
    height: 440,
    paths: [
      'M0 220C48 220 32 68 80 68',
      'M0 220C27 220 53 220 80 220',
      'M0 220C48 220 32 372 80 372',
    ],
  },
} as const;
