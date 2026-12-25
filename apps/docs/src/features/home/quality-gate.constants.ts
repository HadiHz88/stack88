import type { CheckStep, GateScenario } from '~/features/home/home.types';

export const CHECK_COMMAND = 'pnpm check';

export const CHECK_STEPS = [
  { script: 'format:check', note: 'home:gate.steps.format' },
  { script: 'lint', note: 'home:gate.steps.lint' },
  { script: 'build', note: 'home:gate.steps.build' },
  { script: 'typecheck', note: 'home:gate.steps.typecheck' },
  { script: 'test', note: 'home:gate.steps.test' },
  { script: 'knip', note: 'home:gate.steps.knip' },
  { script: 'depcruise', note: 'home:gate.steps.depcruise' },
] as const satisfies readonly CheckStep[];

export const CLEAN_SCENARIO_ID = 'clean';

// `output` quotes the rule each tool names when it stops the run.
export const GATE_SCENARIOS = [
  { id: CLEAN_SCENARIO_ID, label: 'home:gate.try.clean' },
  {
    id: 'await',
    label: 'home:gate.try.lint',
    snippet: 'saveNote(note);',
    stopsAt: 'lint',
    output: 'no-floating-promises: Promises must be awaited',
  },
  {
    id: 'export',
    label: 'home:gate.try.knip',
    snippet: 'export const formatNote',
    stopsAt: 'knip',
    output: 'Unused exports (1): formatNote',
  },
  {
    id: 'import',
    label: 'home:gate.try.depcruise',
    snippet: "from '$/features/users/…'",
    stopsAt: 'depcruise',
    output: 'error no-cross-feature-imports',
  },
] as const satisfies readonly GateScenario[];
