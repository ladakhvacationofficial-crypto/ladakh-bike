import {
  Controller, Get, Put, Body, Param, Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

// The site's public routes that get on-page SEO overrides.
// Only real, routable pages. "Bike Trips"/"Group Tours" are filtered views of
// /packages (query params) and "Custom Trip"/"Contact" is the #contact anchor,
// so none of those are separate routes.
const DEFAULT_PAGES = [
  { path: '/',                    label: 'Home' },
  { path: '/packages',            label: 'All Packages' },
  { path: '/custom-trip',         label: 'Custom Trip' },
  { path: '/about',               label: 'About Us' },
  { path: '/contact',             label: 'Contact' },
  { path: '/faq',                 label: 'FAQ' },
  { path: '/blogs',               label: 'Blog' },
  { path: '/gallery',             label: 'Gallery' },
  { path: '/reviews',             label: 'Reviews' },
  { path: '/cancellation-policy', label: 'Cancellation Policy' },
  { path: '/privacy-policy',      label: 'Privacy Policy' },
  { path: '/terms',               label: 'Terms of Service' },
];

@Controller('pages')
export class PagesController {
  constructor(private prisma: PrismaService) {}

  // Ensures the default routes exist, then returns them all.
  @Get()
  async findAll(@Headers('authorization') auth: string) {
    guard(auth);
    const existing = await this.prisma.pageSeo.findMany();
    const known = new Set(existing.map((p) => p.path));
    const missing = DEFAULT_PAGES.filter((p) => !known.has(p.path));
    if (missing.length) {
      await this.prisma.pageSeo.createMany({ data: missing });
    }
    return this.prisma.pageSeo.findMany({ orderBy: { id: 'asc' } });
  }

  // Public: fetch one page's SEO by path (used by the frontend).
  @Get('by-path')
  byPath(@Headers('x-path') path: string) {
    return this.prisma.pageSeo.findUnique({ where: { path: path || '/' } });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id: _i, path, updatedAt, ...data } = body || {};
    return this.prisma.pageSeo.update({ where: { id: Number(id) }, data });
  }
}
