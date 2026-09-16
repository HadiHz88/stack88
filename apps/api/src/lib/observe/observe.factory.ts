import type { DynamicModule, NestApplicationOptions } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';

import { env } from '../../config/env.js';

const credentials =
  env.OBSERVE_APP_KEY !== undefined && env.OBSERVE_APP_SECRET !== undefined
    ? { appKey: env.OBSERVE_APP_KEY, appSecret: env.OBSERVE_APP_SECRET }
    : undefined;

const { ObserveModule, ObserveInstrument } = createObserveModule({
  sourceContext: { sourceMaps: true },
});

export const observeImports: DynamicModule[] = credentials
  ? [ObserveModule.forRoot({ ...credentials, serviceId: 'monostack-kit-api' })]
  : [];

export const observeInstrument: NestApplicationOptions['instrument'] = credentials
  ? ObserveInstrument
  : undefined;
