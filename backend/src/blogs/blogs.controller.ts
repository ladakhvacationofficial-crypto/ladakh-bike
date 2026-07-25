import {
  Controller, Get, Post, Put, Delete, Body, Param, Headers,
  ParseIntPipe, UnauthorizedException,
} from '@nestjs/common';
import { BlogsService } from './blogs.service';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Get()
  findAll() {
    return this.blogsService.findAll();
  }

  // Admin list (all incl. drafts). Placed before :slug so it isn't shadowed.
  @Get('admin/all')
  findAllAdmin(@Headers('authorization') auth: string) {
    guard(auth);
    return this.blogsService.findAllAdmin();
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.blogsService.findBySlug(slug);
  }

  @Post()
  create(@Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    return this.blogsService.create(body);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any, @Headers('authorization') auth: string) {
    guard(auth);
    return this.blogsService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Headers('authorization') auth: string) {
    guard(auth);
    return this.blogsService.remove(id);
  }
}
