import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PackagesService {
  constructor(private prisma: PrismaService) {}

  findAll(filters?: {
    categoryId?: number;
    isGroupTour?: boolean;
    isBestSeller?: boolean;
  }) {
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
          where: { startDate: { gte: new Date() } },
          orderBy: { startDate: 'asc' },
          take: 3,
        },
      },
      orderBy: [{ isBestSeller: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(slug: string) {
    const pkg = await this.prisma.package.findUnique({
      where: { slug },
      include: {
        category: true,
        departures: {
          where: { startDate: { gte: new Date() } },
          orderBy: { startDate: 'asc' },
        },
      },
    });
    if (!pkg) throw new NotFoundException('Package not found');
    return pkg;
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

  getUpcomingDepartures() {
    return this.prisma.departure.findMany({
      where: {
        startDate: { gte: new Date() },
        package: { isActive: true },
      },
      include: {
        package: { include: { category: true } },
      },
      orderBy: { startDate: 'asc' },
      take: 12,
    });
  }
  async findBySlug(slug: string) {
    const pkg = await this.prisma.package.findUnique({
      where: { slug },
      include: { category: true, departures: true },
    });
    if (!pkg) throw new Error("Package not found");
    return pkg;
  }
}
