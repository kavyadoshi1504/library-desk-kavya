import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../common/exceptions';
import * as ExcelJS from 'exceljs';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from '../settings/settings.service';
@Injectable()
export class ExportService {
  constructor(
    private prisma: PrismaService,
    private settings: SettingService,
  ) {}
  async loanXlsx(memberId?: number): Promise<Uint8Array> {
    if (memberId !== undefined) {
      const m = await this.prisma.member.findFirst({
        where: { id: memberId, deletedAt: null },
        select: { id: true },
      });
      if (!m) throw new NotFoundError('Member not found');
    }
    const max = await this.settings.getNumber('export_max_rows');
    const loans = await this.prisma.loan.findMany({
      where: {
        deletedAt: null,
        ...(memberId === undefined ? {} : { memberId }),
      },
      orderBy: { id: 'asc' },
      take: max,
      include: {
        book: { select: { title: true } },
        member: { select: { name: true } },
      },
    });
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Loans');
    const dt = { numFmt: 'yyyy-mm-dd hh:mm' };
    ws.columns = [
      { header: 'Loan', key: 'id', width: 8 },
      { header: 'Book', key: 'book', width: 32 },
      { header: 'Member', key: 'member', width: 24 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Borrowed', key: 'borrowed', width: 18, style: dt },
      { header: 'Due', key: 'due', width: 18, style: dt },
      { header: 'Returned', key: 'returned', width: 18, style: dt },
      { header: 'Fine', key: 'fine', width: 12, style: { numFmt: '0.00' } },
      { header: 'Currency', key: 'cur', width: 10 },
    ];
    ws.getRow(1).font = { bold: true };
    for (const l of loans)
      ws.addRow({
        id: l.id,
        book: l.book.title,
        member: l.member.name,
        status: l.status,
        borrowed: l.borrowedAt,
        due: l.dueAt,
        returned: l.returnedAt,
        fine: l.fineAmount?.toNumber() ?? null,
        cur: l.fineCurrency,
      });
    const last = Math.max(loans.length + 1, 2);
    const total = ws.addRow({ book: 'Total Fines' });
    total.getCell('fine').value = { formula: `SUM(H2:H${last})` };
    total.font = { bold: true };
    return new Uint8Array((await wb.xlsx.writeBuffer()) as ArrayBuffer);
  }
}
