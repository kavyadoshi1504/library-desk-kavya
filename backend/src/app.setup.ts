import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import RedisStore from 'connect-redis';
import * as session from 'express-session';
import helmet from 'helmet';
import { AllExceptionFilter } from './common/all-exceptions.filter';
import { EnvelopeInterceptor } from './common/envelope.interceptor';
import { CacheService } from './cache/cache.service';
import { SettingService } from './settings/settings.service';
export async function setupApp(app: INestApplication) {
  app.setGlobalPrefix('api/v1');
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionFilter());
  app.useGlobalInterceptors(new EnvelopeInterceptor());
  const hours = await app.get(SettingService).getNumber('session_hours');
  app.use(
    session({
      name: 'library.sid',
      store: new RedisStore({
        client: app.get(CacheService).client,
        prefix: 'sess:',
      }),
      secret: await app.get(ConfigService).getOrThrow<string>('SESSION_SECRET'),
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        maxAge: hours * 3_600_000,
        secure: process.env.COOKIE_SECURE
          ? process.env.COOKIE_SECURE === 'true'
          : process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
      },
    }),
  );
  const doc = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Library Desk')
      .setVersion('1')
      .addCookieAuth('library.sid')
      .build(),
  );
  SwaggerModule.setup('api/docs', app, doc);
}
