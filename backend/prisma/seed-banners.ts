// Seeds default homepage promo banners (only when the table is empty).
// Run: npx ts-node prisma/seed-banners.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const banners = [
  { title: 'Zanskar Valley Bike Expedition', subtitle: 'The most remote motorcycle route in India.', tag: 'BIKE & BACKPACKING TRIPS', price: '₹34,000', ctaText: 'Explore Packages', ctaHref: '/packages/zanskar-valley-bike-expedition', gradient: 'linear-gradient(135deg, #0d4f3c 0%, #1a7a5e 40%, #0d6b8c 100%)', sortOrder: 1 },
  { title: 'Leh Ladakh Bike Trip from Srinagar', subtitle: 'Expert-guided group departures every week.', tag: 'MOST POPULAR ROUTE', price: '₹42,000', ctaText: 'View Package', ctaHref: '/packages/leh-ladakh-bike-trip-srinagar', gradient: 'linear-gradient(135deg, #1B4FE4 0%, #0A1628 100%)', sortOrder: 2 },
];

async function main() {
  const count = await prisma.banner.count();
  if (count > 0) { console.log(`Skipped — ${count} banners already exist.`); return; }
  for (const b of banners) await prisma.banner.create({ data: b });
  console.log(`Seeded ${banners.length} banners.`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
