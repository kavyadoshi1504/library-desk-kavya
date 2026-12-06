import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { NotFoundError, ValidationError } from '../common/exceptions';
import { orConflict } from '../common/or-conflict';
import { PrismaService } from '../prisma/prisma.service';
const intBetween = (min: number, max: number) => (v: string) =>
  /^\d+$/.test(v) && +v >= min && +v <= max;
const RULES: Record<string, (v: string) => boolean> = {
  loan_days: intBetween(1, 365),
  fine_per_day: (v) => /^\d+(\.\d{1,2})?$/.test(v),
  fine_currency: (v) => /^[A-Z]{3}$/.test(v),
  max_loans_per_member: intBetween(1, 100),
  max_login_failures: intBetween(1, 100),
  lockout_minutes: intBetween(1, 1440),
  session_hours: intBetween(1, 720),
  openlibrary_timeout_ms: intBetween(100, 30_000),
  openlibrary_retries: intBetween(0, 10),
  openlibrary_backoff_ms: intBetween(0, 10_000),
  cover_max_bytes: intBetween(1, 10 * 1024 * 1024),
  export_max_rows: intBetween(1, 100_000),
};
@Injectable()
export class SettingService {
  constructor(private prisma: PrismaService) {}
  async get(key: string): Promise<string> {
    const row = await this.prisma.setting.findFirst({
      where: { key, effectiveFrom: { lte: new Date() } },
      orderBy: { version: 'desc' },
    });
    if (!row) throw new NotFoundError(`Setting ${key} is missing`);
    return row.value;
  }
  async getNumber(key: string): Promise<number> {
    const n = Number(await this.get(key));
    if (!Number.isFinite(n))
      throw new ValidationError(`Setting ${key} is not a number`);
    return n;
  }
  async getDecimal(key: string): Promise<Prisma.Decimal> {
    return new Prisma.Decimal(await this.get(key));
  }
  list() {
    return this.prisma.setting.findMany({
      where: { effectiveFrom: { lte: new Date() } },
      orderBy: [{ key: 'asc' }, { version: 'desc' }],
      distinct: ['key'],
      take: 100,
    });
  }
  async set(key: string, value: string) {
    const cur = await this.prisma.setting.findFirst({
      where: { key },
      orderBy: { version: 'desc' },
    });
    if (!cur) throw new NotFoundError('Unknown Setting');
    const valid = RULES[key];
    if (valid && !valid(value))
      throw new ValidationError(`Invalid value for ${key}`);
    return orConflict(
      this.prisma.setting.create({
        data: { key, value, version: cur.version + 1 },
      }),
      'Setting changed at the same time, retry',
    );
  }
}
