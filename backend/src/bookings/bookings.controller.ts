import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode, Headers, UnauthorizedException, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';

function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret'); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

@Controller('bookings')
export class BookingsController {
  constructor(private prisma: PrismaService) {}

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post()
  @HttpCode(201)
  create(@Body() body: any) {
    // Fields must match the Prisma Booking model (firstName/lastName/…),
    // not the legacy name/groupSize shape — that was 500-ing every lead.
    const [firstName, ...rest] = String(body.name || body.firstName || 'Guest').trim().split(' ');
    return (this.prisma as any).booking.create({
      data: {
        firstName:   firstName || 'Guest',
        lastName:    body.lastName || rest.join(' ') || '',
        email:       body.email || '',
        phone:       body.phone || '',
        tripType:    body.tripType || null,
        destination: body.destination || null,
        message:     body.message || null,
        status:      body.status || 'new',
        ...(body.packageId ? { packageId: Number(body.packageId) } : {}),
      },
    });
  }

  @Get()
  findAll(@Query('status') status: string, @Headers('authorization') auth: string) {
    guard(auth);
    return (this.prisma as any).booking.findMany({
      where:   status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { package: { select: { title: true, slug: true } } },
    });
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    // Booking id is Int in the schema — coerce the route param.
    const data: any = {};
    if (body.status !== undefined) data.status = body.status;
    if (body.notes !== undefined) data.notes = body.notes;
    return (this.prisma as any).booking.update({ where: { id: Number(id) }, data });
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    await (this.prisma as any).booking.delete({ where: { id: Number(id) } });
  }
}
