/**
 * Seeds three missing bike itineraries, mirrored on the structure of the
 * existing "Srinagar to Manali Expedition".
 *
 * They are created with isActive:false — DRAFTS. The route geography and day
 * structure are accurate, but PRICES, HOTELS and per-day detail must be
 * reviewed by the operator in Admin → Packages before publishing.
 *
 * Idempotent: upserts by slug.
 * Run: npx ts-node prisma/seed-new-routes.ts
 */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const COMMON = {
  difficulty: 'Moderate to Challenging',
  minAge: 18,
  maxGroupSize: 16,
  isGroupTour: true,
  isActive: false,          // draft — operator publishes after review
  isFeatured: false,
  exclusions: ['Flights', 'Lunches', 'Personal expenses'],
  cancellationPolicy: [
    { days: '30+ days', charge: 'Free', refund: '100%' },
    { days: 'Under 30 days', charge: '25-50%', refund: 'Varies' },
  ],
  bikeOptions: [
    { name: 'RE Himalayan 450', price: 0, included: true },
    { name: 'KTM 390 Adventure', price: 7000 },
    { name: 'BMW G 310 GS', price: 25000 },
  ],
};

const packages = [
  // ─────────────────────────────────────────────────────────────────────────
  // 1. MANALI → SRINAGAR — the existing expedition run in reverse.
  //    Same operation, opposite direction. Riders pick direction by flight price.
  // ─────────────────────────────────────────────────────────────────────────
  {
    slug: 'manali-leh-srinagar-expedition',
    categoryId: 14,   // Expedition
    title: 'Manali to Srinagar Expedition',
    tagline: 'The Himalayan Crossing, West-Bound',
    route: 'Manali to Srinagar',
    startPoint: 'Manali',
    endPoint: 'Srinagar',
    duration: '9N/10D',
    nights: 9,
    originalPrice: 49999,
    discountedPrice: 41999,      // REVIEW: mirrors the east-bound trip
    bookingAmount: 7000,
    maxAltitude: '18,380 ft',
    rating: 4.8,
    reviewCount: 0,
    description:
      'The full Himalayan crossing ridden west-bound: out of Manali over the Baralacha and Tanglang passes into Ladakh, through Nubra and Pangong, then down the Zoji La into Kashmir. Riding this direction means you climb to altitude on day two, so the acclimatisation day in Leh is non-negotiable and built in.',
    highlights: [
      'Atal Tunnel and Baralacha La on day two',
      'Moore Plains and Tanglang La (17,480 ft)',
      'Khardung La, Nubra and Pangong Tso',
      'Descend Zoji La into Kashmir',
      'Finish on Dal Lake, Srinagar',
    ],
    inclusions: [
      'RE Himalayan 450', 'Expert captain', 'Pickup Manali drop Srinagar',
      'Hotels + camps', '18 meals MAP plan', 'All permits', 'Backup + mechanic',
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Manali', altitude: '2050m', distance: '—', meals: 'Dinner',
        activities: ['Arrive in Manali and check in.', 'Briefing, bike allotment and a full documents check.', 'Early night — the ride starts at first light.'] },
      { day: 2, title: 'Manali to Jispa via Atal Tunnel', altitude: '3200m', distance: '140 km', meals: 'Breakfast + Dinner',
        activities: ['Ride out through the Atal Tunnel, bypassing Rohtang.', 'Follow the Chandra river through Sissu and Keylong.', 'Overnight at Jispa to begin acclimatising gently.'] },
      { day: 3, title: 'Jispa to Sarchu via Baralacha La', altitude: '4253m', distance: '90 km', meals: 'Breakfast + Dinner',
        activities: ['Cross Baralacha La (16,040 ft), the first serious pass.', 'Ride past Suraj Tal and the Bharatpur plains.', 'Camp at Sarchu. Expect a cold night and a light appetite — both normal at this altitude.'] },
      { day: 4, title: 'Sarchu to Leh via Tanglang La', altitude: '3500m', distance: '255 km', meals: 'Breakfast + Dinner',
        activities: ['Climb the Gata Loops, then Nakee La and Lachulung La.', 'Cross the Moore Plains — the long, flat, high stretch riders remember.', 'Over Tanglang La (17,480 ft) and down into the Indus valley to Leh.'] },
      { day: 5, title: 'Leh — Rest and Acclimatisation', altitude: '3500m', distance: '—', meals: 'Breakfast + Dinner',
        activities: ['A full rest day. Coming from Manali you have gained altitude fast, so this day is not optional.', 'Easy local riding only: Shanti Stupa, Leh Palace, the main bazaar.', 'Bike servicing and a check before the high passes.'] },
      { day: 6, title: 'Leh to Nubra Valley via Khardung La', altitude: '3048m', distance: '125 km', meals: 'Breakfast + Dinner',
        activities: ['Ride Khardung La (18,380 ft), the highest pass on the trip.', 'Descend into the Nubra valley and the Hunder dunes.', 'Optional double-humped camel ride at Hunder.'] },
      { day: 7, title: 'Nubra to Pangong Tso via Shyok', altitude: '4350m', distance: '160 km', meals: 'Breakfast + Dinner',
        activities: ['Take the Shyok river road — rough, remote and the best riding of the trip.', 'First sight of Pangong Tso and its changing blues.', 'Overnight in camps on the lake shore.'] },
      { day: 8, title: 'Pangong to Leh via Chang La', altitude: '3500m', distance: '225 km', meals: 'Breakfast + Dinner',
        activities: ['Cross Chang La (17,590 ft) on the way back.', 'Stop at Thiksey and Shey monasteries in the Indus valley.', 'Last night in Leh.'] },
      { day: 9, title: 'Leh to Kargil via Lamayuru', altitude: '2676m', distance: '220 km', meals: 'Breakfast + Dinner',
        activities: ['Ride the Magnetic Hill and Sangam, where the Indus and Zanskar meet.', 'Lamayuru moonland and monastery.', 'Over Fotu La and Namika La into Kargil.'] },
      { day: 10, title: 'Kargil to Srinagar via Zoji La, departure', altitude: '1585m', distance: '205 km', meals: 'Breakfast',
        activities: ['Pay respects at the Kargil War Memorial, Drass.', 'Descend the Zoji La — unpaved and demanding, ridden in the harder direction.', 'Arrive Srinagar. Trip ends.'] },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 2. MANALI → LEH one-way — the single most-searched Ladakh bike route.
  // ─────────────────────────────────────────────────────────────────────────
  {
    slug: 'manali-to-leh-bike-trip',
    categoryId: 13,   // Bike Trips
    title: 'Manali to Leh Bike Trip',
    tagline: 'The Classic One-Way Run',
    route: 'Manali to Leh',
    startPoint: 'Manali',
    endPoint: 'Leh',
    duration: '7N/8D',
    nights: 7,
    originalPrice: 42999,
    discountedPrice: 35999,      // REVIEW
    bookingAmount: 6000,
    maxAltitude: '18,380 ft',
    rating: 4.8,
    reviewCount: 0,
    description:
      'The classic one-way Manali to Leh run for riders flying out of Leh. Five high passes in four riding days, a proper acclimatisation day, then Khardung La and Nubra before you fly home. The shortest way to ride the Manali–Leh highway without doubling back.',
    highlights: [
      'Atal Tunnel, Baralacha La, Tanglang La',
      'Gata Loops and the Moore Plains',
      'Sarchu camping at 4253m',
      'Khardung La at 18,380 ft',
      'Nubra valley and the Hunder dunes',
    ],
    inclusions: [
      'RE Himalayan 450', 'Expert captain', 'Pickup Manali drop Leh',
      'Hotels + camps', '14 meals MAP plan', 'All permits', 'Backup + mechanic',
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Manali', altitude: '2050m', distance: '—', meals: 'Dinner',
        activities: ['Arrive, check in, and meet your captain.', 'Bike allotment, documents and a riding briefing.'] },
      { day: 2, title: 'Manali to Jispa via Atal Tunnel', altitude: '3200m', distance: '140 km', meals: 'Breakfast + Dinner',
        activities: ['Through the Atal Tunnel and along the Chandra river.', 'Sissu waterfall and Keylong.', 'Overnight Jispa — the first altitude night.'] },
      { day: 3, title: 'Jispa to Sarchu via Baralacha La', altitude: '4253m', distance: '90 km', meals: 'Breakfast + Dinner',
        activities: ['Cross Baralacha La (16,040 ft).', 'Suraj Tal and the Bharatpur plain.', 'Camp at Sarchu. A short riding day on purpose — altitude, not distance, is the work here.'] },
      { day: 4, title: 'Sarchu to Leh via Tanglang La', altitude: '3500m', distance: '255 km', meals: 'Breakfast + Dinner',
        activities: ['The Gata Loops, Nakee La and Lachulung La back to back.', 'The Moore Plains, then Tanglang La (17,480 ft).', 'Drop into the Indus valley and on to Leh. The longest day of the trip.'] },
      { day: 5, title: 'Leh — Rest and Acclimatisation', altitude: '3500m', distance: '—', meals: 'Breakfast + Dinner',
        activities: ['Mandatory rest day after a fast gain in altitude.', 'Light local riding: Shanti Stupa, Leh Palace, the bazaar.', 'Bikes serviced and checked.'] },
      { day: 6, title: 'Leh to Nubra Valley via Khardung La', altitude: '3048m', distance: '125 km', meals: 'Breakfast + Dinner',
        activities: ['Khardung La (18,380 ft) — the highest point of the trip.', 'Down into Nubra and the Hunder sand dunes.', 'Optional camel ride, overnight in Nubra.'] },
      { day: 7, title: 'Nubra back to Leh', altitude: '3500m', distance: '125 km', meals: 'Breakfast + Dinner',
        activities: ['Return over Khardung La to Leh.', 'Diskit monastery on the way out.', 'Afternoon free in Leh; farewell dinner.'] },
      { day: 8, title: 'Departure from Leh', altitude: '3500m', distance: '—', meals: 'Breakfast',
        activities: ['Bikes handed back.', 'Transfer to Leh airport. Trip ends.'] },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 3. ZANSKAR — the circle the homepage already advertises.
  // ─────────────────────────────────────────────────────────────────────────
  {
    // SLUG CHANGED 2026-12-12 -- do not change it back.
    // This entry used to carry slug 'zanskar-valley-bike-expedition', which is the
    // slug of the LIVE package created by seed.ts (6N/7D, Kargil -> Padum via the
    // Suru valley, Rs 34,000). This file upserts by slug (line ~203), so running it
    // would have overwritten that live row IN PLACE -- same package id, so its
    // departures and any bookings would have stayed attached while the trip they
    // describe silently became a different, longer, more expensive one. Nobody hit
    // it only because this file is not wired into package.json and is run by hand.
    //
    // The two are really the same route at two lengths (both run Suru / Pensi La /
    // Padum), so this is a draft variant, not a second product. It now has its own
    // slug and will create its own row. Decide which of the two you actually want
    // to sell before running this, and retire the other one in the admin panel
    // rather than by overwriting it from a seed.
    slug: 'zanskar-leh-circuit-8n9d',
    categoryId: 19,   // Zanskar — fills the homepage circle that led nowhere
    title: 'Zanskar Valley Bike Expedition',
    tagline: 'The Valley Most Riders Skip',
    route: 'Leh to Zanskar to Leh',
    startPoint: 'Leh',
    endPoint: 'Leh',
    duration: '8N/9D',
    nights: 8,
    originalPrice: 52999,
    discountedPrice: 44999,      // REVIEW
    bookingAmount: 7000,
    maxAltitude: '14,436 ft',
    rating: 4.9,
    reviewCount: 0,
    description:
      'Zanskar is the emptiest riding in Ladakh — the Suru valley, Pensi La, and Padum, where the road runs out and the monasteries cling to cliffs. Far fewer bikes than the Leh circuit, longer gaps between fuel, and scenery that most Ladakh riders never see. This is a route for people who have already done the standard loop.',
    highlights: [
      'Suru valley under Nun and Kun peaks',
      'Rangdum, the most remote stop in Ladakh',
      'Pensi La into Zanskar',
      'Karsha and Phugtal monasteries',
      'Long empty stretches with almost no traffic',
    ],
    inclusions: [
      'RE Himalayan 450', 'Expert captain', 'Pickup and drop Leh',
      'Hotels + camps', '16 meals MAP plan', 'All permits', 'Backup + mechanic',
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Leh', altitude: '3500m', distance: '—', meals: 'Dinner',
        activities: ['Arrive Leh and rest. No riding today — altitude first.', 'Evening briefing and documents.'] },
      { day: 2, title: 'Leh — Acclimatisation', altitude: '3500m', distance: '—', meals: 'Breakfast + Dinner',
        activities: ['Full acclimatisation day before a remote route.', 'Short local ride, bike allotment and checks.', 'Shanti Stupa and the Leh bazaar.'] },
      { day: 3, title: 'Leh to Kargil via Lamayuru', altitude: '2676m', distance: '220 km', meals: 'Breakfast + Dinner',
        activities: ['Magnetic Hill and the Indus–Zanskar confluence at Sangam.', 'Lamayuru moonland and monastery.', 'Over Fotu La and Namika La to Kargil.'] },
      { day: 4, title: 'Kargil to Rangdum via Suru Valley', altitude: '3657m', distance: '130 km', meals: 'Breakfast + Dinner',
        activities: ['Turn south into the Suru valley — green, wide and almost empty.', 'Nun and Kun (7,000m+) stay in view most of the day.', 'Overnight at Rangdum, one of the most isolated settlements in Ladakh.'] },
      { day: 5, title: 'Rangdum to Padum via Pensi La', altitude: '3505m', distance: '110 km', meals: 'Breakfast + Dinner',
        activities: ['Cross Pensi La (14,436 ft), the gateway to Zanskar.', 'Views over the Drang-Drung glacier.', 'Arrive Padum, the main town of Zanskar.'] },
      { day: 6, title: 'Padum — Zanskar Exploration', altitude: '3505m', distance: '60 km', meals: 'Breakfast + Dinner',
        activities: ['Ride out to Karsha monastery, the largest in Zanskar.', 'Stongdey and the Zanskar river valley.', 'A deliberately light day — fuel and spares are scarce here, so the bikes get checked.'] },
      { day: 7, title: 'Padum back to Rangdum', altitude: '3657m', distance: '110 km', meals: 'Breakfast + Dinner',
        activities: ['Re-cross Pensi La in the opposite light.', 'Long empty stretches with almost no traffic.', 'Overnight Rangdum.'] },
      { day: 8, title: 'Rangdum to Kargil, on to Leh', altitude: '3500m', distance: '220 km', meals: 'Breakfast + Dinner',
        activities: ['Back down the Suru valley to Kargil.', 'Continue to Leh via Fotu La. A long final riding day.', 'Farewell dinner in Leh.'] },
      { day: 9, title: 'Departure from Leh', altitude: '3500m', distance: '—', meals: 'Breakfast',
        activities: ['Bikes handed back.', 'Transfer to Leh airport. Trip ends.'] },
    ],
  },
];

async function main() {
  for (const p of packages) {
    const { slug, categoryId, ...rest } = p as any;
    const data: any = { ...COMMON, ...rest, slug, category: { connect: { id: categoryId } } };
    await prisma.package.upsert({ where: { slug }, update: data, create: data });
    console.log(`  upserted (draft): ${p.title}`);
  }
  console.log(`\n${packages.length} itineraries staged as DRAFTS (isActive:false).`);
  console.log('Review prices, hotels and day detail in Admin -> Packages, then publish.');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
