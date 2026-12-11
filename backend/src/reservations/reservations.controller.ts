import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';
import {
  computeDepartureMetrics,
  HOLD_MINUTES,
  resolveRiderOptions,
} from './departure-metrics';
import {
  CreateDepartureDto,
  CreateReservationDto,
  ToggleInterestDto,
  UpdateDepartureDto,
  UpdateReservationStatusDto,
} from './dto/reservation.dto';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try {
    require('jsonwebtoken').verify(token, SECRET);
  } catch {
    throw new UnauthorizedException('Invalid token');
  }
}

const DEPARTURE_INCLUDE = (now: Date, visitorKey?: string) => ({
  package: {
    select: {
      id: true,
      title: true,
      slug: true,
      route: true,
      duration: true,
      startPoint: true,
      endPoint: true,
      discountedPrice: true,
      bookingAmount: true,
      maxGroupSize: true,
      minAge: true,
      bikeOptions: true,
      coverImage: true,
      isActive: true,
    },
  },
  reservations: {
    where: { status: 'held', holdExpiresAt: { gt: now } },
    select: { seats: true },
  },
  _count: { select: { interests: true } },
  ...(visitorKey
    ? { interests: { where: { visitorKey }, select: { id: true } } }
    : {}),
});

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

  // ══ PUBLIC: live availability + telemetry meters ════════════════════════

  /**
   * Aggregated season telemetry summary across all upcoming active departures.
   * Used by the Fixed Departure header dashboard meter on `/departures`.
   */
  @Get('departures/summary')
  async summary(@Query('slug') slug?: string) {
    const now = new Date();
    const rows = await this.prisma.departure.findMany({
      where: {
        startDate: { gte: now },
        package: { isActive: true, ...(slug ? { slug } : {}) },
      },
      orderBy: { startDate: 'asc' },
      include: DEPARTURE_INCLUDE(now),
    });

    const metrics = rows.map((d: any) => computeDepartureMetrics(d, { now }));
    const routesSet = new Set<string>();
    const monthsSet = new Set<string>();
    for (const m of metrics) {
      if (m.route) routesSet.add(m.route);
      monthsSet.add(
        new Date(m.startDate).toLocaleString('en-US', { month: 'short' }),
      );
    }

    return {
      totalBatches: metrics.length,
      guaranteedBatches: metrics.filter((m) => m.isConfirmedDeparture).length,
      fillingFastBatches: metrics.filter(
        (m) => m.isFillingFast || m.isAlmostFull,
      ).length,
      totalConfirmed: metrics.reduce((s, m) => s + m.confirmedJoined, 0),
      totalHeld: metrics.reduce((s, m) => s + m.heldSeats, 0),
      totalJoined: metrics.reduce((s, m) => s + m.joinedTotal, 0),
      totalSeatsCapacity: metrics.reduce((s, m) => s + m.totalSeats, 0),
      totalSeatsAvailable: metrics.reduce((s, m) => s + m.available, 0),
      totalShownInterest: metrics.reduce((s, m) => s + m.shownInterest, 0),
      routes: Array.from(routesSet),
      months: Array.from(monthsSet),
    };
  }

  /**
   * Live seat & fixed-departure group meter board.
   * Supports filtering by `?slug=`, `?route=`, `?month=`, `?tag=`, and `?visitorKey=`.
   */
  @Get('departures')
  async departures(
    @Query('slug') slug?: string,
    @Query('route') route?: string,
    @Query('month') month?: string,
    @Query('tag') tag?: string,
    @Query('visitorKey') visitorKey?: string,
  ) {
    const now = new Date();
    const departures = await this.prisma.departure.findMany({
      where: {
        startDate: { gte: now },
        package: {
          isActive: true,
          ...(slug ? { slug } : {}),
        },
        ...(tag ? { tag } : {}),
      },
      orderBy: { startDate: 'asc' },
      include: DEPARTURE_INCLUDE(now, visitorKey),
    });

    let result = departures.map((d: any) =>
      computeDepartureMetrics(d, {
        now,
        userInterested: Boolean(visitorKey && d.interests?.length > 0),
      }),
    );

    if (route && route.toLowerCase() !== 'all') {
      const target = route.toLowerCase();
      result = result.filter((m) => m.route.toLowerCase().includes(target));
    }

    if (month && month.toLowerCase() !== 'all') {
      const mTarget = month.slice(0, 3).toLowerCase();
      result = result.filter(
        (m) =>
          new Date(m.startDate)
            .toLocaleString('en-US', { month: 'short' })
            .toLowerCase() === mTarget,
      );
    }

    return result;
  }

  /** Fresh single-departure meter telemetry. */
  @Get('departures/:id/metrics')
  async departureMetrics(
    @Param('id', ParseIntPipe) id: number,
    @Query('visitorKey') visitorKey?: string,
  ) {
    const now = new Date();
    const dep = await this.prisma.departure.findUnique({
      where: { id },
      include: DEPARTURE_INCLUDE(now, visitorKey),
    });
    if (!dep) throw new NotFoundException('Departure not found');
    return computeDepartureMetrics(dep, {
      now,
      userInterested: Boolean(visitorKey && (dep as any).interests?.length > 0),
    });
  }

  // ══ PUBLIC: toggle or register batch interest ═══════════════════════════

  /**
   * Records or toggles "Shown Interest" on a departure batch.
   * - If `visitorKey` is supplied with `action: 'toggle'` (default), it toggles once per browser key.
   * - If `name` + `phone` are provided (waitlist / callback form), records lead interest in CRM as well.
   */
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @Post('departures/:id/interest')
  async toggleInterest(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ToggleInterestDto,
  ) {
    const dep = await this.prisma.departure.findUnique({
      where: { id },
      include: { package: { select: { id: true, title: true } } },
    });
    if (!dep) throw new NotFoundException('Departure not found');

    const action = body.action || 'toggle';
    const vKey = body.visitorKey || null;

    let userInterested = true;

    if (vKey) {
      const existing = await this.prisma.departureInterest.findUnique({
        where: { departureId_visitorKey: { departureId: id, visitorKey: vKey } },
      });

      if (existing && (action === 'toggle' || action === 'remove')) {
        await this.prisma.departureInterest.delete({ where: { id: existing.id } });
        userInterested = false;
      } else if (!existing && action !== 'remove') {
        await this.prisma.departureInterest.create({
          data: {
            departureId: id,
            visitorKey: vKey,
            name: body.name || null,
            phone: body.phone || null,
            email: body.email || null,
            riderMode: body.riderMode || null,
            source: body.source || 'meter',
          },
        });
        userInterested = true;
      } else if (existing && action === 'add') {
        await this.prisma.departureInterest.update({
          where: { id: existing.id },
          data: {
            ...(body.name ? { name: body.name } : {}),
            ...(body.phone ? { phone: body.phone } : {}),
            ...(body.email ? { email: body.email } : {}),
            ...(body.riderMode ? { riderMode: body.riderMode } : {}),
          },
        });
        userInterested = true;
      } else {
        userInterested = false;
      }
    } else if (action !== 'remove') {
      await this.prisma.departureInterest.create({
        data: {
          departureId: id,
          name: body.name || null,
          phone: body.phone || null,
          email: body.email || null,
          riderMode: body.riderMode || null,
          source: body.source || (body.phone ? 'waitlist' : 'meter'),
        },
      });
    }

    // Mirror waitlist/callback capture into Booking CRM so team calls warm prospects.
    if (body.name && body.phone) {
      const [firstName, ...rest] = body.name.split(' ');
      await this.prisma.booking
        .create({
          data: {
            firstName: firstName || body.name,
            lastName: rest.join(' ') || '',
            email: body.email || '',
            phone: body.phone,
            packageId: dep.packageId,
            destination: dep.package?.title || null,
            tripType: 'batch-interest',
            message: `Shown interest in fixed departure ${new Date(dep.startDate).toDateString()}${body.riderMode ? ` (${body.riderMode.toUpperCase()})` : ''}`,
            status: 'new',
          },
        })
        .catch(() => null);
    }

    const tracked = await this.prisma.departureInterest.count({
      where: { departureId: id },
    });

    return {
      departureId: id,
      shownInterest: (dep.interestedCount || 0) + tracked,
      userInterested,
    };
  }

  // ══ PUBLIC: reserve a seat ══════════════════════════════════════════════

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post('reservations')
  async reserve(@Body() body: CreateReservationDto) {
    const departureId = body.departureId;
    const seats = body.seats;

    return this.prisma.$transaction(async (tx: any) => {
      const dep = await tx.departure.findUnique({
        where: { id: departureId },
        include: {
          package: {
            select: {
              id: true,
              title: true,
              slug: true,
              discountedPrice: true,
              bookingAmount: true,
              bikeOptions: true,
            },
          },
        },
      });
      if (!dep) throw new NotFoundException('Departure not found');
      if (new Date(dep.startDate) < new Date()) {
        throw new BadRequestException('That departure has already left');
      }

      const held = await this.heldSeats(departureId, tx);
      const available = (dep.seats || 0) - (dep.bookedSeats || 0) - held;
      if (available <= 0) {
        throw new BadRequestException('This departure is sold out');
      }
      if (seats > available) {
        throw new BadRequestException(
          `Only ${available} seat${available === 1 ? '' : 's'} left on this departure`,
        );
      }

      const defaultPrice = dep.price || dep.package?.discountedPrice || 0;
      const riderOptions = resolveRiderOptions(dep.package, defaultPrice);
      const selectedTier = body.riderMode
        ? riderOptions.find((t) => t.key === body.riderMode)
        : undefined;
      // Without this, an unrecognised riderMode fell through to defaultPrice:
      // the reservation recorded a tier the package does not offer, at a price
      // that belongs to no tier. Fail instead of silently mispricing a booking.
      if (body.riderMode && !selectedTier) {
        throw new BadRequestException(
          `Unknown rider option "${body.riderMode}" for this trip. ` +
            `Available: ${riderOptions.map((t) => t.key).join(', ')}`,
        );
      }
      const price = selectedTier?.price ?? defaultPrice;
      const total = price * seats;

      const pkgDeposit = Number(dep.package?.bookingAmount || 0);
      const depositPerSeat =
        pkgDeposit > 0 ? pkgDeposit : Math.round((price * 25) / 100);
      const depositDue = depositPerSeat * seats;

      const last = await tx.reservation.findFirst({
        orderBy: { id: 'desc' },
        select: { id: true },
      });
      const nextNum = (last?.id || 0) + 1;
      const reference = `WTL-R${String(nextNum).padStart(4, '0')}`;

      const tierLabel = selectedTier ? `[${selectedTier.label}] ` : '';
      const created = await tx.reservation.create({
        data: {
          reference,
          departureId,
          seats,
          name: body.name,
          phone: body.phone,
          email: body.email || null,
          amountPerSeat: price,
          totalAmount: total,
          depositDue,
          holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60000),
          notes: body.notes
            ? `${tierLabel}${body.notes}`.trim()
            : tierLabel.trim() || null,
        },
      });

      // Mirror into the CRM so reservations show up as leads too.
      const [firstName, ...rest] = created.name.split(' ');
      await tx.booking
        .create({
          data: {
            firstName: firstName || created.name,
            lastName: rest.join(' ') || '',
            phone: created.phone,
            email: created.email || '',
            destination: dep.package?.title || null,
            packageId: dep.packageId,
            tripType: 'reservation',
            message: `Reserved ${seats} seat(s) ${tierLabel}— ${reference} — departs ${new Date(dep.startDate).toDateString()}`,
            status: 'qualified',
          },
        })
        .catch(() => null);

      return {
        ...created,
        packageTitle: dep.package?.title,
        startDate: dep.startDate,
        riderMode: selectedTier?.key || 'dual',
        riderLabel: selectedTier?.label || null,
        holdMinutes: HOLD_MINUTES,
      };
    });
  }

  /** Public status lookup by reference — lets a guest re-open their hold. */
  @Get('reservations/ref/:reference')
  async byReference(@Param('reference') reference: string) {
    const r = await this.prisma.reservation.findUnique({
      where: { reference },
      include: {
        departure: { include: { package: { select: { title: true, slug: true } } } },
      },
    });
    if (!r) throw new NotFoundException('Reservation not found');
    const expired = r.status === 'held' && r.holdExpiresAt < new Date();
    return { ...r, status: expired ? 'expired' : r.status };
  }

  // ══ ADMIN: Reservations & Fixed Departures ═══════════════════════════════

  @Get('reservations')
  async list(@Headers('authorization') auth: string) {
    guard(auth);
    const rows = await this.prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        departure: { include: { package: { select: { title: true, slug: true } } } },
      },
    });
    const now = new Date();
    return rows.map((r: any) => ({
      ...r,
      status: r.status === 'held' && r.holdExpiresAt < now ? 'expired' : r.status,
      packageTitle: r.departure?.package?.title,
      startDate: r.departure?.startDate,
    }));
  }

  @Patch('reservations/:id/status')
  async setStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateReservationStatusDto,
    @Headers('authorization') auth: string,
  ) {
    guard(auth);
    const status = body.status;
    return this.prisma.$transaction(async (tx: any) => {
      const r = await tx.reservation.findUnique({ where: { id } });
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
        where: { id },
        data: {
          status,
          ...(status === 'held'
            ? { holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60000) }
            : {}),
        },
      });
    });
  }

  @Delete('reservations/:id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') auth: string,
  ) {
    guard(auth);
    return this.prisma.$transaction(async (tx: any) => {
      const r = await tx.reservation.findUnique({ where: { id } });
      if (!r) throw new NotFoundException('Reservation not found');
      if (r.status === 'confirmed') {
        await tx.departure.update({
          where: { id: r.departureId },
          data: { bookedSeats: { decrement: r.seats } },
        });
      }
      return tx.reservation.delete({ where: { id } });
    });
  }

  @Post('admin/departures')
  async createDeparture(
    @Body() body: CreateDepartureDto,
    @Headers('authorization') auth: string,
  ) {
    guard(auth);
    const pkg = await this.prisma.package.findUnique({
      where: { id: body.packageId },
      select: { id: true, startPoint: true, endPoint: true, maxGroupSize: true, discountedPrice: true },
    });
    if (!pkg) throw new NotFoundException('Package not found');

    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);
    if (endDate <= startDate) {
      throw new BadRequestException('endDate must be after startDate');
    }

    return this.prisma.departure.create({
      data: {
        packageId: body.packageId,
        startDate,
        endDate,
        seats: body.seats ?? pkg.maxGroupSize ?? 30,
        minSeats: body.minSeats ?? 15,
        bookedSeats: body.bookedSeats ?? 0,
        interestedCount: body.interestedCount ?? 0,
        price: body.price ?? pkg.discountedPrice,
        startLocation: body.startLocation ?? pkg.startPoint ?? null,
        endLocation: body.endLocation ?? pkg.endPoint ?? null,
        tag: body.tag ?? 'fixed-departure',
        status: body.status ?? 'available',
      },
    });
  }

  @Patch('admin/departures/:id')
  async updateDeparture(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateDepartureDto,
    @Headers('authorization') auth: string,
  ) {
    guard(auth);
    const dep = await this.prisma.departure.findUnique({ where: { id } });
    if (!dep) throw new NotFoundException('Departure not found');

    return this.prisma.departure.update({
      where: { id },
      data: {
        ...(body.startDate ? { startDate: new Date(body.startDate) } : {}),
        ...(body.endDate ? { endDate: new Date(body.endDate) } : {}),
        ...(body.seats !== undefined ? { seats: body.seats } : {}),
        ...(body.minSeats !== undefined ? { minSeats: body.minSeats } : {}),
        ...(body.bookedSeats !== undefined ? { bookedSeats: body.bookedSeats } : {}),
        ...(body.interestedCount !== undefined
          ? { interestedCount: body.interestedCount }
          : {}),
        ...(body.price !== undefined ? { price: body.price } : {}),
        ...(body.startLocation !== undefined
          ? { startLocation: body.startLocation }
          : {}),
        ...(body.endLocation !== undefined
          ? { endLocation: body.endLocation }
          : {}),
        ...(body.tag !== undefined ? { tag: body.tag } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
  }

  @Delete('admin/departures/:id')
  async deleteDeparture(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') auth: string,
  ) {
    guard(auth);
    return this.prisma.$transaction(async (tx: any) => {
      const confirmed = await tx.reservation.count({
        where: { departureId: id, status: 'confirmed' },
      });
      if (confirmed > 0) {
        throw new BadRequestException(
          `Cannot delete departure with ${confirmed} confirmed reservation(s). Cancel them first.`,
        );
      }
      await tx.reservation.deleteMany({ where: { departureId: id } });
      await tx.departureInterest.deleteMany({ where: { departureId: id } });
      return tx.departure.delete({ where: { id } });
    });
  }
}
