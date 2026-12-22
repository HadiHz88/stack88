import { sql, type SQL } from 'drizzle-orm';

// The database's clock decides when a lock expires, so instances whose clocks differ still agree.
// `now()` would not do: it is the transaction's start, before any wait for the row.
export function fromNow(ms: number): SQL {
  return sql`clock_timestamp() + ${ms}::double precision * interval '1 millisecond'`;
}
