import { Global, Module } from '@nestjs/common';
import { config } from './configuration';

export const APP_CONFIG = 'APP_CONFIG';

@Global()
@Module({
  providers: [{ provide: APP_CONFIG, useValue: config }],
  exports: [APP_CONFIG],
})
export class ConfigurationModule {}
