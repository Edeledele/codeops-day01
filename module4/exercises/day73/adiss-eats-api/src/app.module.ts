import { SeedModule } from './seed/seed.module';
import { ConfigurationModule } from './config/config.module';
import { config } from './config/configuration';

import {
  MiddlewareConsumer,
  Module,
  NestModule,
} from '@nestjs/common';
import { ImageUploadModule } from './storage/image-upload.module';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/orders.module';
import { DishesModule } from './dishes/dishes.module';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { TriageModule } from './triage/triage.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PerformanceModule } from './performance/performance.module';

import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';

@Module({
  imports: [
    SeedModule,
    ConfigurationModule,
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),

    BullModule.forRoot({
      connection: {
        host: config.redisHost,
        port: config.redisPort,
        maxRetriesPerRequest: null,
      },
    }),

    ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }]),

    AuthModule,
    OrdersModule,
    DishesModule,
    RestaurantsModule,
    TriageModule,
    NotificationsModule,
    PerformanceModule,
    ImageUploadModule,
    SeedModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
