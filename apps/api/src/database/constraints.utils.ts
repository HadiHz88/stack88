// Drizzle wraps the driver's error, so the constraint Postgres names sits on a cause.
export function violatedConstraint(error: unknown): string | undefined {
  if (!(error instanceof Error)) {
    return undefined;
  }

  return 'constraint' in error && typeof error.constraint === 'string'
    ? error.constraint
    : violatedConstraint(error.cause);
}
