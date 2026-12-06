import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { UnauthorizedError } from '../common/exceptions';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from '../settings/settings.service';
import { LoginDto } from './dto/login.dto';
const DUMMY_HASH = bcrypt.hashSync('not-a-real-pass', 10);
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private settings: SettingService,
  ) {}
  async login(dto: LoginDto, req: Request) {
    const user = await this.prisma.user.findFirst({
      where: { email: dto.email, deletedAt: null },
      include: { role: true },
    });
    if (!user) {
      await bcrypt.compare(dto.password, DUMMY_HASH);
      throw new UnauthorizedError('Invalid email or password');
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedError('Account locked, try again later');
    }
    if (!(await bcrypt.compare(dto.password, user.passwordHash))) {
      const max = await this.settings.getNumber('max_login_failures');
      const minutes = await this.settings.getNumber('lockout_minutes');
      const u = await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginCount: { increment: 1 } },
      });
      if (u.failedLoginCount >= max)
        await this.prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginCount: 0,
            lockedUntil: new Date(Date.now() + minutes * 60_000),
          },
        });
      throw new UnauthorizedError('Invalid email or password');
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null },
    });
    await new Promise<void>((ok, fail) =>
      req.session.regenerate((err) => (err ? fail(err) : ok())),
    );
    req.session.userId = user.id;
    return { id: user.id, email: user.email, role: user.role.name };
  }
}
