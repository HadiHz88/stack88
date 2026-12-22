export const PURGE_DEAD_LETTERS_JOB = 'outbox:purge-dead-letters';

// Long enough to look into a failure and requeue it; they hold personal data, so not for ever.
export const DEAD_LETTERS_KEPT_FOR_MS = 30 * 24 * 60 * 60 * 1000;
