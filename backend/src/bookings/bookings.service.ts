import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  create(data: {
    firstName: string;
    lastName?: string;
    email: string;
    phone: string;
    tripType?: string;
    destination?: string;
    message?: string;
    packageId?: number;
  }) {
    return this.prisma.booking.create({
      data: { ...data, lastName: data.lastName || '' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: { package: { select: { title: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  findByStatus(status: string) {
    return this.prisma.booking.findMany({
      where: { status },
      include: { package: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  updateStatus(id: number, status: string) {
    return this.prisma.booking.update({ where: { id }, data: { status } });
  }
}
