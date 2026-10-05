import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, Headers,
  UnauthorizedException, BadRequestException, NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

/** How long a seat stays held before it frees itself. */
const HOLD_MINUTES = 45;
/** Deposit percentage shown on the reservation card. */
const DEPOSIT_PCT = 25;

@Controller()
export class ReservationsController {
  constructor(private prisma: PrismaService) {}

  /** Seats currently held by live (unexpired) reservations on a departure. */
  private async heldSeats(departureId: number, tx: any = this.prisma) {
    const rows = await tx.reservation.findMany({
      where: { departureId, status: 'held', holdExpiresAt: { gt: new Date() } },
      select: { seats: true },
    });
    return rows.reduce((s: number, r: any) => s + r.seats, 0);
  }

  // ══ PUBLIC: live availability ═══════════════════════════════════════════
  /**
   * Live seat board. `held` is subtracted from availability so two people
   * cannot both be shown the same last seat.
   */
  @Get('departures')
  async departures(@Query('slug') slug?: string) {
    const now = new Date();
    const departures = await this.prisma.departure.findMany({
      where: {
        startDate: { gte: now },
        ...(slug ? { package: { slug } } : {}),
      },
      orderBy: { startDate: 'asc' },
      include: {
        package: { select: { title: true, slug: true, duration: true, discountedPrice: true, coverImage: true } },
        reservations: {
          where: { status: 'held', holdExpiresAt: { gt: now } },
          select: { seats: true },
        },
      },
    });

    return departures.map((d: any) => {
      const held = d.reservations.reduce((s: number, r: any) => s + r.seats, 0);
      const total = d.seats || 0;
      const taken = (d.bookedSeats || 0) + held;
      const available = Math.max(0, total - taken);
      const fill = total ? Math.round((taken / total) * 100) : 0;
      const daysOut = Math.ceil((new Date(d.startDate).getTime() - now.getTime()) / 86400000);
      const price = d.price || d.package?.discountedPrice || 0;
      return {
        id: d.id,
        packageTitle: d.package?.title,
        slug: d.package?.slug,
        duration: d.package?.duration,
        coverImage: d.package?.coverImage,
        startDate: d.startDate,
        endDate: d.endDate,
        startLocation: d.startLocation,
        endLocation: d.endLocation,
        tag: d.tag,
        price,
        depositPerSeat: Math.round((price * DEPOSIT_PCT) / 100),
        depositPct: DEPOSIT_PCT,
        totalSeats: total,
        bookedSeats: d.bookedSeats || 0,
        heldSeats: held,
        available,
        fill,
        daysOut,
        // Honest urgency: derived from real numbers, never invented.
        isFillingFast: fill >= 60 && available > 0,
        isAlmostFull: available > 0 && available <= 3,
        isSoldOut: available === 0,
        holdMinutes: HOLD_MINUTES,
      };
    });
  }

