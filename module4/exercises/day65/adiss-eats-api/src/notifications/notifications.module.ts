import { Module } from '@nestjs/common';

import { UsersModule } from '../users/users.module';
import { RestaurantRepositoryModule } from '../modules/restaurants/restaurant-repository.module';

import { MAILER_SERVICE } from '../mailer/mailer.service';
import { ConsoleMailerService } from '../mailer/console-mailer.service';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [UsersModule, RestaurantRepositoryModule],
  providers: [
    NotificationsService,
    {
      provide: MAILER_SERVICE,
      useClass: ConsoleMailerService,
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
