import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? (value.trim() === '' ? undefined : value.trim()) : value;

export class CreateReservationDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  departureId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  seats: number;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsString()
  @MinLength(6)
  @MaxLength(32)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  phone: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEmail()
  email?: string;

  // Deliberately NOT a fixed whitelist. resolveRiderOptions() derives tier keys
  // from each package's own bikeOptions JSON, so a legitimately configured tier
  // (e.g. a label-derived key) would be rejected by a hardcoded list. The real
  // check lives in reserve(): the mode must match a tier this package offers,
  // which is both stricter and package-aware.
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(40)
  riderMode?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class ToggleInterestDto {
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(120)
  visitorKey?: string;

  @IsOptional()
  @IsIn(['toggle', 'add', 'remove'])
  action?: 'toggle' | 'add' | 'remove';

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(32)
  phone?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEmail()
  email?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['dual', 'solo', 'byob', 'suv', 'standard'])
  riderMode?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['meter', 'waitlist', 'enquiry'])
  source?: 'meter' | 'waitlist' | 'enquiry';
}

export class UpdateReservationStatusDto {
  @IsIn(['held', 'confirmed', 'cancelled', 'expired'])
  status: 'held' | 'confirmed' | 'cancelled' | 'expired';
}

export class CreateDepartureDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  packageId: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  seats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  minSeats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  bookedSeats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  interestedCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  price?: number;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  startLocation?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  endLocation?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  tag?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['available', 'guaranteed', 'filling_fast', 'almost_full', 'sold_out'])
  status?: string;
}

export class UpdateDepartureDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  seats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  minSeats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  bookedSeats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  interestedCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  price?: number;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  startLocation?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  endLocation?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  tag?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['available', 'guaranteed', 'filling_fast', 'almost_full', 'sold_out'])
  status?: string;
}
