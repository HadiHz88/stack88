---
title: 'Scheduled jobs'
description: 'Run code on a clock inside the API, once across all instances, and test it without waiting.'
section: 'Features'
order: 4
---

Some work happens on a clock rather than on a request: cleaning up files, sending a digest,
publishing something at nine. `@nestjs/schedule` runs it inside the API process, so there is no
separate worker to deploy.

The hard part is the second instance. Run two copies of the API and both fire at the same second.
A lock in Postgres takes care of that.

## A job

A job lives with its domain, in a file named `<name>.job.ts`. This one deletes uploaded profile
images that nobody saved:

```ts title="apps/api/src/api/users/images/user-images.job.ts"
@Injectable()
export class UserImagesJob {
  constructor(private readonly userImages: UserImagesService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM, {
    name: DELETE_UNUSED_USER_IMAGES_JOB,
    timeZone: 'UTC',
    waitForCompletion: true,
  })
  @OnOneInstance({ key: DELETE_UNUSED_USER_IMAGES_JOB })
  async deleteUnused(): Promise<void> {
    const uploadedBefore = new Date(Date.now() - IMAGE_UNUSED_AFTER_MS);
    await this.userImages.deleteUnused(uploadedBefore);
  }
}
```

Add the class to the `providers` of its module and it runs.

| Part                | What it does                                                                   |
| ------------------- | ------------------------------------------------------------------------------ |
| `name`              | how a test or the `SchedulerRegistry` finds the job                            |
| `timeZone`          | the clock it follows, whatever the server is set to                            |
| `waitForCompletion` | skips a run while the last one is still going, and lets a shutdown wait for it |
| `@OnOneInstance`    | one instance runs the job and the others skip it                               |

## One instance at a time

`@OnOneInstance` comes from `@nestjs/locks`. The first instance to reach the job takes a lease in
the `locks` table and keeps it while it is alive. If that instance dies, its lease runs out after
30 seconds and the next run goes to another one.

Always pass a `key`. The default is made from the class and method names, so renaming either would
let the old and the new version both run during a deploy.

A job that is one cheap SQL statement can do without the lock, as long as running it twice changes
nothing.

## Write it to be run again

- **Running twice must do no harm.** An instance that loses the database mid-run can lose its lease
  too, and another may start.
- **Look for what is due, not for what happened since last time.** Nothing is queued: if the API was
  down at three, that run is gone. "Delete every upload older than a day" catches up by itself on
  the next run. "Delete yesterday's uploads" does not.
- **A failed run is logged, not retried.** The next tick is the retry.

## Test it without a clock

Tests stop every job, so none starts halfway through a test. Run one by its name:

```ts title="apps/api/src/api/users/images/user-images.e2e.spec.ts"
const tick = () =>
  api.app.get(SchedulerRegistry).getCronJob(DELETE_UNUSED_USER_IMAGES_JOB).fireOnTick();

await tick();
expect(await storage.exists(abandoned)).toBe(true);
```

The test then moves the date a day ahead with `vi.useFakeTimers`, ticks again, and checks that the
abandoned file is gone and the saved one is not.

## Jobs that ship with the API

| Job                         | When             | What it does                                |
| --------------------------- | ---------------- | ------------------------------------------- |
| `user-images:delete-unused` | 03:00 UTC, daily | deletes profile images nobody saved         |
| `outbox:purge-dead-letters` | 04:00 UTC, daily | deletes emails that failed over 30 days ago |

The posts example adds two more: one publishes scheduled posts every minute, and one deletes unused
cover images. [Anatomy of a feature](/docs/feature-anatomy/) explains the first.

## When this is not enough

Jobs share the process with your requests. A long calculation blocks both, so it belongs in a worker
of its own. Work that must happen once per event, such as an email after a purchase, is not a job
either. The outbox that emails already go through, `@nestjs/outbox`, saves it in Postgres, retries
it, and picks it up again after a restart.
