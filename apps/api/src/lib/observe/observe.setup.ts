import type { DynamicModule, NestApplicationOptions } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';

import { env } from '../../config/env.js';
import { OBSERVE_SERVICE_ID } from './observe.constants.js';

const credentials =
  env.OBSERVE_APP_KEY !== undefined && env.OBSERVE_APP_SECRET !== undefined
    ? { appKey: env.OBSERVE_APP_KEY, appSecret: env.OBSERVE_APP_SECRET }
    : undefined;

const observe = credentials
  ? createObserveModule({ sourceContext: { sourceMaps: true } })
  : undefined;

export const observeImports: DynamicModule[] =
  credentials && observe
    ? [observe.ObserveModule.forRoot({ ...credentials, serviceId: OBSERVE_SERVICE_ID })]
    : [];

export const observeInstrument: NestApplicationOptions['instrument'] = observe?.ObserveInstrument;
