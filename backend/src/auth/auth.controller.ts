import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthGuard } from '../common/auth.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
@Controller('auth')
export class AuthController {
    constructor(private auth: AuthService) {}
    @Post('login') @HttpCode(200)
    login(@Body() dto: LoginDto, @Req() req: Request) {
        return this.auth.login(dto, req);
    }
    @Post('logout') @HttpCode(200)
    async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        await new Promise<void>((ok) => req.session.destroy(() => ok()));
        res.clearCookie('library.sid');
        return {loggedOut: true};
    }
    @UseGuards(AuthGuard) @Get('me')
    me(@Req() req: Request) {
        return req.user;
    }
}