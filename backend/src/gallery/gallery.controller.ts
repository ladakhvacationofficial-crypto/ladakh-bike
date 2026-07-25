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

// "Stories from the Road" gallery — images managed & uploaded from the admin.
@Controller('gallery')
export class GalleryController {
  constructor(private prisma: PrismaService) {}

  @Get()
  findAll() {
    return this.prisma.galleryImage.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  @Post()
  create(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id, createdAt, ...data } = body || {};
    return this.prisma.galleryImage.create({ data });
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id: _i, createdAt, ...data } = body || {};
    return this.prisma.galleryImage.update({ where: { id }, data });
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.galleryImage.delete({ where: { id } });
  }
}
