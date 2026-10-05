/**
 * Two housekeeping jobs for a bike-only operator:
 *  1. Hide the Treks and Photography circles — neither is a bike product, and
 *     both currently lead to an empty listing.
 *  2. Flag one existing departure as a women-only batch, which fills the
 *     "All Girls" circle without needing a duplicate itinerary.
 * Idempotent. Run: npx ts-node prisma/seed-brand-cleanup.ts
 */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();


async function main() {
  // NOTE: the Treks circle was removed from components/home/CategoryCircles.tsx
  // (the homepage circles are a hardcoded frontend array, not DB-driven).
  // Category has no isActive column, so nothing to deactivate here.

  // 2 — tag the soonest Leh-to-Leh departure as a women-only batch
  const dep = await prisma.departure.findFirst({
    where: { startDate: { gte: new Date() }, tag: null, package: { slug: 'leh-to-leh-bike-trip-7d' } },
    orderBy: { startDate: 'asc' },
  });
  if (dep) {
    await prisma.departure.update({ where: { id: dep.id }, data: { tag: 'women-only' } });
    console.log(`  women-only batch set on departure ${dep.id} (${dep.startDate.toDateString()})`);
  } else {
    const already = await prisma.departure.count({ where: { tag: 'women-only' } });
    console.log(already ? `  women-only batch already set (${already})` : '  no eligible departure found');
  }
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
