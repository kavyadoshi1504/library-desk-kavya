import { INestApplication, ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AllExceptionFilter } from "./common/all-exceptions.filter";
import { EnvelopeInterceptor } from "./common/envelope.interceptor";
export async function setupApp(app:INestApplication) {
    app.setGlobalPrefix('api/v1');
    app.use(helmet());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new AllExceptionFilter());
    app.useGlobalInterceptors(new EnvelopeInterceptor);
    const doc = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Library Desk').setVersion('1').addCookieAuth('library.sid').build());
    SwaggerModule.setup('api/docs', app, doc);
}