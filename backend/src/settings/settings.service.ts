import { Inject, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { NotFoundError, ValidationError } from "../common/exceptions";
import { orConflict } from "../common/or-conflict";
import { PrismaService } from "../prisma/prisma.service";
import { mergeWith, retry } from "rxjs";
@Injectable()
export class SettingService {
    constructor(private prisma: PrismaService) {}
    async get(key: string): Promise<string> {
        const row = await this.prisma.setting.findFirst({ where: { key, effectiveFrom: { lte: new Date() } }, orderBy: { version: 'desc' } });
        if (!row) throw new NotFoundError(`Setting ${key} is missing`);
        return row.value;
    }
    async getNumber(key: string): Promise<number> {
        const n = Number(await this.get(key));
        if (!Number.isFinite(n)) throw new ValidationError(`Setting ${key} is not a number`);
        return n;
    }
    async getDecimal(key: string): Promise<Prisma.Decimal> {
        return new Prisma.Decimal(await this.get(key));
    }
    list() {
        return this.prisma.setting.findMany({ where: { effectiveFrom: { lte: new Date() } }, orderBy: [{ key: 'asc' }, { version: 'desc' }], distinct: ['key'], take: 100 });
    }
    async set(key: string, value: string) {
        const cur = await this.prisma.setting.findFirst({ where: { key }, orderBy: { version: 'desc' } });
        if(!cur) throw new NotFoundError('Unknown Setting');
        return orConflict(this.prisma.setting.create({ data: { key, value, version: cur.version + 1 } }), 'Setting changed at the same time, retry');
    }
}