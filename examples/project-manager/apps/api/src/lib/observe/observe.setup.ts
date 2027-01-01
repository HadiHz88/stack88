import type { DynamicModule, NestApplicationOptions } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';

import { env } from '../../config/env.js';
import { OBSERVE_SERVICE_ID } from './observe.constants.js';

const { OBSERVE_APP_KEY: appKey, OBSERVE_APP_SECRET: appSecret } = env;

const observe =
  appKey !== undefined && appSecret !== undefined
    ? { appKey, appSecret, ...createObserveModule({ sourceContext: { sourceMaps: true } }) }
    : undefined;

export const observeImports: DynamicModule[] = observe
  ? [
      observe.ObserveModule.forRoot({
        appKey: observe.appKey,
        appSecret: observe.appSecret,
        serviceId: OBSERVE_SERVICE_ID,
      }),
    ]
  : [];

export const observeInstrument: NestApplicationOptions['instrument'] = observe?.ObserveInstrument;
