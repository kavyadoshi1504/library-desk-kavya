import {
  Controller,
  Get,
  Query,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { PermissionGuard, RequiresPermission } from '../common/permissions';
import { ExportLoansDto } from './dto/export-loans.dto';
import { ExportService } from './export.service';
@UseGuards(AuthGuard, PermissionGuard)
@Controller('export')
export class ExportController {
  constructor(private exporter: ExportService) {}
  @Get('loans.xlsx')
  @RequiresPermission('loans.manage')
  async loans(@Query() q: ExportLoansDto) {
    const name = q.memberId ? `loans-member-${q.memberId}.xlsx` : 'loans.xlsx';
    return new StreamableFile(await this.exporter.loanXlsx(q.memberId), {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      disposition: `attachment; filename="${name}"`,
    });
  }
}
