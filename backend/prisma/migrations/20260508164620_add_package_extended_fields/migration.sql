-- AlterTable
ALTER TABLE "Departure" ADD COLUMN     "endLocation" TEXT,
ADD COLUMN     "startLocation" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'available';

-- AlterTable
ALTER TABLE "Package" ADD COLUMN     "bikeOptions" JSONB,
ADD COLUMN     "bookingAmount" INTEGER NOT NULL DEFAULT 5000,
ADD COLUMN     "cancellationPolicy" JSONB,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "endPoint" TEXT,
ADD COLUMN     "isFeatured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "maxAltitude" TEXT,
ADD COLUMN     "minAge" INTEGER,
ADD COLUMN     "nights" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "rating" DOUBLE PRECISION DEFAULT 4.8,
ADD COLUMN     "reviewCount" INTEGER DEFAULT 0,
ADD COLUMN     "startPoint" TEXT,
ADD COLUMN     "tagline" TEXT;
