import { getEntry } from 'astro:content';

import { CHANGELOG_ENTRY_ID } from './changelog.constants';

export const getChangelog = () => getEntry('changelog', CHANGELOG_ENTRY_ID);
