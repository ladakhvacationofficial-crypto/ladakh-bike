import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BlogsService {
  constructor(private prisma: PrismaService) {}

  // Public: only published, newest first.
  findAll() {
    return this.prisma.blog.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Admin: everything, incl. drafts.
  findAllAdmin() {
    return this.prisma.blog.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findOne(id: number) {
    return this.prisma.blog.findUnique({ where: { id } });
  }

  findBySlug(slug: string) {
    return this.prisma.blog.findUnique({ where: { slug } });
  }

  create(data: any) {
    return this.prisma.blog.create({ data });
  }

  update(id: number, data: any) {
    return this.prisma.blog.update({ where: { id }, data });
  }

  remove(id: number) {
    return this.prisma.blog.delete({ where: { id } });
  }
}
