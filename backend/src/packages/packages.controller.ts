import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { PackagesService } from './packages.service';

@Controller('packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Get()
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('isGroupTour') isGroupTour?: string,
    @Query('isBestSeller') isBestSeller?: string,
  ) {
    return this.packagesService.findAll({
      ...(categoryId && { categoryId: parseInt(categoryId) }),
      ...(isGroupTour !== undefined && {
        isGroupTour: isGroupTour === 'true',
      }),
      ...(isBestSeller !== undefined && {
        isBestSeller: isBestSeller === 'true',
      }),
    });
  }


  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.packagesService.findBySlug(slug);
  }

  @Get('best-sellers')
  getBestSellers() {
    return this.packagesService.getBestSellers();
  }

  @Get('upcoming-departures')
  getUpcomingDepartures() {
    return this.packagesService.getUpcomingDepartures();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.packagesService.findOne(slug);
  }

  @Post()
  create(@Body() body: any) {
    return this.packagesService.create(body);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.packagesService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.packagesService.softDelete(id);
  }
}
