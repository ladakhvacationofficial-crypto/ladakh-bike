import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, Headers,
  UnauthorizedException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

/** subtotal → discount → tax → total, all in whole rupees. */
function priceQuote(body: any) {
  const items: any[] = Array.isArray(body.items) ? body.items : [];
  const subtotal = items.reduce(
    (s, i) => s + (Number(i.qty) || 1) * (Number(i.unitPrice) || 0), 0,
  );
  const discount = Number(body.discount) || 0;
  const taxPercent = body.taxPercent === undefined ? 5 : Number(body.taxPercent);
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = Math.round((taxable * taxPercent) / 100);
  return {
    items: items.map((i) => ({
      description: i.description || '',
      qty: Number(i.qty) || 1,
      unitPrice: Number(i.unitPrice) || 0,
      total: (Number(i.qty) || 1) * (Number(i.unitPrice) || 0),
    })),
    subtotal, discount, taxPercent, taxAmount, total: taxable + taxAmount,
  };
}

@Controller()
export class SalesController {
  constructor(private prisma: PrismaService) {}

  // ══ QUOTATIONS ══════════════════════════════════════════════════════════
  @Get('quotations')
  async listQuotes(@Headers('authorization') auth: string) {
    guard(auth);
    const quotes = await this.prisma.quotation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        package: { select: { title: true, slug: true } },
        payments: { where: { status: 'received' } },
      },
    });
    return quotes.map((q: any) => {
      const paid = q.payments.reduce(
        (s: number, p: any) => s + (p.type === 'refund' ? -p.amount : p.amount), 0,
      );
      return { ...q, paid, balance: q.total - paid };
    });
  }

  @Get('quotations/:id')
  async getQuote(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.quotation.findUnique({
      where: { id: Number(id) },
      include: { package: true, booking: true, payments: true },
    });
  }

  @Post('quotations')
  async createQuote(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    if (!body.customerName) throw new BadRequestException('customerName required');
    const priced = priceQuote(body);
    const count = await this.prisma.quotation.count();
    const quoteNumber = `WTL-Q${String(count + 1).padStart(4, '0')}`;
    return this.prisma.quotation.create({
      data: {
        quoteNumber,
        bookingId: body.bookingId ? Number(body.bookingId) : null,
        packageId: body.packageId ? Number(body.packageId) : null,
        customerName: body.customerName,
        customerEmail: body.customerEmail || null,
        customerPhone: body.customerPhone || null,
        pax: Number(body.pax) || 1,
        travelDate: body.travelDate ? new Date(body.travelDate) : null,
        validUntil: body.validUntil ? new Date(body.validUntil) : null,
        status: body.status || 'draft',
        notes: body.notes || null,
        terms: body.terms || null,
        ...priced,
      },
    });
  }

  @Put('quotations/:id')
  async updateQuote(@Param('id') id: string, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const priced = priceQuote(body);
    const data: any = {
      customerName: body.customerName,
      customerEmail: body.customerEmail || null,
      customerPhone: body.customerPhone || null,
      pax: Number(body.pax) || 1,
      packageId: body.packageId ? Number(body.packageId) : null,
      travelDate: body.travelDate ? new Date(body.travelDate) : null,
      validUntil: body.validUntil ? new Date(body.validUntil) : null,
      notes: body.notes || null,
      terms: body.terms || null,
      ...priced,
    };
    if (body.status) {
      data.status = body.status;
      if (body.status === 'sent') data.sentAt = new Date();
    }
    return this.prisma.quotation.update({ where: { id: Number(id) }, data });
  }

  @Delete('quotations/:id')
  async removeQuote(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    await this.prisma.payment.deleteMany({ where: { quotationId: Number(id) } });
    return this.prisma.quotation.delete({ where: { id: Number(id) } });
  }

  // ══ PAYMENTS ════════════════════════════════════════════════════════════
  @Get('payments')
  async listPayments(@Query('quotationId') qid: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.payment.findMany({
      where: qid ? { quotationId: Number(qid) } : undefined,
      orderBy: { paidAt: 'desc' },
      include: { quotation: { select: { quoteNumber: true, customerName: true, total: true } } },
    });
  }

  @Post('payments')
  async addPayment(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    if (!body.amount) throw new BadRequestException('amount required');
    return this.prisma.payment.create({
      data: {
        quotationId: body.quotationId ? Number(body.quotationId) : null,
        bookingId: body.bookingId ? Number(body.bookingId) : null,
        amount: Number(body.amount),
        type: body.type || 'advance',
        method: body.method || 'upi',
        reference: body.reference || null,
        status: body.status || 'received',
        paidAt: body.paidAt ? new Date(body.paidAt) : new Date(),
        notes: body.notes || null,
      },
    });
  }

  @Put('payments/:id')
  updatePayment(@Param('id') id: string, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id: _i, createdAt, quotation, ...rest } = body || {};
    if (rest.amount) rest.amount = Number(rest.amount);
    if (rest.paidAt) rest.paidAt = new Date(rest.paidAt);
    return this.prisma.payment.update({ where: { id: Number(id) }, data: rest });
  }

  @Delete('payments/:id')
  removePayment(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.payment.delete({ where: { id: Number(id) } });
  }

  /** Money summary — drives the finance KPIs on the dashboard. */
  @Get('finance/summary')
  async finance(@Headers('authorization') auth: string) {
    guard(auth);
    const [quotes, payments] = await Promise.all([
      this.prisma.quotation.findMany(),
      this.prisma.payment.findMany({ where: { status: 'received' } }),
    ]);
    const received = payments.reduce(
      (s: number, p: any) => s + (p.type === 'refund' ? -p.amount : p.amount), 0,
    );
    const accepted = quotes.filter((q: any) => q.status === 'accepted');
    const acceptedValue = accepted.reduce((s: number, q: any) => s + q.total, 0);
    const sentValue = quotes.filter((q: any) => q.status === 'sent').reduce((s: number, q: any) => s + q.total, 0);
    return {
      quotesTotal: quotes.length,
      quotesSent: quotes.filter((q: any) => q.status === 'sent').length,
      quotesAccepted: accepted.length,
      quoteWinRate: quotes.length ? Math.round((accepted.length / quotes.length) * 100) : 0,
      sentValue,
      acceptedValue,
      received,
      outstanding: Math.max(0, acceptedValue - received),
    };
  }

  // ══ BIKES (public GET, admin write) ═════════════════════════════════════
  @Get('bikes')
  listBikes() {
    return this.prisma.bike.findMany({
      where: { isAvailable: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  @Get('bikes/all')
  listAllBikes(@Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.bike.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  @Post('bikes')
  createBike(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id, createdAt, ...data } = body || {};
    return this.prisma.bike.create({ data });
  }

  @Put('bikes/:id')
  updateBike(@Param('id') id: string, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const { id: _i, createdAt, ...data } = body || {};
    return this.prisma.bike.update({ where: { id: Number(id) }, data });
  }

  @Delete('bikes/:id')
  removeBike(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.bike.delete({ where: { id: Number(id) } });
  }
}
