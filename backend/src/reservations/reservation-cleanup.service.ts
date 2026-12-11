import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { computeDepartureMetrics } from './departure-metrics';

@Injectable()
export class ReservationCleanupService {
  private readonly logger = new Logger(ReservationCleanupService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Transitions expired holds to `expired` and synchronizes upcoming
   * departure statuses (`available`, `guaranteed`, `filling_fast`, `almost_full`, `sold_out`).
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async sweepExpiredHolds() {
    const now = new Date();
    try {
      const expired = await this.prisma.reservation.updateMany({
        where: { status: 'held', holdExpiresAt: { lt: now } },
        data: { status: 'expired' },
      });

      if (expired.count > 0) {
        this.logger.log(`Expired ${expired.count} timed-out seat hold(s).`);
      }

      const upcoming = await this.prisma.departure.findMany({
        where: { startDate: { gte: now } },
        include: {
          package: { select: { discountedPrice: true, bookingAmount: true, maxGroupSize: true } },
          reservations: {
            where: { status: 'held', holdExpiresAt: { gt: now } },
            select: { seats: true },
          },
          _count: { select: { interests: true } },
        },
      });

      for (const dep of upcoming) {
        const metrics = computeDepartureMetrics(dep, { now });
        const targetStatus =
          metrics.batchStage === 'forming' ? 'available' : metrics.batchStage;
        if (dep.status !== targetStatus) {
          await this.prisma.departure.update({
            where: { id: dep.id },
            data: { status: targetStatus },
          });
        }
      }
    } catch (err: any) {
      this.logger.warn(`Hold cleanup skipped: ${err?.message || err}`);
    }
  }
}
