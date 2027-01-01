import { Global, Module } from '@nestjs/common';
import { LocksModule } from '@nestjs/locks';

import { LocksStoreService } from './locks-store.service.js';

@Global()
@Module({
  imports: [LocksModule.forRoot()],
  providers: [LocksStoreService],
  exports: [LocksModule],
})
export class AppLocksModule {}
