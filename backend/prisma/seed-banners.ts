// Seeds default homepage promo banners (only when the table is empty).
// Run: npx ts-node prisma/seed-banners.ts
//
// REWRITTEN 2026-12-12. The href and the price are now DERIVED from the
// package at run time and must never be hardcoded here again. Both hardcoded
// values in the original had already drifted, and neither was caught because
// this script has never been run against production:
//
//   - 'zanskar-valley-bike-expedition' was advertised at Rs 34,000. The live
//     package at that slug costs Rs 44,999 -- seed-new-routes.ts overwrote the
//     6N/7D Kargil->Padum trip with the 8N/9D one, exactly the collision that
//     open issue 9 warned about. Running this file would have published a
//     Rs 10,999 understatement onto the homepage of a commercial site.
//   - 'leh-ladakh-bike-trip-srinagar' no longer exists at all; that URL 404s.
//     The live equivalent is 'srinagar-leh-manali-expedition' (9N/10D,
//     Rs 41,999), which is what banner 2 now points at.
//
// A banner whose package is missing now FAILS THE WHOLE RUN rather than
// publishing a dead link. Nothing is written unless every slug resolves.
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Copy is the owner's; only the target slug is engineering's concern.
const banners = [
  {
    slug: 'zanskar-valley-bike-expedition',
    title: 'Zanskar Valley Bike Expedition',
    subtitle: 'The most remote motorcycle route in India.',
    tag: 'BIKE & BACKPACKING TRIPS',
    ctaText: 'Explore Packages',
    gradient: 'linear-gradient(135deg, #0d4f3c 0%, #1a7a5e 40%, #0d6b8c 100%)',
    sortOrder: 1,
  },
  {
    slug: 'srinagar-leh-manali-expedition',
    title: 'Leh Ladakh Bike Trip from Srinagar',
    subtitle: 'Expert-guided group departures every week.',
    tag: 'MOST POPULAR ROUTE',
    ctaText: 'View Package',
    gradient: 'linear-gradient(135deg, #1B4FE4 0%, #0A1628 100%)',
    sortOrder: 2,
  },
];

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

async function main() {
  const count = await prisma.banner.count();
  if (count > 0) {
    console.log(`Skipped — ${count} banners already exist.`);
    return;
  }

  const rows: any[] = [];
  const missing: string[] = [];

  for (const { slug, ...rest } of banners) {
    const pkg = await prisma.package.findUnique({
      where: { slug },
      select: { slug: true, discountedPrice: true },
    });
    if (!pkg) {
      missing.push(slug);
      continue;
    }
    rows.push({ ...rest, price: inr(pkg.discountedPrice), ctaHref: `/packages/${slug}` });
  }

  if (missing.length) {
    throw new Error(
      `Refusing to seed banners — no package exists for slug(s): ${missing.join(', ')}.\n` +
        `A banner pointing at a missing package is a 404 on the homepage. Repoint it at a ` +
        `live slug (check /packages) or drop the banner, then re-run.`,
    );
  }

  for (const row of rows) await prisma.banner.create({ data: row });
  console.log(`Seeded ${rows.length} banners:`);
  for (const r of rows) console.log(`  ${r.ctaHref} — ${r.price}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
