// Upserts the 9 homepage circle categories so each can carry an uploaded photo.
// Idempotent — safe to re-run. Does not touch existing categories or packages.
// Run: npx ts-node prisma/seed-circle-categories.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Names must match the hardcoded list in frontend/components/home/CategoryCircles.tsx —
// the component looks up images by category name.
const circles = [
  { name: 'Umling La',     slug: 'umling-la',     sortOrder: 101 },
  { name: 'Ladakh',        slug: 'ladakh',        sortOrder: 102 },
  { name: 'Zanskar',       slug: 'zanskar',       sortOrder: 103 },
  { name: 'Spiti',         slug: 'spiti',         sortOrder: 104 },
  { name: 'Treks',         slug: 'treks',         sortOrder: 105 },
  { name: 'Nubra',         slug: 'nubra',         sortOrder: 106 },
  { name: 'Pangong',       slug: 'pangong',       sortOrder: 107 },
  { name: 'Biking',        slug: 'biking',        sortOrder: 108 },
  { name: 'All Girls',     slug: 'all-girls',     sortOrder: 109 },
];

async function main() {
  for (const c of circles) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder },
      create: c,
    });
  }
  const count = await prisma.category.count();
  console.log(`Done. ${circles.length} circle categories upserted, ${count} categories total.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
