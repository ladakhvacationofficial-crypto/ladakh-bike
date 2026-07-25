import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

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

  // Serve uploaded files — path relative to where npm run start:dev is run (backend/)
  const uploadsPath = join(process.cwd(), 'uploads');
  app.useStaticAssets(uploadsPath, {
    prefix: '/uploads',
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
    },
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🏔️  WelcomeToLadakh API → http://localhost:${port}/api`);
  console.log(`📁  Uploads served at  → http://localhost:${port}/uploads/`);
  console.log(`📂  Upload directory   → ${uploadsPath}`);
}
bootstrap();
