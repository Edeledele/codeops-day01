import { Module } from '@nestjs/common';

import { InMemoryUserRepository, USER_REPOSITORY } from './user.repository';

@Module({
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: InMemoryUserRepository,
    },
  ],
  exports: [USER_REPOSITORY],
})
export class UsersModule {}
