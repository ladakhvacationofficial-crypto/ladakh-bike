import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';
import { PrismaModule } from './prisma/prisma.module';
import { PackagesModule } from './packages/packages.module';
import { CategoriesModule } from './categories/categories.module';
import { TestimonialsModule } from './testimonials/testimonials.module';
import { BlogsModule } from './blogs/blogs.module';
import { BookingsController } from './bookings/bookings.controller';
import { AdminController } from './admin/admin.controller';
import { UploadController } from './upload/upload.controller';
import { BannersController } from './banners/banners.controller';
import { GalleryController } from './gallery/gallery.controller';
import { PagesController } from './pages/pages.controller';
import { IntegrationsController } from './integrations/integrations.controller';
import { SeoController } from './seo/seo.controller';
import { SeoAnalyzerService } from './seo/seo-analyzer.service';
import { DashboardController } from './dashboard/dashboard.controller';
import { SalesController } from './sales/sales.controller';
import { ReservationsController } from './reservations/reservations.controller';
import { ReservationCleanupService } from './reservations/reservation-cleanup.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 240 }]),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
      serveStaticOptions: {
        setHeaders: (res) => {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'public, max-age=31536000');
        }
      }
    }),
    PrismaModule,
    PackagesModule,
    CategoriesModule,
    TestimonialsModule,
    BlogsModule,
  ],
  controllers: [
    BookingsController,
    AdminController,
    UploadController,
    BannersController,
    GalleryController,
    PagesController,
    IntegrationsController,
    SeoController,
    DashboardController,
    SalesController,
    ReservationsController,
  ],
  providers: [SeoAnalyzerService, ReservationCleanupService],
})
export class AppModule {}
