import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import helmet from 'helmet';
import compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(compression());

  // Allowed origins: localhost for dev + comma-separated FRONTEND_URL(S) for prod.
  const allowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    ...(process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter(Boolean),
  ];
  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.setGlobalPrefix('api');

  // Serve uploaded files via ServeStaticModule in app.module.ts
  const uploadsPath = join(process.cwd(), 'uploads');

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🏔️  WelcomeToLadakh API → http://localhost:${port}/api`);
  console.log(`📁  Uploads served at  → http://localhost:${port}/uploads/`);
  console.log(`📂  Upload directory   → ${uploadsPath}`);
}
bootstrap();
