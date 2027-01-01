import type { ApiDomainNames } from '../api-domain.types.js';

export function ownedTableTemplate({ domain }: ApiDomainNames): string {
  return `import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';
import { users } from './users.js';

export const ${domain.camel} = pgTable(
  '${domain.snake}',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    ...timestamps(),
  },
  (table) => [index('${domain.snake}_user_id_idx').on(table.userId)],
);
`;
}
