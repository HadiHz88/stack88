export const GIT_OUTCOMES = {
  committed: 'Initialized git and committed the starting point.',
  initialized: 'Initialized git. Set user.name and user.email, then make the first commit.',
  'existing-repository': 'Left the existing git repository alone.',
} as const;
