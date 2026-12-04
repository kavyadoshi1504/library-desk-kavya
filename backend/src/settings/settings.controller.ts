import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { UpdateSettingsDto } from "./dto/update-setting.dto";
import { SettingService } from "./settings.service";
@Controller('settings')
export class SettingsController {
    constructor(private settings: SettingService) {}
    @Get() list() {
        return this.settings.list();
    }
    @Put(':key') set(@Param('key') key: string, @Body() dto: UpdateSettingsDto) {
        return this.settings.set(key, dto.value);
    }
}