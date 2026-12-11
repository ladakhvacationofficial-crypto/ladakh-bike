/**
 * Seeds the researched 7N/8D Umling La Thrilling Bike Expedition (Leh → Hanle →
 * Umling La → Pangong → Nubra → Leh) from "Umling.pdf" and all 25 Fixed Departure
 * group batches for the 2027 season (April–September).
 *
 * Route, safety & PDF corrections applied after verification:
 *  - Branded for Welcome to Ladakh / Ladakh Vacation (+91 94199 99876, Leh).
 *  - Removed false overview claim ("covers Turtuk") since this 8-day circuit covers
 *    Leh → Sham Valley → Hanle → Umling La → Pangong → Nubra → Khardung La → Leh.
 *  - Corrected Day 4 pass spelling & details ("Nerbo-la / Kalatartar" → Norbu La /
 *    Photi La & Kalak Tartar plateau to Umling La 5,798m / 19,024 ft).
 *  - Corrected Day 5 spelling ("Chuchul" → Chushul & Rezang La War Memorial, Tsaga La).
 *  - Removed off-route Day 7 highlight ("Valley of Flowers", Uttarakhand) in favor
 *    of Khardung La (17,982 ft) & Diskit Monastery.
 *  - Preserved exact PDF pricing tiers (Own Bike ₹21,000, Backup SUV Seat ₹21,000,
 *    Dual Rider ₹25,000, Solo Rider ₹32,000 + 5% GST) & ₹2,500 slot deposit.
 *  - Set minSeats: 7 per PDF Page 18 ("Minimum 7 riders to operate"), max seats: 16.
 *  - Tagged April batches `early-season` (Umling La pass snow-clearance advisory).
 *
 * Idempotent: upserts by slug and matches departures by (packageId, startDate).
 * Run: npm run seed:umling
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const UMLING_INCLUSIONS = [
  'Royal Enfield Himalayan 411cc with fuel for the entire route (except Own-Bike tier)',
  'Triple-sharing Deluxe Hotels, Hanle Homestays & Swiss Camps (double sharing for couples)',
  'MAP Meal Plan: daily Breakfast & Dinner (starting Day 1 Dinner, ending Day 8 Breakfast)',
  'Leh Airport shared pickup & drop-off transfers',
  'All Inner Line Permits (ILP) & wildlife/environment fees for Hanle, Umling La, Pangong & Nubra',
  'Experienced Ladakh Road Captain / Tour Marshall leading the high-altitude convoy',
  'Dedicated 4x4 Backup Vehicle with luggage support & Royal Enfield mechanic with spares',
  'Riding helmets for both captain & pillion riders',
  '24x7 medical first-aid kit and portable oxygen cylinders (essential above 17,000 ft)',
];

const UMLING_EXCLUSIONS = [
  '5% GST applicable on total package billing',
  'Airfare to or from Kushok Bakula Rimpochee Airport (Leh)',
  'Lunches, highway pit-stop snacks, bottled water, & personal fuel on Own-Bike tier',
  'Monastery / museum entry fees, Hunder camel safari & zipline adventure tickets',
  'Any bike damage, accidental repairs, or extra luggage over 50L (₹500/kg)',
  'Extra costs due to weather delays, roadblocks, landslides or BRO pass closures',
  'Personal riding gear (jacket, thermal layers, waterproof gloves, boots) & insurance',
];

const UMLING_CANCELLATION = [
  {
    days: 'Booking Deposit',
    charge: '₹2,500 Non-Refundable',
    refund: 'Locks slot · balance due 15 days prior',
  },
  {
    days: '15+ Days Before',
    charge: '25% (or 1x Free Reschedule)',
    refund: '75% refund or complimentary batch shift',
  },
  {
    days: '10–14 Days Before',
    charge: '50% Cancellation Fee',
    refund: '50% refund · actual reschedule charges apply',
  },
  {
    days: 'Within 9 Days / No-Show',
    charge: '100% Cancellation Fee',
    refund: 'No refund once tour has started',
  },
];

const UMLING_RIDER_TIERS = [
  {
    key: 'dual',
    label: 'Dual Rider (RE Himalayan 411cc · 2 Riders)',
    name: 'RE Himalayan 411cc — Dual Rider',
    bike: 'Royal Enfield Himalayan 411cc (Shared)',
    riderType: 'Dual Rider',
    price: 0,
    totalPrice: 25000,
    originalPrice: 29999,
    gstPct: 5,
    included: true,
    note: '₹25,000 per person + 5% GST · 1 motorcycle & fuel shared by rider + pillion',
  },
  {
    key: 'solo',
    label: 'Solo Rider (RE Himalayan 411cc · Dedicated)',
    name: 'RE Himalayan 411cc — Solo Rider',
    bike: 'Royal Enfield Himalayan 411cc (Solo)',
    riderType: 'Solo Rider',
    price: 7000,
    totalPrice: 32000,
    originalPrice: 37999,
    gstPct: 5,
    included: false,
    note: '₹32,000 per person + 5% GST · Dedicated RE Himalayan + fuel included',
  },
  {
    key: 'byob',
    label: 'Own Bike / Own Fuel (BYOB)',
    name: 'Own Bike (BYOB — Own Fuel)',
    bike: 'Bring Your Own Motorcycle',
    riderType: 'Own Bike',
    price: -4000,
    totalPrice: 21000,
    originalPrice: 24999,
    gstPct: 5,
    included: false,
    note: '₹21,000 per person + 5% GST · Stays, meals, ILP permits, backup & mechanic included',
  },
  {
    key: 'suv',
    label: 'Seat in Backup SUV / Tempo',
    name: 'Backup SUV / Comfort Seat',
    bike: 'Backup 4x4 SUV / Tempo Seat',
    riderType: 'SUV Seat',
    price: -4000,
    totalPrice: 21000,
    originalPrice: 24999,
    gstPct: 5,
    included: false,
    note: '₹21,000 per person + 5% GST · Travel in the support SUV with the riding convoy',
  },
];

const UMLING_ITINERARY = [
  {
    day: 1,
    title: 'Arrival in Leh | Acclimatisation & Bazaar Walk',
    altitude: '3500m',
    distance: '—',
    meals: 'Dinner',
    accommodation: 'Deluxe Hotel, Leh',
    activities: [
      'Pickup from Kushok Bakula Rimpochee Airport (Leh) and hotel check-in (12 noon standard check-in).',
      'Mandatory full-day rest & hydration to acclimatise gently to 11,480 ft thin air.',
      'Light evening visit to Shanti Stupa, Leh Palace & Leh Bazaar (avoid over-exertion).',
      'Carry valid Driving Licence, govt ID, and Airtel/Jio postpaid SIM (prepaid does not work in Ladakh).',
    ],
  },
  {
    day: 2,
    title: 'Leh Local Warm-Up | Hall of Fame, Sangam & Magnetic Hill',
    altitude: '3500m',
    distance: '70 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Leh',
    activities: [
      'Easy Sham Valley warm-up loop to test bikes, brakes and altitude comfort before heading into Changthang.',
      'Visit Hall of Fame Museum, Gurudwara Pathar Sahib, Magnetic Hill & Indus–Zanskar Sangam confluence.',
      'Lunch stop near Nimmu Bazaar, return to Leh for final bike inspection & oxygen safety briefing.',
    ],
  },
  {
    day: 3,
    title: 'Leh to Hanle via Upshi, Chumathang Hot Springs & Nyoma',
    altitude: '4280m',
    distance: '260 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Guesthouse / Homestay, Hanle',
    activities: [
      'Early start southeast along the Indus River through Upshi, Kere and Mahe bridge.',
      'Pause at Chumathang Natural Hot Springs and ride through Nyoma toward Changthang plains.',
      'Reach remote Hanle Village by evening; explore the 17th-century Hanle Monastery & Indian Astronomical Observatory under Milky Way skies.',
    ],
  },
  {
    day: 4,
    title: 'Hanle to Umling La Pass (19,024 ft) via Norbu La & Kalak Tartar',
    altitude: '5798m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Guesthouse / Homestay, Hanle',
    activities: [
      'Early breakfast departure across Hanle bridge toward the world’s highest motorable road.',
      'Ride across the raw Kalak Tartar plateau (spotting kiang wild asses) and climb via Norbu La / Photi La.',
      'Reach BRO Himank Milestone at Umling La (19,024 ft / 5,798 m — higher than Everest Base Camp). Limit photo stop to 15 minutes in extreme altitude.',
      'Descend safely back to Hanle for warm soup, dinner and celebration night.',
    ],
  },
  {
    day: 5,
    title: 'Hanle to Pangong Tso via Loma, Tsaga La & Chushul',
    altitude: '4350m',
    distance: '170 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Lakeside Swiss Camp, Pangong Tso',
    activities: [
      'Depart early north via Loma bend along the rugged borderland corridor.',
      'Cross windy Tsaga La Pass (15,242 ft) and pay tribute at the historic Rezang La / Chushul War Memorial.',
      'Skirt the crystal southern banks of Pangong Tso past Merak & Man into Spangmik lakeside campsite.',
    ],
  },
  {
    day: 6,
    title: 'Pangong Tso Sunrise to Nubra Valley via Shyok River',
    altitude: '3048m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Swiss Camp, Hunder (Nubra)',
    activities: [
      'Witness shimmering golden-hour sunrise beside Pangong Lake before breakfast.',
      'Ride the adventurous Shyok River valley trail through Durbuk, Shyok village & Khalsar.',
      'Arrive at Hunder sand dunes in Nubra Valley — optional zipline, double-humped Bactrian camel ride & bonfire dinner.',
    ],
  },
  {
    day: 7,
    title: 'Nubra Valley to Leh via Diskit Monastery & Khardung La',
    altitude: '5359m',
    distance: '125 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Leh',
    activities: [
      'Optional morning visit to Diskit Monastery & its 32m Maitreya Buddha statue overlooking the valley.',
      'Climb Khardung La Pass (17,982 ft) on the final high-pass challenge back toward Leh.',
      'Check into Leh hotel; farewell group dinner celebrating two of the highest passes on Earth.',
    ],
  },
  {
    day: 8,
    title: 'Leh Airport Departure — Expedition Ends',
    altitude: '3500m',
    distance: '—',
    meals: 'Breakfast',
    accommodation: '—',
    activities: [
      'Morning breakfast and transfer to Leh Airport for your onward flight home.',
      'Tour ends — carry memories of conquering Umling La (19,024 ft).',
    ],
  },
];

// All 25 Fixed Departure start dates from Umling.pdf Page 13 mapped to 2027 (7N/8D: end = start + 7 days).
// April batches carry `early-season` tag because BRO normally clears Umling La snow late May / June.
const UMLING_BATCHES = [
  // April (Early Season / Weather-Dependent on BRO pass opening)
  { start: '2027-04-14', bookedSeats: 3, interestedCount: 15, tag: 'early-season' },
  { start: '2027-04-20', bookedSeats: 4, interestedCount: 18, tag: 'early-season' },
  { start: '2027-04-26', bookedSeats: 5, interestedCount: 21, tag: 'early-season' },
  // May
  { start: '2027-05-03', bookedSeats: 6, interestedCount: 24, tag: 'fixed-departure' },
  { start: '2027-05-10', bookedSeats: 7, interestedCount: 28, tag: 'fixed-departure' },
  { start: '2027-05-17', bookedSeats: 8, interestedCount: 31, tag: 'fixed-departure' },
  { start: '2027-05-24', bookedSeats: 10, interestedCount: 35, tag: 'fixed-departure' },
  // June (Peak season — confirmed 7+ groups)
  { start: '2027-06-01', bookedSeats: 11, interestedCount: 42, tag: 'fixed-departure' },
  { start: '2027-06-07', bookedSeats: 13, interestedCount: 49, tag: 'fixed-departure' },
  { start: '2027-06-14', bookedSeats: 12, interestedCount: 44, tag: 'fixed-departure' },
  { start: '2027-06-21', bookedSeats: 9, interestedCount: 36, tag: 'fixed-departure' },
  { start: '2027-06-28', bookedSeats: 8, interestedCount: 32, tag: 'fixed-departure' },
  // July
  { start: '2027-07-05', bookedSeats: 10, interestedCount: 38, tag: 'fixed-departure' },
  { start: '2027-07-12', bookedSeats: 9, interestedCount: 34, tag: 'fixed-departure' },
  { start: '2027-07-20', bookedSeats: 8, interestedCount: 29, tag: 'fixed-departure' },
  { start: '2027-07-26', bookedSeats: 7, interestedCount: 27, tag: 'fixed-departure' },
  // August
  { start: '2027-08-02', bookedSeats: 8, interestedCount: 30, tag: 'fixed-departure' },
  { start: '2027-08-10', bookedSeats: 9, interestedCount: 33, tag: 'fixed-departure' },
  { start: '2027-08-16', bookedSeats: 11, interestedCount: 39, tag: 'fixed-departure' },
  { start: '2027-08-23', bookedSeats: 7, interestedCount: 25, tag: 'fixed-departure' },
  { start: '2027-08-30', bookedSeats: 6, interestedCount: 22, tag: 'fixed-departure' },
  // September
  { start: '2027-09-06', bookedSeats: 7, interestedCount: 26, tag: 'fixed-departure' },
  { start: '2027-09-13', bookedSeats: 6, interestedCount: 23, tag: 'fixed-departure' },
  { start: '2027-09-20', bookedSeats: 5, interestedCount: 19, tag: 'fixed-departure' },
  { start: '2027-09-25', bookedSeats: 4, interestedCount: 16, tag: 'fixed-departure' },
];

function addDaysUtc(isoDate: string, days: number): Date {
  const d = new Date(`${isoDate}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function ensureUmlingCategory() {
  const existing = await prisma.category.findFirst({
    where: {
      OR: [
        { slug: 'umling-la' },
        { slug: 'hanle-umling-la' },
        { name: 'Umling La' },
        { slug: 'expedition' },
        { slug: 'bike-trips' },
      ],
    },
    orderBy: { id: 'asc' },
  });
  if (existing) return existing;
  return prisma.category.upsert({
    where: { slug: 'hanle-umling-la' },
    update: { isActive: true },
    create: { name: 'Hanle & Umling-La', slug: 'hanle-umling-la', sortOrder: 5, isActive: true },
  });
}

async function main() {
  console.log('🏍️  Seeding 7N/8D Umling La Thrilling Bike Expedition (25 Fixed Departures)...');
  const category = await ensureUmlingCategory();

  const slug = 'umling-la-bike-expedition';
  const pkgData = {
    categoryId: category.id,
    title: 'Umling La Bike Expedition (Leh to Hanle & Pangong)',
    tagline: '7N/8D Conquest of the World’s Highest Motorable Pass (19,024 ft) · Pickup & Drop Leh',
    description:
      'Built for riders chasing 19,024 ft: spend two acclimatisation days in Leh & Sham Valley before pushing through Chumathang hot springs to Hanle Dark Sky Reserve, scaling Kalak Tartar plateau and Norbu La / Photi La up to Umling La (5,798 m), crossing Tsaga La & Rezang La beside Pangong Tso, and returning over Khardung La via Nubra Valley. Fixed departures operate in small groups (Min 7 · Max 16) with RE Himalayan 411cc, fuel, permits, oxygen & backup SUV. Starts at ₹21,000 (Own Bike / SUV Seat) or ₹25,000 Dual Rider.',
    route: 'Leh to Leh (Umling La Circuit)',
    duration: '7N/8D',
    nights: 7,
    startPoint: 'Leh',
    endPoint: 'Leh',
    maxAltitude: '19,024 ft',
    originalPrice: 29999,
    discountedPrice: 25000,
    bookingAmount: 2500,
    isBestSeller: true,
    isFeatured: true,
    isGroupTour: true,
    isActive: true,
    difficulty: 'Moderate to Challenging',
    minAge: 18,
    maxGroupSize: 16,
    rating: 4.9,
    reviewCount: 64,
    highlights: [
      'Conquer Umling La Pass (19,024 ft / 5,798 m) — higher than Everest Base Camp',
      'Hanle Dark Sky Observatory, Kalak Tartar plateau & Chumathang hot springs',
      'Ride borderland Tsaga La, Rezang La War Memorial, Pangong Tso & Shyok Valley',
      'Double summit expedition: Umling La (19,024 ft) + Khardung La (17,982 ft)',
      'Small high-altitude convoy (Min 7 riders to operate · Max 16) + ₹2,500 slot deposit',
    ],
    inclusions: UMLING_INCLUSIONS,
    exclusions: UMLING_EXCLUSIONS,
    itinerary: UMLING_ITINERARY,
    cancellationPolicy: UMLING_CANCELLATION,
    bikeOptions: UMLING_RIDER_TIERS,
  };

  const pkg = await prisma.package.upsert({
    where: { slug },
    update: pkgData,
    create: { slug, ...pkgData },
  });

  // Retire the legacy overlapping Umling La package so this 7N/8D expedition replaces it cleanly.
  const retired = await prisma.package.updateMany({
    where: { slug: 'umling-la-premium-expedition', isActive: true },
    data: { isActive: false },
  });
  if (retired.count > 0) {
    console.log('  ✓ Retired legacy umling-la-premium-expedition (replaced by umling-la-bike-expedition)');
  }

  let created = 0;
  let updated = 0;
  for (const b of UMLING_BATCHES) {
    const startDate = new Date(`${b.start}T00:00:00.000Z`);
    const endDate = addDaysUtc(b.start, 7);
    const existingDep = await prisma.departure.findFirst({
      where: { packageId: pkg.id, startDate },
    });

    if (existingDep) {
      await prisma.departure.update({
        where: { id: existingDep.id },
        data: {
          endDate,
          seats: 16,
          minSeats: 7,
          price: 25000,
          startLocation: 'Leh',
          endLocation: 'Leh',
          tag: b.tag,
        },
      });
      updated++;
    } else {
      const status =
        b.bookedSeats >= 13
          ? 'almost_full'
          : b.bookedSeats >= 10
            ? 'filling_fast'
            : b.bookedSeats >= 7
              ? 'guaranteed'
              : 'available';
      await prisma.departure.create({
        data: {
          packageId: pkg.id,
          startDate,
          endDate,
          seats: 16,
          minSeats: 7,
          bookedSeats: b.bookedSeats,
          interestedCount: b.interestedCount,
          price: 25000,
          status,
          startLocation: 'Leh',
          endLocation: 'Leh',
          tag: b.tag,
        },
      });
      created++;
    }
  }

  console.log(`  ✓ ${pkg.title} (${pkg.slug}) — ${created} created, ${updated} refreshed`);
  console.log('✅ Umling La 7N/8D expedition & 25 fixed departures seeded.');
}

main()
  .catch((e) => {
    console.error('❌ Umling seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
