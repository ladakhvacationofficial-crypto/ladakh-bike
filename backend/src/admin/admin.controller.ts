import { Controller, Post, Get, Put, Body, Res, Headers, UnauthorizedException, HttpCode, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';

function makeToken(username: string) {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ role: 'admin', username }, SECRET, { expiresIn: '7d' });
}
function verifyToken(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

@Controller('admin')
export class AdminController {
  constructor(private prisma: PrismaService) {}

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post('login')
  @HttpCode(200)
  login(@Body() body: { username: string; password: string }) {
    const u = process.env.ADMIN_USERNAME || 'shahid';
    const p = process.env.ADMIN_PASSWORD || 'falcontrails2024';
    if (body.username !== u || body.password !== p) throw new UnauthorizedException('Invalid credentials');
    return { success: true, token: makeToken(body.username) };
  }

  @Get('verify')
  verify(@Headers('authorization') auth: string) {
    verifyToken(auth);
    return { authenticated: true };
  }

  @Get('dashboard')
  async dashboard(@Headers('authorization') auth: string) {
    verifyToken(auth);
    const [totalPackages, totalBookings, pendingBookings] = await Promise.all([
      this.prisma.package.count(),
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: 'pending' } }),
    ]);
    const confirmed = await this.prisma.booking.findMany({
      where:   { status: 'confirmed' },
      include: { package: { select: { discountedPrice: true } } },
    });
    const totalRevenue = confirmed.reduce((s: number, b: any) => s + (b.package?.discountedPrice || 0), 0);
    const recentBookings = await this.prisma.booking.findMany({
      orderBy: { createdAt: 'desc' }, take: 5,
      include: { package: { select: { title: true } } },
    });
    return { totalPackages, totalBookings, pendingBookings, totalRevenue, recentBookings };
  }

  // ── Site-wide SEO settings (singleton row id=1) ──
  @Get('settings')
  async getSettings() {
    const s = await this.prisma.siteSetting.findUnique({ where: { id: 1 } });
    return s || { id: 1, metaTitle: '', metaDescription: '', metaKeywords: '', ogImage: '' };
  }

  @Put('settings')
  updateSettings(@Body() body: any, @Headers('authorization') auth: string) {
    verifyToken(auth);
    const data = {
      metaTitle: body.metaTitle ?? null,
      metaDescription: body.metaDescription ?? null,
      metaKeywords: body.metaKeywords ?? null,
      ogImage: body.ogImage ?? null,
    };
    return this.prisma.siteSetting.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data },
    });
  }
}
