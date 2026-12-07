import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { PermissionGuard, RequiresPermission } from '../common/permissions';
import { AuditService } from './audit.service';
import { ListAuditDto } from './dto/list-audit.dto';

// Read-only on purpose: no POST, PATCH or DELETE exists for audit.
@UseGuards(AuthGuard, PermissionGuard)
@Controller('audit')
export class AuditController {
  constructor(private audit: AuditService) {}

  @Get() @RequiresPermission('audit.view') list(@Query() q: ListAuditDto) {
    return this.audit.list(q);
  }
}
