export const TEMPLATE_REPOSITORY = 'github:HadiHz88/stack88';

// Never part of a new project, so not worth fetching.
export const SKIPPED_PATHS = ['tooling/create/', 'examples/'] as const;

export const GIT_LIST_MAX_BUFFER = 64 * 1024 * 1024;
