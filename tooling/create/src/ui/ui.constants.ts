export const ACCENT_COLOR = '#a78bfa';

export const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'] as const;

export const SPINNER_INTERVAL_MS = 80;

export const PROGRESS_BAR_WIDTH = 28;

export const GIT_OUTCOMES = {
  committed: 'Initialized git and committed the starting point.',
  initialized: 'Initialized git. Set user.name and user.email, then make the first commit.',
  'stale-lockfile':
    'Initialized git without a commit: pnpm could not update the lockfile. Run pnpm install, then make the first commit.',
  'existing-repository': 'Left the existing git repository alone.',
} as const;

export const PERCENT_WIDTH = '100%'.length;

export const MS_PER_SECOND = 1000;

export const SECONDS_PER_MINUTE = 60;
