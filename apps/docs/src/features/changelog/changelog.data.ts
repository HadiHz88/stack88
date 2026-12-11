import { getEntry } from 'astro:content';

import { CHANGELOG_ENTRY_ID } from './changelog.constants';
import type { Release } from './changelog.types';
import { parseChangelog } from './changelog.utils';

export const getChangelog = () => getEntry('changelog', CHANGELOG_ENTRY_ID);

export async function getLatestRelease(): Promise<Release | undefined> {
  const changelog = await getChangelog();
  return parseChangelog(changelog?.body ?? '').at(0);
}
