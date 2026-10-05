/**
 * "Turtuk and Pangong Circuit" was filed under Photography — the original
 * seed walked category ids sequentially (13,14,15,16,...) and landed there.
 * It is a Leh-to-Leh bike circuit, so it belongs under Bike Trips alongside
 * the 7D trip. Idempotent.
 */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const bike = await prisma.category.findFirst({ where: { name: 'Bike Trips' } });
  if (!bike) throw new Error('Bike Trips category missing');

  const moved = await prisma.package.updateMany({
    where: { slug: 'turtuk-pangong-circuit' },
    data: { categoryId: bike.id },
  });
  console.log(`  Turtuk and Pangong Circuit -> Bike Trips (${moved.count} updated)`);

  // Now safe to retire Photography.
  const photo = await prisma.category.findFirst({ where: { name: 'Photography' } });
  if (photo) {
    const left = await prisma.package.count({ where: { categoryId: photo.id } });
    if (left === 0) {
      await prisma.category.update({ where: { id: photo.id }, data: { isActive: false } });
      console.log('  Photography: hidden (0 packages)');
    } else {
      console.log(`  Photography: still has ${left} package(s) — left alone`);
    }
  }

  const live = await prisma.category.findMany({ where: { isActive: true }, select: { name: true }, orderBy: { sortOrder: 'asc' } });
  console.log(`\n${live.length} public categories: ${live.map(c => c.name).join(', ')}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
