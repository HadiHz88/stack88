import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

import { LOCALE_SAMPLES } from '~/features/home/locale-samples.constants';
import { CHECK_STEPS, GATE_SCENARIOS } from '~/features/home/quality-gate.constants';

const PLURAL_SAMPLES = Array.from({ length: 201 }, (_, count) => count);

describe('home page samples', () => {
  it('lists the steps `pnpm check` runs, in order', async () => {
    const manifest = await readFile(
      new URL('../../../../../package.json', import.meta.url),
      'utf8',
    );
    const { scripts } = JSON.parse(manifest) as { scripts: { check: string } };

    expect(CHECK_STEPS.map((step) => `pnpm ${step.script}`).join(' && ')).toBe(scripts.check);
  });

  it('stops every mistake at a step of the run', () => {
    const scripts: string[] = CHECK_STEPS.map((step) => step.script);
    const stops = GATE_SCENARIOS.flatMap((scenario) =>
      'stopsAt' in scenario ? [scenario.stopsAt] : [],
    );

    expect(stops.filter((stop) => !scripts.includes(stop))).toEqual([]);
  });

  it('shows every plural form each language uses', () => {
    for (const { locale, plurals } of LOCALE_SAMPLES) {
      const rules = new Intl.PluralRules(locale);
      const forms = new Set(PLURAL_SAMPLES.map((count) => rules.select(count)));

      expect({ locale, forms: plurals.map((plural) => plural.form).toSorted() }).toEqual({
        locale,
        forms: [...forms].toSorted(),
      });
    }
  });
});
