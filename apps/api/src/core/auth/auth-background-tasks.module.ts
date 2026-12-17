import { Module } from '@nestjs/common';

import { AuthBackgroundTasksService } from './auth-background-tasks.service.js';

@Module({
  providers: [AuthBackgroundTasksService],
  exports: [AuthBackgroundTasksService],
})
export class AuthBackgroundTasksModule {}
