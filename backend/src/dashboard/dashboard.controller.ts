import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { PermissionGuard, RequiresPermission } from '../common/permissions';
import { DashboardService } from './dashboard.service';

// Read-only on purpose: one GET, nothing else.
@UseGuards(AuthGuard, PermissionGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboard: DashboardService) {}

  @Get() @RequiresPermission('dashboard.view') summary() {
    return this.dashboard.summary();
  }
}
