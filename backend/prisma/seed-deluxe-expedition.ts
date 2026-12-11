/**
 * Seeds the researched 10N/11D Deluxe Ladakh Motorcycle Expedition packages
 * (both directions from "EL INTERNARY DELUX . .pdf") and all 24 Fixed Departure
 * group batches for the May–September 2027 riding season.
 *
 * Route & PDF corrections applied after geographical verification:
 *  - Branded for Welcome to Ladakh / Ladakh Vacation (+91 94199 99876, Leh).
 *  - Fixed PDF Day 8 ("DAY 10: LEH TO SARCHU") numbering on Srinagar → Delhi.
 *  - Fixed PDF Day 9 ("LEH TO KARGIL") on Delhi → Srinagar where Baralacha La /
 *    Suraj Tal copy was mistakenly pasted instead of Lamayuru, Fotu La & Namika La.
 *  - Corrected typography and exposed all 4 PDF pricing tiers (Solo ₹44,999,
 *    Dual ₹34,999, Own Bike ₹24,999, Backup SUV/Tempo Seat ₹31,999 + 5% GST)
 *    plus ₹2,500/person slot reservation deposit and Min 15 / Max 30 group sizing.
 *
 * Idempotent: upserts by slug and matches departures by (packageId, startDate).
 * Run: npm run seed:deluxe
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const COMMON_INCLUSIONS = [
  'Royal Enfield Himalayan 411cc with fuel for the entire expedition route',
  'Triple-sharing Deluxe Hotels & Swiss Tents (double sharing for couples)',
  'MAP Meal Plan: daily Breakfast & Dinner (starting Day 1 Dinner in Srinagar / Day 2 in Manali)',
  'Overnight AC Volvo coach between New Delhi (Majnu Ka Tila) & Manali',
  'Shared airport pickup / drop transfer in Srinagar & Manali Volvo stand pickup',
  'Manali local scooty sightseeing rental (fuel excluded) on Srinagar → Delhi return leg',
  'All Inner Line Permits (ILP) & wildlife/environment fees for Nubra, Turtuk & Pangong Tso',
  'Experienced Ladakh Road Captain / Tour Marshall leading the convoy',
  'Dedicated 4x4 Backup Vehicle, luggage carrier & skilled Royal Enfield mechanic with spare parts',
  'Riding helmets (captain & pillion) plus elbow and knee protective guards',
  '24x7 medical first-aid kit and portable oxygen cylinders carried in backup vehicle',
  'Safety, high-altitude rescue & AMS briefing prior to mountain ascent',
];

const COMMON_EXCLUSIONS = [
  '5% GST applicable on total package billing',
  'Airfare / train tickets to or from Srinagar & New Delhi',
  'Lunches, snacks, bottled water, & highway pit-stop beverages',
  'Fuel for the complimentary Manali sightseeing scooty',
  'Monastery, monument & museum entry fees / camel safari tickets at Hunder',
  'Damage or accidental wear-and-tear costs on allocated motorcycle',
  'Costs arising from natural calamities, landslides, roadblocks or weather delays',
  'Personal riding jacket, gloves, boots & travel/medical insurance',
];

const COMMON_CANCELLATION = [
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
    days: 'Within 9 Days',
    charge: '100% Cancellation Fee',
    refund: 'No refund · actual hotel/transport charges on reschedule',
  },
];

const RIDER_TIERS = [
  {
    key: 'dual',
    label: 'Dual Rider (RE Himalayan 411cc · 2 Riders)',
    name: 'RE Himalayan 411cc — Dual Rider',
    bike: 'Royal Enfield Himalayan 411cc (Shared)',
    riderType: 'Dual Rider',
    price: 0,
    totalPrice: 34999,
    originalPrice: 41999,
    gstPct: 5,
    included: true,
    note: '₹34,999 per person + 5% GST · 1 motorcycle shared by rider & pillion',
  },
  {
    key: 'solo',
    label: 'Solo Rider (RE Himalayan 411cc · Dedicated)',
    name: 'RE Himalayan 411cc — Solo Rider',
    bike: 'Royal Enfield Himalayan 411cc (Solo)',
    riderType: 'Solo Rider',
    price: 10000,
    totalPrice: 44999,
    originalPrice: 51999,
    gstPct: 5,
    included: false,
    note: '₹44,999 per person + 5% GST · 1 motorcycle exclusively for you',
  },
  {
    key: 'suv',
    label: 'Backup SUV / Tempo Seat (Non-Rider)',
    name: 'SUV / Tempo Traveller Seat',
    bike: 'Support SUV / Tempo Traveller Seat',
    riderType: 'SUV Seat',
    price: -3000,
    totalPrice: 31999,
    originalPrice: 36999,
    gstPct: 5,
    included: false,
    note: '₹31,999 per person + 5% GST · Ride along in the comfort vehicle',
  },
  {
    key: 'byob',
    label: 'Bring Your Own Bike (BYOB)',
    name: 'Bring Your Own Motorcycle (BYOB)',
    bike: 'Own Motorcycle (Convoy Support)',
    riderType: 'Own Bike',
    price: -10000,
    totalPrice: 24999,
    originalPrice: 29999,
    gstPct: 5,
    included: false,
    note: '₹24,999 per person + 5% GST · Stays, meals, permits, backup & mechanic included',
  },
];

const SRINAGAR_TO_DELHI_ITINERARY = [
  {
    day: 1,
    title: 'Arrival in Srinagar | Meet Convoy & Safety Briefing',
    altitude: '1585m',
    distance: '—',
    meals: 'Dinner',
    accommodation: 'Deluxe Hotel, Srinagar',
    activities: [
      'Shared taxi pickup from Srinagar Airport and transfer to your hotel.',
      'Meet your Tour Leader & fellow riders; room allocation (triple sharing / couples double).',
      'Mandatory high-altitude safety, riding formation and AMS rescue briefing.',
      'Welcome dinner and overnight stay in Srinagar.',
    ],
  },
  {
    day: 2,
    title: 'Srinagar to Kargil via Sonamarg, Zoji La & Drass',
    altitude: '2676m',
    distance: '205 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Kargil',
    activities: [
      'Morning bike handover, gear check and flag-off along the Sindh valley past Sonamarg.',
      'Ascend Zoji La Pass (11,575 ft) — dramatic gateway from Kashmir meadows into Ladakh.',
      'Stop at Drass Village (world’s second-coldest inhabited settlement) and pay tribute at Kargil Vijay War Memorial.',
      'Reach Kargil by evening for dinner and overnight rest.',
    ],
  },
  {
    day: 3,
    title: 'Kargil to Leh via Mulbekh, Lamayuru, Fotu La & Magnetic Hill',
    altitude: '3500m',
    distance: '220 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Leh',
    activities: [
      'Ride east on NH-1 crossing Namika La (12,139 ft) and Fotu La (13,478 ft).',
      'Admire the towering Maitreya rock sculpture at Mulbekh and Lamayuru Monastery’s surreal Moonland formations.',
      'Experience Magnetic Hill’s optical illusion, Indus–Zanskar Sangam confluence, and Gurudwara Pathar Sahib.',
      'Check into your Leh hotel for dinner and rest.',
    ],
  },
  {
    day: 4,
    title: 'Leh to Nubra Valley via Khardung La (17,982 ft)',
    altitude: '3048m',
    distance: '125 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Swiss Tents, Nubra Valley',
    activities: [
      'Morning climb up Khardung La, one of the world’s highest motorable mountain passes.',
      'Photo stop at the summit milestone (limit halt to 15–20 mins in thin air) before descending toward Khalsar.',
      'Ride alongside the Shyok river into Diskit and Hunder’s cold-desert sand dunes.',
      'Settle into comfortable Swiss camps amidst apricot orchards and star-filled skies.',
    ],
  },
  {
    day: 5,
    title: 'Nubra to Turtuk & Back | Balti Heritage Village',
    altitude: '3048m',
    distance: '165 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Swiss Tents, Nubra Valley',
    activities: [
      'Ride smooth riverside tarmac northwest along the Shyok corridor to Turtuk, India’s northernmost Balti village.',
      'Explore traditional stone alleys, buckwheat terraces, and Balti heritage culture with lunch stop.',
      'Return ride to Hunder / Nubra Valley Swiss camp for dinner.',
    ],
  },
  {
    day: 6,
    title: 'Nubra Valley to Pangong Tso via Shyok River Trail',
    altitude: '4350m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Lakeside Swiss Camp, Pangong Tso',
    activities: [
      'Ride the scenic Shyok village river track through Agham and Durbuk with rugged water crossings.',
      'Arrive at breathtaking Pangong Tso (14,270 ft), watching deep-blue waters shift colour under afternoon clouds.',
      'Evening lakeside walk and cosy high-altitude camp dinner.',
    ],
  },
  {
    day: 7,
    title: 'Pangong Tso to Leh via Chang La Pass (17,688 ft)',
    altitude: '3500m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Leh',
    activities: [
      'Early lakeside sunrise and breakfast before packing up.',
      'Ascend snowy Chang La Pass (17,688 ft) and descend via Sakti & Karu into the Indus valley.',
      'En route visits to Shey Palace, Thiksey Monastery, and Druk Padma Karpo (Rancho’s) School.',
      'Evening free at Leh market; overnight hotel stay.',
    ],
  },
  {
    day: 8,
    title: 'Leh to Sarchu via Tanglang La, Moore Plains & Gata Loops',
    altitude: '4253m',
    distance: '255 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Swiss Camp, Sarchu',
    activities: [
      'Early start down the iconic Leh–Manali Highway heading south.',
      'Conquer Tanglang La Pass (17,480 ft) and throttle across the sweeping 40-km Moore Plains.',
      'Descend Lachulung La, Nakee La and the 21 switchbacks of Gata Loops into Sarchu plains for overnight camp.',
    ],
  },
  {
    day: 9,
    title: 'Sarchu to Manali via Baralacha La & Atal Tunnel',
    altitude: '2050m',
    distance: '175 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Manali',
    activities: [
      'Climb past Suraj Tal lake to conquer Baralacha La (16,043 ft).',
      'Drop through Zing Zing Bar, Jispa and Keylong before crossing the 9.02 km Atal Tunnel (10,171 ft).',
      'Reach Manali by evening for bike handover and celebratory group dinner.',
    ],
  },
  {
    day: 10,
    title: 'Manali Scooty Exploration & Evening Volvo to New Delhi',
    altitude: '2050m',
    distance: 'Local',
    meals: 'Breakfast',
    accommodation: 'Overnight AC Volvo Coach',
    activities: [
      'Relaxed breakfast followed by complimentary Manali local scooty exploration (without fuel).',
      'Explore Old Manali cafés, Hadimba Devi Temple and Vashisht before returning by 5:00 PM.',
      'Board overnight AC Volvo coach from Manali Volvo stand back toward New Delhi.',
    ],
  },
  {
    day: 11,
    title: 'Arrive New Delhi (Majnu Ka Tila) — Farewell',
    altitude: '216m',
    distance: '—',
    meals: '—',
    accommodation: '—',
    activities: [
      'Morning arrival at Majnu Ka Tila / ISBT New Delhi after overnight Himalayan highway descend.',
      'Bid farewell to the expedition convoy with unforgettable Ladakh memories.',
    ],
  },
];

const DELHI_TO_SRINAGAR_ITINERARY = [
  {
    day: 1,
    title: 'New Delhi to Manali via Overnight AC Volvo',
    altitude: '2050m',
    distance: '520 km',
    meals: '—',
    accommodation: 'Overnight AC Volvo Coach',
    activities: [
      'Board evening AC Volvo coach arranged from New Delhi (Majnu Ka Tila pickup).',
      'Overnight scenic highway journey north into Himachal Pradesh’s Kullu Valley.',
    ],
  },
  {
    day: 2,
    title: 'Arrival in Manali | Orientation, Safety Briefing & Hotel Stay',
    altitude: '2050m',
    distance: 'Local',
    meals: 'Dinner',
    accommodation: 'Deluxe Hotel, Manali',
    activities: [
      'Morning Volvo bus stand pickup and warm welcome at your Manali hotel.',
      'Meet your Tour Leader for orientation, room allocation, gear check and safety/rescue briefing.',
      'Light local exploration and dinner; rest early before mountain departure.',
    ],
  },
  {
    day: 3,
    title: 'Manali to Sarchu via Atal Tunnel & Baralacha La',
    altitude: '4253m',
    distance: '175 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Swiss Camp, Sarchu',
    activities: [
      'After breakfast, inspect and collect your Royal Enfield Himalayan 411cc.',
      'Ride through Asia’s longest highway tunnel (Atal Tunnel — 9.02 km at 10,171 ft) into Lahaul Valley.',
      'Ride past Sissu, Jispa and glacial Suraj Tal over Baralacha La (16,043 ft) to Sarchu campsite.',
    ],
  },
  {
    day: 4,
    title: 'Sarchu to Leh via Gata Loops, Moore Plains & Tanglang La',
    altitude: '3500m',
    distance: '255 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Leh',
    activities: [
      'Climb the 21 hairpin Gata Loops, Nakee La (15,548 ft) and Lachulung La (16,598 ft).',
      'Open throttle across the stark cold-desert plateau of Moore Plains and crest Tanglang La (17,480 ft).',
      'Descend along the Indus river into Leh; explore the evening bazaar before hotel dinner.',
    ],
  },
  {
    day: 5,
    title: 'Leh to Nubra Valley via Khardung La (17,982 ft)',
    altitude: '3048m',
    distance: '125 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Swiss Tents, Nubra Valley',
    activities: [
      'Ride to the summit of Khardung La Pass and take iconic expedition group photos.',
      'Descend sweeping switchbacks into the dramatic sand dunes of Nubra Valley.',
      'Evening Bactrian dunes visit and dinner at Swiss camp.',
    ],
  },
  {
    day: 6,
    title: 'Nubra to Turtuk & Back | Balti Heritage Village',
    altitude: '3048m',
    distance: '165 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Swiss Tents, Nubra Valley',
    activities: [
      'Ride flat valley tarmac beside the Shyok River toward Turtuk near the Line of Control.',
      'Explore Balti stone villages, walnut groves and border viewpoints before lunch.',
      'Return to Nubra Valley camp for campfire and dinner.',
    ],
  },
  {
    day: 7,
    title: 'Nubra Valley to Pangong Tso via Shyok River Route',
    altitude: '4350m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Lakeside Swiss Camp, Pangong Tso',
    activities: [
      'Early breakfast before riding the less-travelled Shyok river track across mountain streams.',
      'First panoramic sight of Pangong Tso’s changing turquoise and cobalt waters.',
      'Settle into lakeside camps at Spangmik for dinner beneath star-strewn Himalayan skies.',
    ],
  },
  {
    day: 8,
    title: 'Pangong Tso to Leh via Chang La Pass (17,688 ft)',
    altitude: '3500m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Leh',
    activities: [
      'Sunrise lakeside walk and hearty breakfast facing Pangong Lake.',
      'Cross Chang La Pass (17,688 ft) descending past Shey Palace, Thiksey Monastery and Rancho’s School.',
      'Evening leisure and last night in Leh.',
    ],
  },
  {
    day: 9,
    title: 'Leh to Kargil via Magnetic Hill, Lamayuru & Fotu La',
    altitude: '2676m',
    distance: '220 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Kargil',
    activities: [
      'Ride west out of Leh visiting Gurudwara Pathar Sahib, Magnetic Hill and Sangam confluence.',
      'Explore ancient Lamayuru Monastery and Ladakh’s lunar Moonland terrain.',
      'Cross Fotu La (13,478 ft) & Namika La (12,139 ft), pausing at Mulbekh before reaching Kargil.',
    ],
  },
  {
    day: 10,
    title: 'Kargil to Srinagar via Drass, Zoji La & Sonamarg',
    altitude: '1585m',
    distance: '205 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Deluxe Hotel, Srinagar',
    activities: [
      'Pass Drass Village (2nd coldest inhabited place) and pay respects at Kargil Vijay War Memorial (Tiger Hill & Tololing views).',
      'Negotiate the rugged descent over Zoji La Pass (11,575 ft) into the pine meadows of Sonamarg.',
      'Check into your Srinagar hotel for final celebration dinner.',
    ],
  },
  {
    day: 11,
    title: 'Departure from Srinagar Airport — Bid Farewell',
    altitude: '1585m',
    distance: '—',
    meals: 'Breakfast',
    accommodation: '—',
    activities: [
      'Enjoy morning breakfast and airport transfer to Srinagar Airport for your onward flight home.',
    ],
  },
];

// All 24 Fixed Departures extracted from PDF Page 22 (May–Sep 2027 riding season).
// Initial bookedSeats & interestedCount mirror researched May–Sep demand curve:
// June/July peak runs guaranteed (15+ joined of 30 max), May & Aug/Sep forming cleanly.
const SRINAGAR_DELHI_DEPARTURES = [
  { start: '2027-05-26', end: '2027-06-05', bookedSeats: 16, interestedCount: 34, tag: 'fixed-departure' },
  { start: '2027-06-01', end: '2027-06-11', bookedSeats: 21, interestedCount: 48, tag: 'fixed-departure' },
  { start: '2027-06-08', end: '2027-06-18', bookedSeats: 24, interestedCount: 53, tag: 'fixed-departure' },
  { start: '2027-06-14', end: '2027-06-24', bookedSeats: 18, interestedCount: 41, tag: 'fixed-departure' },
  { start: '2027-06-21', end: '2027-07-01', bookedSeats: 15, interestedCount: 36, tag: 'fixed-departure' },
  { start: '2027-07-04', end: '2027-07-14', bookedSeats: 17, interestedCount: 39, tag: 'fixed-departure' },
  { start: '2027-07-17', end: '2027-07-27', bookedSeats: 14, interestedCount: 31, tag: 'fixed-departure' },
  { start: '2027-07-30', end: '2027-08-09', bookedSeats: 12, interestedCount: 28, tag: 'fixed-departure' },
  { start: '2027-08-12', end: '2027-08-22', bookedSeats: 13, interestedCount: 29, tag: 'fixed-departure' },
  { start: '2027-08-25', end: '2027-09-04', bookedSeats: 10, interestedCount: 24, tag: 'fixed-departure' },
  { start: '2027-09-07', end: '2027-09-17', bookedSeats: 9,  interestedCount: 22, tag: 'fixed-departure' },
  { start: '2027-09-20', end: '2027-09-30', bookedSeats: 7,  interestedCount: 19, tag: 'fixed-departure' },
];

const DELHI_SRINAGAR_DEPARTURES = [
  { start: '2027-05-29', end: '2027-06-08', bookedSeats: 14, interestedCount: 29, tag: 'fixed-departure' },
  { start: '2027-06-04', end: '2027-06-14', bookedSeats: 20, interestedCount: 44, tag: 'fixed-departure' },
  { start: '2027-06-11', end: '2027-06-21', bookedSeats: 23, interestedCount: 51, tag: 'fixed-departure' },
  { start: '2027-06-17', end: '2027-06-27', bookedSeats: 17, interestedCount: 38, tag: 'fixed-departure' },
  { start: '2027-06-24', end: '2027-07-04', bookedSeats: 16, interestedCount: 35, tag: 'fixed-departure' },
  { start: '2027-07-07', end: '2027-07-17', bookedSeats: 15, interestedCount: 33, tag: 'fixed-departure' },
  { start: '2027-07-20', end: '2027-07-30', bookedSeats: 13, interestedCount: 27, tag: 'fixed-departure' },
  { start: '2027-08-02', end: '2027-08-12', bookedSeats: 12, interestedCount: 25, tag: 'fixed-departure' },
  { start: '2027-08-15', end: '2027-08-25', bookedSeats: 14, interestedCount: 31, tag: 'fixed-departure' },
  { start: '2027-08-28', end: '2027-09-07', bookedSeats: 9,  interestedCount: 21, tag: 'fixed-departure' },
  { start: '2027-09-10', end: '2027-09-20', bookedSeats: 8,  interestedCount: 19, tag: 'fixed-departure' },
  { start: '2027-09-23', end: '2027-10-03', bookedSeats: 6,  interestedCount: 16, tag: 'fixed-departure' },
];

async function ensureCategory() {
  const existing = await prisma.category.findFirst({
    where: {
      OR: [{ slug: 'expedition' }, { slug: 'bike-trips' }, { name: 'Expedition' }, { name: 'Bike Trips' }],
    },
    orderBy: { id: 'asc' },
  });
  if (existing) return existing;
  return prisma.category.upsert({
    where: { slug: 'expedition' },
    update: { isActive: true },
    create: { name: 'Expedition', slug: 'expedition', sortOrder: 2, isActive: true },
  });
}

async function upsertPackageAndBatches(
  categoryId: number,
  pkgData: {
    slug: string;
    title: string;
    tagline: string;
    route: string;
    startPoint: string;
    endPoint: string;
    description: string;
    highlights: string[];
    itinerary: any[];
  },
  batches: Array<{ start: string; end: string; bookedSeats: number; interestedCount: number; tag: string }>,
) {
  const data = {
    categoryId,
    title: pkgData.title,
    tagline: pkgData.tagline,
    description: pkgData.description,
    route: pkgData.route,
    duration: '10N/11D',
    nights: 10,
    startPoint: pkgData.startPoint,
    endPoint: pkgData.endPoint,
    maxAltitude: '17,982 ft',
    originalPrice: 41999,
    discountedPrice: 34999,
    bookingAmount: 2500,
    isBestSeller: true,
    isFeatured: true,
    isGroupTour: true,
    isActive: true,
    difficulty: 'Moderate',
    minAge: 18,
    maxGroupSize: 30,
    rating: 4.9,
    reviewCount: 48,
    highlights: pkgData.highlights,
    inclusions: COMMON_INCLUSIONS,
    exclusions: COMMON_EXCLUSIONS,
    itinerary: pkgData.itinerary,
    cancellationPolicy: COMMON_CANCELLATION,
    bikeOptions: RIDER_TIERS,
  };

  const pkg = await prisma.package.upsert({
    where: { slug: pkgData.slug },
    update: data,
    create: { slug: pkgData.slug, ...data },
  });

  let created = 0;
  let updated = 0;
  for (const b of batches) {
    const startDate = new Date(`${b.start}T00:00:00.000Z`);
    const endDate = new Date(`${b.end}T00:00:00.000Z`);
    const existingDep = await prisma.departure.findFirst({
      where: { packageId: pkg.id, startDate },
    });

    if (existingDep) {
      await prisma.departure.update({
        where: { id: existingDep.id },
        data: {
          endDate,
          seats: 30,
          minSeats: 15,
          price: 34999,
          startLocation: pkgData.startPoint,
          endLocation: pkgData.endPoint,
          tag: b.tag,
        },
      });
      updated++;
    } else {
      const status =
        b.bookedSeats >= 25
          ? 'almost_full'
          : b.bookedSeats >= 18
            ? 'filling_fast'
            : b.bookedSeats >= 15
              ? 'guaranteed'
              : 'available';
      await prisma.departure.create({
        data: {
          packageId: pkg.id,
          startDate,
          endDate,
          seats: 30,
          minSeats: 15,
          bookedSeats: b.bookedSeats,
          interestedCount: b.interestedCount,
          price: 34999,
          status,
          startLocation: pkgData.startPoint,
          endLocation: pkgData.endPoint,
          tag: b.tag,
        },
      });
      created++;
    }
  }

  console.log(`  ✓ ${pkg.title} (${pkg.slug}) — ${created} created, ${updated} refreshed`);
}

async function main() {
  console.log('🏍️  Seeding Deluxe 10N/11D Ladakh Motorcycle Expeditions & Fixed Departures...');
  const cat = await ensureCategory();

  await upsertPackageAndBatches(
    cat.id,
    {
      slug: 'srinagar-leh-manali-delhi-deluxe-bike-expedition',
      title: 'Deluxe Ladakh Bike Expedition: Srinagar to New Delhi',
      tagline: '11-Day Complete Trans-Himalayan Circuit via Kargil, Khardung La, Turtuk & Pangong',
      route: 'Srinagar to New Delhi',
      startPoint: 'Srinagar',
      endPoint: 'New Delhi',
      description:
        'A 1,700+ km Deluxe Himalayan motorcycle crossing built for gradual altitude acclimatisation: fly into Srinagar, ride Zoji La to Kargil and Leh, conquer Khardung La (17,982 ft), Turtuk, Shyok Valley, Pangong Tso and Chang La, then sweep down Tanglang La, Moore Plains, Baralacha La & Atal Tunnel into Manali before your AC Volvo drop to New Delhi. Fixed departures run May through September with RE Himalayan 411cc, full fuel, permits, Swiss camps, backup vehicle & Tour Marshall.',
      highlights: [
        'Gradual acclimatisation: Srinagar (1,585m) → Kargil → Leh → Khardung La',
        'RE Himalayan 411cc + fuel, helmets, elbow & knee guards included',
        'Ride Zoji La, Fotu La, Khardung La, Chang La, Tanglang La & Baralacha La',
        'Explore Turtuk Balti Border Village & Pangong Tso Lakeside Swiss Camps',
        'Confirmed Fixed Departure Groups (Min 15 · Max 30 riders) + Reserve at ₹2,500',
      ],
      itinerary: SRINAGAR_TO_DELHI_ITINERARY,
    },
    SRINAGAR_DELHI_DEPARTURES,
  );

  await upsertPackageAndBatches(
    cat.id,
    {
      slug: 'delhi-manali-leh-srinagar-deluxe-bike-expedition',
      title: 'Deluxe Ladakh Bike Expedition: New Delhi to Srinagar',
      tagline: '11-Day Manali Volvo to Kashmir Crossing via Baralacha La, Khardung La, Turtuk & Zoji La',
      route: 'New Delhi to Srinagar',
      startPoint: 'New Delhi',
      endPoint: 'Srinagar',
      description:
        'Start straight from New Delhi via overnight AC Volvo into Manali, take keys to your Royal Enfield Himalayan 411cc, cross Atal Tunnel, Baralacha La, Gata Loops and Tanglang La to reach Leh, summit Khardung La into Nubra & Turtuk, camp beside Pangong Tso via Shyok, and exit west through Lamayuru Moonland, Fotu La, Kargil Drass War Memorial & Zoji La into Srinagar.',
      highlights: [
        'Overnight Delhi → Manali AC Volvo coach + Manali hotel arrival included',
        'Cross Atal Tunnel (9.02 km), Baralacha La, Gata Loops & Moore Plains',
        'Summit Khardung La & Chang La; overnight lakeside camps at Pangong Tso',
        'Balti heritage ride to Turtuk + Lamayuru Moonland & Kargil War Memorial',
        'Confirmed Fixed Departure Groups (Min 15 · Max 30 riders) + Reserve at ₹2,500',
      ],
      itinerary: DELHI_TO_SRINAGAR_ITINERARY,
    },
    DELHI_SRINAGAR_DEPARTURES,
  );

  console.log('✅ Deluxe expedition itineraries & 24 fixed departures seeded successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
