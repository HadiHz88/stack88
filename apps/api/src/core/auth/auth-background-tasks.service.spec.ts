import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { AuthBackgroundTasksService } from './auth-background-tasks.service.js';

describe('AuthBackgroundTasksService', () => {
  let tasks: AuthBackgroundTasksService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [AuthBackgroundTasksService],
    }).compile();
    tasks = moduleRef.get(AuthBackgroundTasksService);
  });

  it('holds a shutdown until every queued task is done, the ones they queue included', async () => {
    const done: string[] = [];
    const nested = async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      done.push('nested');
    };
    const outer = async () => {
      await Promise.resolve();
      tasks.run(nested());
      done.push('outer');
    };
    tasks.run(outer());

    await tasks.onApplicationShutdown();

    expect(done).toEqual(['outer', 'nested']);
  });

  it('lets a failed task go without failing the shutdown', async () => {
    tasks.run(Promise.reject(new Error('mail server down')));

    await expect(tasks.onApplicationShutdown()).resolves.toBeUndefined();
  });
});
