
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

import { UsersModule } from '../users/users.module';
import { RestaurantRepositoryModule } from '../modules/restaurants/restaurant-repository.module';
import { TriageModule } from '../triage/triage.module';

import { MAILER_SERVICE } from '../mailer/mailer.service';
import { ConsoleMailerService } from '../mailer/console-mailer.service';
import { NotificationsService } from './notifications.service';
import { NotificationsProcessor } from './notifications.processor';
import { OrphanSweepScheduler } from './orphan-sweep.scheduler';

@Module({
  imports: [
    UsersModule,
    RestaurantRepositoryModule,
    TriageModule,
    BullModule.registerQueue({
      name: 'notifications',
    }),
  ],
  providers: [
    NotificationsService,
    NotificationsProcessor,
    OrphanSweepScheduler,
    {
      provide: MAILER_SERVICE,
      useClass: ConsoleMailerService,
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
