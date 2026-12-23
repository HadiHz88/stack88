import { defineRelations } from 'drizzle-orm';

import { authRelations } from './schema/auth.js';
import * as schema from './schema/index.js';
import { postRelations } from './schema/posts.js';

export const relations = { ...defineRelations(schema), ...authRelations, ...postRelations };
