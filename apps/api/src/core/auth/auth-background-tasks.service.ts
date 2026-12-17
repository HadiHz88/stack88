import { Injectable, type OnApplicationShutdown } from '@nestjs/common';

// Holds what better-auth hands off after answering, such as its emails, so a reply never waits
// for the mail server and a shutdown still delivers what was queued.
@Injectable()
export class AuthBackgroundTasksService implements OnApplicationShutdown {
  private readonly pending = new Set<Promise<unknown>>();

  run(task: Promise<unknown>): void {
    this.pending.add(task);
    void this.forgetOnceDone(task);
  }

  // A task can queue another, as the sign-up email does from inside its own.
  async settled(): Promise<void> {
    while (this.pending.size > 0) {
      await Promise.allSettled(this.pending);
    }
  }

  onApplicationShutdown(): Promise<void> {
    return this.settled();
  }

  private async forgetOnceDone(task: Promise<unknown>): Promise<void> {
    await Promise.allSettled([task]);
    this.pending.delete(task);
  }
}
