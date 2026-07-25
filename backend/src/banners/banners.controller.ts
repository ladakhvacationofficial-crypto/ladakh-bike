import {
  Controller, Get, Post, Put, Delete, Body, Param, Headers,
  ParseIntPipe, UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

@Controller('banners')
export class BannersController {
  constructor(private prisma: PrismaService) {}

  // Public: active banners in display order.
  @Get()
  findActive() {
    return this.prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  @Get('admin/all')
  findAll(@Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  @Post()
  create(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id, createdAt, ...data } = body || {};
    return this.prisma.banner.create({ data });
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id: _i, createdAt, ...data } = body || {};
    return this.prisma.banner.update({ where: { id }, data });
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.banner.delete({ where: { id } });
  }
}
