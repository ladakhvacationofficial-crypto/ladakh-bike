-- AlterTable
ALTER TABLE "Departure" ADD COLUMN "minSeats" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN "interestedCount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "DepartureInterest" (
    "id" SERIAL NOT NULL,
    "departureId" INTEGER NOT NULL,
    "visitorKey" TEXT,
    "name" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "riderMode" TEXT,
    "source" TEXT NOT NULL DEFAULT 'meter',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DepartureInterest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DepartureInterest_departureId_idx" ON "DepartureInterest"("departureId");

-- CreateIndex
CREATE UNIQUE INDEX "DepartureInterest_departureId_visitorKey_key" ON "DepartureInterest"("departureId", "visitorKey");

-- AddForeignKey
ALTER TABLE "DepartureInterest" ADD CONSTRAINT "DepartureInterest_departureId_fkey" FOREIGN KEY ("departureId") REFERENCES "Departure"("id") ON DELETE CASCADE ON UPDATE CASCADE;
