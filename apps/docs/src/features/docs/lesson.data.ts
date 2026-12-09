import { getEntry, type ReferenceDataEntry } from 'astro:content';

export async function getLesson(reference: ReferenceDataEntry<'lessons'>) {
  const entry = await getEntry(reference);
  return entry.data;
}
