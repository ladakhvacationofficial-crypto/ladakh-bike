import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { computeDepartureMetrics } from '../reservations/departure-metrics';

@Injectable()
export class PackagesService {
  constructor(private prisma: PrismaService) {}

  findAll(filters?: {
    categoryId?: number;
    isGroupTour?: boolean;
    isBestSeller?: boolean;
  }) {
    const now = new Date();
    return this.prisma.package.findMany({
      where: {
        isActive: true,
        ...(filters?.categoryId && { categoryId: filters.categoryId }),
        ...(filters?.isGroupTour !== undefined && {
          isGroupTour: filters.isGroupTour,
        }),
        ...(filters?.isBestSeller !== undefined && {
          isBestSeller: filters.isBestSeller,
        }),
      },
      include: {
        category: true,
        departures: {
          where: { startDate: { gte: now } },
          orderBy: { startDate: 'asc' },
          take: 12,
          include: {
            reservations: {
              where: { status: 'held', holdExpiresAt: { gt: now } },
              select: { seats: true },
            },
            _count: { select: { interests: true } },
          },
        },
      },
      orderBy: [{ isBestSeller: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(slug: string) {
    const now = new Date();
    const pkg = await this.prisma.package.findUnique({
      where: { slug },
      include: {
        category: true,
        departures: {
          where: { startDate: { gte: now } },
          orderBy: { startDate: 'asc' },
          include: {
            reservations: {
              where: { status: 'held', holdExpiresAt: { gt: now } },
              select: { seats: true },
            },
            _count: { select: { interests: true } },
          },
        },
      },
    });
    if (!pkg) throw new NotFoundException('Package not found');
    return {
      ...pkg,
      departures: pkg.departures.map((d: any) => ({
        ...d,
        metrics: computeDepartureMetrics({ ...d, package: pkg }, { now }),
      })),
    };
  }

  create(data: any) {
    return this.prisma.package.create({ data });
  }

  update(id: number, data: any) {
    return this.prisma.package.update({ where: { id }, data });
  }

  softDelete(id: number) {
    return this.prisma.package.update({
      where: { id },
      data: { isActive: false },
    });
  }

  getBestSellers() {
    return this.prisma.package.findMany({
      where: { isBestSeller: true, isActive: true },
      include: { category: true },
      take: 6,
    });
  }

  async getUpcomingDepartures() {
    const now = new Date();
    const deps = await this.prisma.departure.findMany({
      where: {
        startDate: { gte: now },
        package: { isActive: true },
      },
      include: {
        package: { include: { category: true } },
        reservations: {
          where: { status: 'held', holdExpiresAt: { gt: now } },
          select: { seats: true },
        },
        _count: { select: { interests: true } },
      },
      orderBy: { startDate: 'asc' },
      take: 24,
    });
    return deps.map((d: any) => ({
      ...d,
      metrics: computeDepartureMetrics(d, { now }),
    }));
  }

  async findBySlug(slug: string) {
    return this.findOne(slug);
  }
}
