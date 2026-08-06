// Seeds the rental fleet shown on /bikes. Idempotent (upsert by slug).
// Specs are manufacturer figures; day rates reflect the 2026 Leh market.
// Run: npx ts-node prisma/seed-bikes.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const bikes = [
  {
    slug: 'royal-enfield-himalayan-450',
    name: 'Himalayan 450', brand: 'Royal Enfield', category: 'adventure',
    engineCc: 452, power: '40 bhp', torque: '40 Nm', weightKg: 196,
    seatHeightMm: 825, groundClearance: 230, fuelTankL: 17, mileage: '30-32 kmpl',
    pricePerDay: 2500, upgradePrice: 0, isIncluded: true,
    bestFor: 'The default choice for Ladakh — liquid-cooled, torquey and built for exactly this terrain.',
    description: 'Our workhorse and the bike most riders finish the trip praising. The liquid-cooled Sherpa engine does not lose its temper on long climbs to Khardung La, 230mm of ground clearance shrugs off the broken sections after Pang, and ride-by-wire keeps the throttle predictable in thin air.',
    features: ['Liquid-cooled Sherpa engine', 'Switchable rear ABS', 'Ride-by-wire throttle', '230mm ground clearance', 'Tripper navigation pod', '21" front wheel'],
    rating: 4.9, sortOrder: 1,
  },
  {
    slug: 'ktm-390-adventure',
    name: '390 Adventure', brand: 'KTM', category: 'premium',
    engineCc: 373, power: '43 bhp', torque: '37 Nm', weightKg: 177,
    seatHeightMm: 830, groundClearance: 200, fuelTankL: 14.5, mileage: '28-30 kmpl',
    pricePerDay: 3200, upgradePrice: 7000, isIncluded: false,
    bestFor: 'Experienced riders who want power and electronics over outright comfort.',
    description: 'The fastest bike in our fleet and the most fun on tarmac — the Manali–Leh highway suits it perfectly. Cornering ABS and traction control are genuinely useful on wet passes. It is lighter than the Himalayan but firmer, so pick it if you ride hard and do not mind a stiffer seat.',
    features: ['Switchable off-road ABS', 'Traction control', 'TFT dash with turn-by-turn', 'Adjustable WP suspension', 'Slipper clutch'],
    rating: 4.7, sortOrder: 2,
  },
  {
    slug: 'bmw-g-310-gs',
    name: 'G 310 GS', brand: 'BMW Motorrad', category: 'premium',
    engineCc: 313, power: '34 bhp', torque: '28 Nm', weightKg: 175,
    seatHeightMm: 835, groundClearance: 220, fuelTankL: 11, mileage: '30 kmpl',
    pricePerDay: 4500, upgradePrice: 25000, isIncluded: false,
    bestFor: 'Riders who want the premium badge and the most refined ride on the road.',
    description: 'The most refined machine we run. Smooth, planted at highway speed and beautifully finished. The trade-off is an 11-litre tank — on the long empty stretches like Pang to Sarchu you will plan fuel more carefully than everyone else.',
    features: ['Ride-by-wire', 'Dual-channel ABS', 'Adjustable levers', 'Premium build quality', 'Low seat option'],
    rating: 4.6, sortOrder: 3,
  },
  {
    slug: 'royal-enfield-classic-350',
    name: 'Classic 350', brand: 'Royal Enfield', category: 'cruiser',
    engineCc: 349, power: '20 bhp', torque: '27 Nm', weightKg: 195,
    seatHeightMm: 805, groundClearance: 170, fuelTankL: 13, mileage: '35-40 kmpl',
    pricePerDay: 1800, upgradePrice: 0, isIncluded: false,
    bestFor: 'Riders who want the classic thump and mostly sealed roads.',
    description: 'The nostalgic Ladakh choice and still the most comfortable cruiser on a straight highway. The J-series engine is far smoother than the old UCE. Be honest with yourself though: 170mm of ground clearance and a low-slung frame make the rough water crossings harder work than on the Himalayan.',
    features: ['J-series engine, low vibration', 'Best fuel economy in the fleet', 'Lowest seat height', 'Comfortable touring saddle', 'Dual-channel ABS'],
    rating: 4.5, sortOrder: 4,
  },
  {
    slug: 'royal-enfield-himalayan-411',
    name: 'Himalayan 411', brand: 'Royal Enfield', category: 'adventure',
    engineCc: 411, power: '24.3 bhp', torque: '32 Nm', weightKg: 199,
    seatHeightMm: 800, groundClearance: 220, fuelTankL: 15, mileage: '30 kmpl',
    pricePerDay: 2000, upgradePrice: 0, isIncluded: false,
    bestFor: 'First-time Ladakh riders who want forgiving, unintimidating power.',
    description: 'The bike that made Ladakh accessible to ordinary riders. Slower than the 450 but that is the point — soft power delivery and a low 800mm seat make it easy to manage on loose gravel. Simple, air-cooled and repairable by any mechanic between Leh and Manali.',
    features: ['Air-cooled, easy to repair anywhere', 'Low 800mm seat', '220mm ground clearance', 'Long-travel suspension', 'Built-in luggage mounts'],
    rating: 4.6, sortOrder: 5,
  },
  {
    slug: 'hero-xpulse-200-4v',
    name: 'Xpulse 200 4V', brand: 'Hero', category: 'lightweight',
    engineCc: 199, power: '18.9 bhp', torque: '17.35 Nm', weightKg: 158,
    seatHeightMm: 823, groundClearance: 220, fuelTankL: 13, mileage: '35-40 kmpl',
    pricePerDay: 1500, upgradePrice: 0, isIncluded: false,
    bestFor: 'Lighter riders and anyone who wants to actually go off-road.',
    description: 'The lightest bike we offer at 158kg, which matters enormously the first time you have to pick it up in a river crossing. Underpowered two-up on the long climbs, but solo it is the most playful thing on dirt and the cheapest to run.',
    features: ['Lightest in the fleet at 158kg', '21" front wheel', '220mm ground clearance', 'Long-travel suspension', 'Excellent fuel economy'],
    rating: 4.4, sortOrder: 6,
  },
];

async function main() {
  for (const b of bikes) {
    const { slug, ...rest } = b;
    await prisma.bike.upsert({ where: { slug }, update: rest, create: { slug, ...rest } });
  }
  console.log(`Seeded ${bikes.length} bikes.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
