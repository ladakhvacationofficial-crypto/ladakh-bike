// Seeds a target keyword per page so the SEO analyzer can score on-page relevance.
// Idempotent. Run: npx ts-node prisma/seed-keywords.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const targets = [
  { path: '/',                    keyword: 'ladakh bike trip',              secondary: 'leh ladakh motorcycle tour' },
  { path: '/packages',            keyword: 'ladakh bike trip packages',     secondary: 'leh ladakh tour packages' },
  { path: '/custom-trip',         keyword: 'custom ladakh bike trip',       secondary: 'private ladakh motorcycle tour' },
  { path: '/about',               keyword: 'ladakh bike tour operator',     secondary: 'srinagar motorcycle tour company' },
  { path: '/contact',             keyword: 'contact ladakh tour operator',  secondary: 'ladakh bike trip enquiry' },
  { path: '/faq',                 keyword: 'ladakh bike trip faq',          secondary: 'ladakh permits altitude questions' },
  { path: '/blogs',               keyword: 'ladakh travel guide blog',      secondary: 'ladakh riding tips' },
  { path: '/gallery',             keyword: 'ladakh bike trip photos',       secondary: 'pangong nubra photos' },
  { path: '/reviews',             keyword: 'ladakh bike trip reviews',      secondary: 'welcome to ladakh reviews' },
  { path: '/cancellation-policy', keyword: 'ladakh trip cancellation policy', secondary: 'refund policy ladakh tour' },
  { path: '/privacy-policy',      keyword: 'privacy policy',                secondary: null },
  { path: '/terms',               keyword: 'terms of service',              secondary: null },
];

async function main() {
  for (const t of targets) {
    await prisma.keywordTarget.upsert({
      where: { path: t.path },
      update: { keyword: t.keyword, secondary: t.secondary },
      create: t,
    });
  }
  console.log(`Seeded ${targets.length} keyword targets.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
