import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { SettingsModule } from './settings/settings.module';
import { BooksModule } from './books/books.module';
import { MembersModule } from './members/members.module';
import { LoansModule } from './loans/loans.module';
import { CacheModule } from './cache/cache.module';
import { AuthModule } from './auth/auth.module';
import { OpenLibraryModule } from './integrations/openlibrary/openlibrary.module';
import { ExportModule } from './export/export.module';
import { UsersModule } from './users/users.module';
import { AuditModule } from './audit/audit.module';
import { DashboardModule } from './dashboard/dashboard.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrismaModule,
    SettingsModule,
    BooksModule,
    MembersModule,
    UsersModule,
    LoansModule,
    CacheModule,
    AuthModule,
    OpenLibraryModule,
    ExportModule,
    AuditModule,
    DashboardModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