  // ══ PUBLIC: reserve a seat ══════════════════════════════════════════════
  @Post('reservations')
  async reserve(@Body() body: any) {
    const departureId = Number(body.departureId);
    const seats = Math.max(1, Number(body.seats) || 1);
    if (!departureId) throw new BadRequestException('departureId required');
    if (!body.name || !body.phone) throw new BadRequestException('name and phone are required');
    if (seats > 10) throw new BadRequestException('For more than 10 seats please contact us directly');

    // Everything inside one transaction, and availability is re-checked
    // against live holds so the last seat cannot be sold twice.
    return this.prisma.$transaction(async (tx: any) => {
      const dep = await tx.departure.findUnique({
        where: { id: departureId },
        include: { package: { select: { title: true, slug: true, discountedPrice: true } } },
      });
      if (!dep) throw new NotFoundException('Departure not found');
      if (new Date(dep.startDate) < new Date()) throw new BadRequestException('That departure has already left');

      const held = await this.heldSeats(departureId, tx);
      const available = (dep.seats || 0) - (dep.bookedSeats || 0) - held;
      if (available <= 0) throw new BadRequestException('This departure is sold out');
      if (seats > available) {
        throw new BadRequestException(
          `Only ${available} seat${available === 1 ? '' : 's'} left on this departure`,
        );
      }

      const price = dep.price || dep.package?.discountedPrice || 0;
      const total = price * seats;
      const count = await tx.reservation.count();
      const reference = `WTL-R${String(count + 1).padStart(4, '0')}`;

      const created = await tx.reservation.create({
        data: {
          reference,
          departureId,
          seats,
          name: String(body.name).trim(),
          phone: String(body.phone).trim(),
          email: body.email ? String(body.email).trim() : null,
          amountPerSeat: price,
          totalAmount: total,
          depositDue: Math.round((total * DEPOSIT_PCT) / 100),
          holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60000),
          notes: body.notes || null,
        },
      });

      // Mirror into the CRM so reservations show up as leads too.
      await tx.booking.create({
        data: {
          firstName: created.name,
          phone: created.phone,
          email: created.email,
          destination: dep.package?.title || null,
          packageId: dep.packageId,
          tripType: 'reservation',
          message: `Reserved ${seats} seat(s) — ${reference} — departs ${new Date(dep.startDate).toDateString()}`,
          status: 'qualified',
        },
      }).catch(() => null); // a CRM mirror failure must never lose the reservation

      return {
        ...created,
        packageTitle: dep.package?.title,
        startDate: dep.startDate,
        holdMinutes: HOLD_MINUTES,
      };
    });
  }

  /** Public status lookup by reference — lets a guest re-open their hold. */
  @Get('reservations/ref/:reference')
  async byReference(@Param('reference') reference: string) {
    const r = await this.prisma.reservation.findUnique({
      where: { reference },
      include: { departure: { include: { package: { select: { title: true, slug: true } } } } },
    });
    if (!r) throw new NotFoundException('Reservation not found');
    const expired = r.status === 'held' && r.holdExpiresAt < new Date();
    return { ...r, status: expired ? 'expired' : r.status };
  }

  // ══ ADMIN ═══════════════════════════════════════════════════════════════
  @Get('reservations')
  async list(@Headers('authorization') auth: string) {
    guard(auth);
    const rows = await this.prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
      include: { departure: { include: { package: { select: { title: true } } } } },
    });
    const now = new Date();
    return rows.map((r: any) => ({
      ...r,
      status: r.status === 'held' && r.holdExpiresAt < now ? 'expired' : r.status,
      packageTitle: r.departure?.package?.title,
      startDate: r.departure?.startDate,
    }));
  }

  /**
   * Confirming is the only thing that moves a seat into bookedSeats —
   * done in a transaction so the count cannot drift.
   */
  @Patch('reservations/:id/status')
  async setStatus(@Param('id') id: string, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    const status = body?.status;
    if (!['held', 'confirmed', 'cancelled', 'expired'].includes(status)) {
      throw new BadRequestException('Invalid status');
    }
    return this.prisma.$transaction(async (tx: any) => {
      const r = await tx.reservation.findUnique({ where: { id: Number(id) } });
      if (!r) throw new NotFoundException('Reservation not found');

      const wasConfirmed = r.status === 'confirmed';
      const willConfirm = status === 'confirmed';

      if (!wasConfirmed && willConfirm) {
        await tx.departure.update({
          where: { id: r.departureId },
          data: { bookedSeats: { increment: r.seats } },
        });
      } else if (wasConfirmed && !willConfirm) {
        await tx.departure.update({
          where: { id: r.departureId },
          data: { bookedSeats: { decrement: r.seats } },
        });
      }

      return tx.reservation.update({
        where: { id: Number(id) },
        data: {
          status,
          // Re-opening a hold gives a fresh window rather than an expired one.
          ...(status === 'held' ? { holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60000) } : {}),
        },
      });
    });
  }

  @Delete('reservations/:id')
  async remove(@Param('id') id: string, @Headers('authorization') auth: string) {
    guard(auth);
    return this.prisma.$transaction(async (tx: any) => {
      const r = await tx.reservation.findUnique({ where: { id: Number(id) } });
      if (!r) throw new NotFoundException('Reservation not found');
      if (r.status === 'confirmed') {
        await tx.departure.update({
          where: { id: r.departureId },
          data: { bookedSeats: { decrement: r.seats } },
        });
      }
      return tx.reservation.delete({ where: { id: Number(id) } });
    });
  }
}
