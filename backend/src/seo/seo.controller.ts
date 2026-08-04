import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SeoAnalyzerService } from './seo-analyzer.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

@Controller('seo')
export class SeoController {
  constructor(
    private prisma: PrismaService,
    private analyzer: SeoAnalyzerService,
  ) {}

  // ── Audits ────────────────────────────────────────────────────────────
  /** Latest audit per page + site-wide score. */
  @Get('audits')
  latest(@Headers('authorization') auth: string) {
    guard(auth);
    return this.analyzer.latest();
  }

  /** Run the analyzer for one page (?path=/faq) or all pages. */
  @Post('audit')
  run(@Query('path') path: string, @Headers('authorization') auth: string) {
    guard(auth);
    return path ? this.analyzer.auditPath(path) : this.analyzer.auditAll();
  }

  /** Score history for one path — powers the trend chart. */
  @Get('history')
  async history(@Query('path') path: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.seoAudit.findMany({
      where: path ? { path } : undefined,
      orderBy: { createdAt: 'asc' },
      select: { path: true, score: true, createdAt: true },
      take: 200,
    });
  }

  // ── Keyword targets ───────────────────────────────────────────────────
  @Get('keywords')
  keywords(@Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.keywordTarget.findMany({ orderBy: { path: 'asc' } });
  }

  @Put('keywords')
  upsertKeyword(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { path, keyword, secondary, volume, position } = body || {};
    const data = {
      keyword: keyword || '',
      secondary: secondary || null,
      volume: volume ? Number(volume) : null,
      position: position ? Number(position) : null,
    };
    return this.prisma.keywordTarget.upsert({
      where: { path },
      update: data,
      create: { path, ...data },
    });
  }

  @Delete('keywords/:id')
  removeKeyword(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.keywordTarget.delete({ where: { id: Number(id) } });
  }

  // ── Backlinks / PR (off-page, manually tracked) ────────────────────────
  @Get('backlinks')
  backlinks(@Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.backlink.findMany({ orderBy: { discoveredAt: 'desc' } });
  }

  @Post('backlinks')
  addBacklink(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id, discoveredAt, ...rest } = body || {};
    let sourceDomain = rest.sourceDomain;
    if (!sourceDomain && rest.sourceUrl) {
      try { sourceDomain = new URL(rest.sourceUrl).hostname.replace(/^www\./, ''); } catch { sourceDomain = ''; }
    }
    return this.prisma.backlink.create({
      data: { ...rest, sourceDomain, authority: rest.authority ? Number(rest.authority) : null },
    });
  }

  @Put('backlinks/:id')
  updateBacklink(@Param('id') id: string, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id: _i, discoveredAt, ...rest } = body || {};
    return this.prisma.backlink.update({
      where: { id: Number(id) },
      data: { ...rest, authority: rest.authority ? Number(rest.authority) : null },
    });
  }

  @Delete('backlinks/:id')
  removeBacklink(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.backlink.delete({ where: { id: Number(id) } });
  }
}
