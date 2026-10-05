import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  /** Public listing. `all=true` is used by the admin to see hidden ones too. */
  findAll(includeHidden = false) {
    return this.prisma.category.findMany({
      where: includeHidden ? undefined : { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { packages: true } } },
    });
  }

  findOne(id: number) {
    return this.prisma.category.findUnique({ where: { id } });
  }

  create(data: {
    name: string;
    slug: string;
    image?: string;
    sortOrder?: number;
  }) {
    return this.prisma.category.create({ data });
  }

  update(id: number, data: any) {
    return this.prisma.category.update({ where: { id }, data });
  }

  remove(id: number) {
    return this.prisma.category.delete({ where: { id } });
  }
}
