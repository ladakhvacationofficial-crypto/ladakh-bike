/**
 * Retires categories that are not bike products for a bike-only operator.
 * Hidden, not deleted — fully reversible by flipping isActive back to true.
 * Refuses to hide a category that still has packages attached.
 * Run: npx ts-node prisma/seed-hide-offbrand.ts
 */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const OFF_BRAND = ['Treks', 'Photography'];

async function main() {
  for (const name of OFF_BRAND) {
    const c = await prisma.category.findFirst({ where: { name } });
    if (!c) { console.log(`  ${name}: not found`); continue; }
    const pkgs = await prisma.package.count({ where: { categoryId: c.id } });
    if (pkgs > 0) { console.log(`  ${name}: has ${pkgs} package(s) — LEFT ALONE`); continue; }
    await prisma.category.update({ where: { id: c.id }, data: { isActive: false } });
    console.log(`  ${name}: hidden (0 packages)`);
  }
  const live = await prisma.category.count({ where: { isActive: true } });
  console.log(`\n${live} categories still public.`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
