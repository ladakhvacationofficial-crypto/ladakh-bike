import {
  Controller, Get, Put, Body, Headers, UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

// Key/value vault for API keys & integrations (admin-only).
@Controller('integrations')
export class IntegrationsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getAll(@Headers('authorization') auth: string) {
    guard(auth);
    const rows = await this.prisma.appSetting.findMany();
    return rows.reduce((acc: any, r) => { acc[r.key] = r.value; return acc; }, {});
  }

  // Accepts a flat { key: value } object and upserts each entry.
  @Put()
  async save(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const entries = Object.entries(body || {});
    await Promise.all(entries.map(([key, value]) =>
      this.prisma.appSetting.upsert({
        where: { key },
        update: { value: value == null ? null : String(value) },
        create: { key, value: value == null ? null : String(value) },
      }),
    ));
    return { saved: entries.length };
  }
}
