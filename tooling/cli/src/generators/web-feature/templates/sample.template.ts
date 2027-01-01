import type { DomainNames } from '../../../naming/naming.types.js';

export function sampleTemplate({ entity }: DomainNames): string {
  return `const SAMPLE: ${entity.pascal} = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Example',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};`;
}
