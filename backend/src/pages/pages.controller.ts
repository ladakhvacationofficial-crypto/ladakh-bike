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
const DEFAULT_PAGES = [
  { path: '/',          label: 'Home' },
  { path: '/packages',  label: 'All Packages' },
  { path: '/bike-trips',label: 'Bike Trips' },
  { path: '/group-tours', label: 'Group Tours' },
  { path: '/about',     label: 'About Us' },
  { path: '/blogs',     label: 'Blog' },
  { path: '/contact',   label: 'Contact' },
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
