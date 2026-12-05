import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { UpdateSettingsDto } from "./dto/update-setting.dto";
import { SettingService } from "./settings.service";
import { UseGuards } from "@nestjs/common";
import { AuthGuard } from "../common/auth.guard";
import { PermissionGuard, RequiresPermission } from "../common/permissions";
@UseGuards(AuthGuard, PermissionGuard)
@Controller('settings')
export class SettingsController {
    constructor(private settings: SettingService) {}
    @Get() @RequiresPermission('settings.edit') list() {
        return this.settings.list();
    }
    @Put(':key') @RequiresPermission('settings.edit') set(@Param('key') key: string, @Body() dto: UpdateSettingsDto) {
        return this.settings.set(key, dto.value);
    }
}