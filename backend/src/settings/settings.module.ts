import { Global, Module } from '@nestjs/common';
import { SettingsController } from './settings.controller';
import { SettingService } from './settings.service';
@Global()
@Module({
  controllers: [SettingsController],
  providers: [SettingService],
  exports: [SettingService],
})
export class SettingsModule {}
