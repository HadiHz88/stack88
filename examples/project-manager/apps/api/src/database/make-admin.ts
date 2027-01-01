import { existsSync } from 'node:fs';
import { z } from 'zod';

import { createDrizzleDb } from './drizzle.factory.js';
import { makeAdmin } from './make-admin.utils.js';

if (process.env['NODE_ENV'] !== 'production' && existsSync('.env')) {
  process.loadEnvFile();
}

const inputSchema = z.object({
  DATABASE_URL: z.string({ error: 'DATABASE_URL is required' }).min(1, {
    error: 'DATABASE_URL is required',
  }),
  email: z.email({ error: 'Pass the email of an account that has signed up: you@example.com' }),
});

async function run(): Promise<void> {
  const input = inputSchema.safeParse({ ...process.env, email: process.argv[2] });
  if (!input.success) {
    throw new Error(input.error.issues.map((issue) => issue.message).join('\n'));
  }

  const { DATABASE_URL, email } = input.data;
  const db = createDrizzleDb({ url: DATABASE_URL });

  try {
    const user = await makeAdmin(db, email);
    if (!user) {
      throw new Error(`No account uses ${email}. Sign up with it first, then run this again.`);
    }

    console.log(`${user.name} (${user.email}) is an admin. Sign out and back in to see it.`);
    if (!user.emailVerified) {
      console.warn('This address was never verified, so make sure the account is yours.');
    }
  } finally {
    await db.$client.end();
  }
}

try {
  await run();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error);
  // A failed query only says which SQL it was; the reason, such as a refused connection, is its cause.
  if (error instanceof Error && error.cause !== undefined) {
    console.error(error.cause);
  }
  process.exit(1);
}
