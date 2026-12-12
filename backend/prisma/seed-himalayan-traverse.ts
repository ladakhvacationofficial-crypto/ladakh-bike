/**
 * Seeds the two 12N/13D full-traverse packages, both directions:
 *   1. Srinagar - Leh - Manali - Delhi  (slug: srinagar-leh-manali-umling-12n13d)
 *   2. Delhi - Manali - Leh - Srinagar  (slug: delhi-manali-leh-srinagar-umling-12n13d)
 *
 * These are the top of the range: the only packages that carry BOTH the full
 * Srinagar-to-Manali traverse AND the Hanle / Umling La leg. They are distinct from
 * what is already seeded:
 *   - seed-deluxe-expedition.ts  10N/11D, same traverse but NO Hanle and NO Umling La
 *   - seed-umling-expedition.ts   7N/8D, Umling La but NO Srinagar or Manali legs
 * This is the superset of the two, which is why it is worth its own SKU.
 *
 * PROVENANCE - read before editing.
 * Route skeleton taken from two Endeavour Ladakh brochures supplied by the owner,
 * "srinagar leh manali.pdf" and "manali leh srinagar.pdf". Facts only: route, passes,
 * distances, altitudes, day order. Every word below is original copy written for
 * Welcome to Ladakh. None of their prose, photography, branding, bank details, GST
 * number or contact details appear here or anywhere in this repo, which is public.
 *
 * CORRECTION APPLIED - do not "fix" this back.
 * The Srinagar->Manali brochure contains two different brief itineraries: an older
 * 12-day one, and a 13-day one with "Nubra- Turtuk - Nubra" pasted in (visibly a
 * later insert - different typeface from every other line). In that 13-day version
 * the Turtuk day lands in the wrong slot:
 *     Day 5 Nubra -> Pangong | Day 6 Nubra-Turtuk-Nubra | Day 7 Pangong -> Hanle
 * which has the group at Pangong, back at Nubra, then at Pangong again. Impossible.
 * The reverse-direction brochure places the same day correctly, between Leh->Nubra
 * and Nubra->Pangong, which confirms both the error and the fix. Both itineraries
 * below use the correct order.
 *
 * ACCLIMATISATION NOTE, stated honestly in the Manali-first itinerary: starting from
 * Manali gains altitude far faster than starting from Srinagar, and Day 4 arrives in
 * Leh over Tanglang La with no rest day before Khardung La on Day 5. That is the
 * route the brochure sells. The day copy says so plainly rather than hiding it.
 *
 * PRICES ARE PLACEHOLDERS pending the Leh desk's real costing. Scaled from the
 * existing Deluxe tiers to keep the ladder monotonic; NOT the competitor's prices.
 *
 * Idempotent: upserts by slug, departures matched on (packageId, startDate).
 * Run: npm run seed:traverse
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const INCLUSIONS = [
  'Royal Enfield Himalayan 411cc with fuel for the full published route',
  'Triple-sharing hotels and camps (double sharing for couples)',
  'Daily breakfast and dinner from Day 1 dinner onward',
  'Overnight AC Volvo coach between New Delhi and Manali',
  'Airport pickup in Srinagar and Volvo-stand transfer in Manali',
  'All Inner Line Permits and wildlife fees, including the Hanle and Umling La sector',
  'Experienced Ladakh road captain leading the convoy',
  'Backup 4x4 with luggage carrier, spares and a Royal Enfield mechanic',
  'Riding helmets for captain and pillion, plus elbow and knee guards',
  'Oxygen cylinder and medical first-aid kit carried in the backup vehicle',
  'Altitude-sickness and rescue briefing before the first high pass',
];

const EXCLUSIONS = [
  '5% GST on total package billing',
  'Airfare or rail to Srinagar and from New Delhi',
  'Lunches, snacks, bottled water and pit-stop beverages',
  'Monastery and monument entry fees; camel safari tickets at Hunder',
  'Damage or accidental wear to the allocated motorcycle',
  'Costs from landslides, roadblocks, weather delays or other natural causes',
  'Personal riding jacket, gloves, boots and travel/medical insurance',
  'Umling La is a restricted border sector; permits are applied for in advance but access is decided by the authorities on the day and is not guaranteed',
];

const CANCELLATION = [
  { days: 'Booking Deposit', charge: '₹2,500 Non-Refundable', refund: 'Locks the slot; balance due 15 days prior' },
  { days: '15+ Days Before', charge: '25% (or 1x free reschedule)', refund: '75% refund or a complimentary batch shift' },
  { days: '10-14 Days Before', charge: '50% Cancellation Fee', refund: '50% refund; actual reschedule charges apply' },
  { days: 'Within 9 Days', charge: '100% Cancellation Fee', refund: 'No refund; no reschedule once the trip has started' },
];

function riderTiers(dual: number, solo: number, byob: number, suv: number) {
  const orig = (n: number) => Math.round(n * 1.2 / 1000) * 1000 - 1;
  return [
    { key: 'dual', label: 'Dual Rider (RE Himalayan 411cc - 2 Riders)', name: 'RE Himalayan 411cc - Dual Rider',
      bike: 'Royal Enfield Himalayan 411cc (Shared)', riderType: 'Dual Rider', price: 0, totalPrice: dual,
      originalPrice: orig(dual), gstPct: 5, included: true,
      note: `₹${dual.toLocaleString('en-IN')} per person + 5% GST - one motorcycle shared by rider and pillion` },
    { key: 'solo', label: 'Solo Rider (RE Himalayan 411cc - Dedicated)', name: 'RE Himalayan 411cc - Solo Rider',
      bike: 'Royal Enfield Himalayan 411cc (Solo)', riderType: 'Solo Rider', price: solo - dual, totalPrice: solo,
      originalPrice: orig(solo), gstPct: 5, included: false,
      note: `₹${solo.toLocaleString('en-IN')} per person + 5% GST - one motorcycle exclusively for you` },
    { key: 'suv', label: 'Backup SUV / Tempo Seat (Non-Rider)', name: 'SUV / Tempo Traveller Seat',
      bike: 'Support SUV / Tempo Traveller Seat', riderType: 'SUV Seat', price: suv - dual, totalPrice: suv,
      originalPrice: orig(suv), gstPct: 5, included: false,
      note: `₹${suv.toLocaleString('en-IN')} per person + 5% GST - ride along in the comfort vehicle` },
    { key: 'byob', label: 'Bring Your Own Bike (BYOB)', name: 'Bring Your Own Motorcycle (BYOB)',
      bike: 'Own Motorcycle (Convoy Support)', riderType: 'Own Bike', price: byob - dual, totalPrice: byob,
      originalPrice: orig(byob), gstPct: 5, included: false,
      note: `₹${byob.toLocaleString('en-IN')} per person + 5% GST - your own machine, our convoy and support` },
  ];
}

/* ------------------------------------- shared middle: the Ladakh core days */

const NUBRA_DAY = {
  title: 'Leh to Nubra Valley over Khardung La',
  altitude: '5,359m at the pass',
  distance: '120 km',
  activities: [
    'Early start for Khardung La at 17,982 ft. Keep the stop at the top to twenty minutes.',
    'Down through North Pullu and Khalsar into the wide, pale Nubra valley.',
    'Afternoon at the Hunder dunes and their double-humped Bactrian camels.',
    'Diskit Monastery and its 32m Maitreya if the light holds.',
  ],
};
const TURTUK_DAY = {
  title: 'Nubra to Turtuk and Back | The Balti Villages',
  altitude: '2,990m',
  distance: '170 km round trip',
  activities: [
    'A flat, fast road along the Shyok - the easiest riding of the trip.',
    'Turtuk was part of Baltistan until 1971: Balti is spoken, the food is different, apricots replace barley.',
    'Walk the old village and cross the footbridge to the upper hamlet.',
    'One of the last villages before the Line of Control, so carry ID and expect checkposts.',
  ],
};
const PANGONG_DAY = {
  title: 'Nubra to Pangong Tso through the Shyok Valley',
  altitude: '4,225m',
  distance: '160 km',
  activities: [
    'The roughest surface of the trip: broken road, deep sand and live water crossings.',
    'Ride it early, before the afternoon melt raises the crossings.',
    'Through Durbuk and Tangtse to the western end of Pangong Tso.',
    'The lake runs 134 km east into Tibet and changes colour hour by hour.',
  ],
};
const HANLE_DAY = {
  title: 'Pangong to Hanle via Chushul and the Rezang La Memorial',
  altitude: '4,500m',
  distance: '170 km',
  activities: [
    'South along the shore through Man and Merak, far quieter than the tourist end.',
    'The Rezang La memorial at Chushul, where 120 men of 13 Kumaon held the pass in 1962.',
    'Over Tsaga La onto the Changthang plateau - kiang, pashmina herds and very little else.',
    'Hanle sits in a dark-sky reserve and has India\'s highest astronomical observatory. On a clear night the sky here is the best you will see anywhere in the country.',
  ],
};
const UMLING_DAY = {
  title: 'Hanle to Umling La and Back | 19,024 ft',
  altitude: '5,799m at the pass',
  distance: '160 km round trip',
  activities: [
    'Umling La is the highest motorable road in the world, higher than Everest Base Camp on either side.',
    'Up through Photi La and the Kalak Tartar plateau, then the final tarmac climb to the top.',
    'The air at 19,024 ft holds roughly half the oxygen of sea level. Keep the summit stop short and ride down to sleep.',
    'This is a restricted border sector. Permits go in ahead, but the final call is made on the day by the authorities.',
    'Back down to Hanle for the night.',
  ],
};
const CHUMATHANG_DAY = {
  title: 'Hanle to Leh via Nyoma and the Chumathang Hot Springs',
  altitude: '4,050m',
  distance: '270 km',
  activities: [
    'A long day on the Indus road, most of it good tarmac after the plateau.',
    'The hot springs at Chumathang run straight out of the riverbank at near boiling.',
    'Through Mahe and Upshi, rejoining the Manali highway for the last stretch into Leh.',
    'Evening free in Leh. First proper shower in several days.',
  ],
};

const meals = 'Breakfast + Dinner';

/* ------------------------------ 1. Srinagar -> Leh -> Manali -> Delhi 13D */

const SRINAGAR_FIRST = [
  {
    day: 1, title: 'Arrive in Srinagar | Meet the Convoy', altitude: '1,585m', distance: '—',
    meals: 'Dinner', accommodation: 'Hotel / Houseboat, Srinagar',
    activities: [
      'Airport pickup and transfer to your hotel or a Dal Lake houseboat.',
      'Meet your road captain and the rest of the group; room allocation and bike briefing.',
      'Mandatory safety, riding-formation and altitude briefing.',
      'Starting from Srinagar at 1,585m gives you a gradual climb into Ladakh over three days. It is the kinder way round, and the reason this direction suits first-timers.',
    ],
  },
  {
    day: 2, title: 'Srinagar to Kargil over Zoji La', altitude: '3,528m at the pass', distance: '205 km',
    meals, accommodation: 'Hotel, Kargil',
    activities: [
      'Bike handover and flag-off up the Sindh valley past Sonamarg.',
      'Zoji La, the gateway out of Kashmir and into Ladakh. Narrow, often wet, and the single most weather-dependent pass on the route.',
      'Drass, the second-coldest inhabited place on earth, then the Kargil war memorial.',
      'Overnight in Kargil.',
    ],
  },
  {
    day: 3, title: 'Kargil to Leh over Namika La and Fotu La', altitude: '4,108m at Fotu La', distance: '230 km',
    meals, accommodation: 'Hotel, Leh',
    activities: [
      'Mulbekh and its 9m Maitreya carved into the rock face beside the road.',
      'Namika La, then Fotu La, the highest point on the Srinagar-Leh highway.',
      'Lamayuru and the eroded badlands below it that everyone calls Moonland.',
      'Down past Magnetic Hill and Sangam into Leh. Third night of steady altitude gain behind you.',
    ],
  },
  { day: 4, ...NUBRA_DAY, meals, accommodation: 'Camp / Hotel, Hunder' },
  { day: 5, ...TURTUK_DAY, meals, accommodation: 'Camp / Hotel, Hunder' },
  { day: 6, ...PANGONG_DAY, meals, accommodation: 'Camp / Homestay, Pangong' },
  { day: 7, ...HANLE_DAY, meals, accommodation: 'Homestay, Hanle' },
  { day: 8, ...UMLING_DAY, meals, accommodation: 'Homestay, Hanle' },
  { day: 9, ...CHUMATHANG_DAY, meals, accommodation: 'Hotel, Leh' },
  {
    day: 10, title: 'Leh to Sarchu over Tanglang La', altitude: '5,328m at the pass', distance: '250 km',
    meals, accommodation: 'Camp, Sarchu',
    activities: [
      'Onto the Manali highway at Upshi and up to Tanglang La at 17,480 ft.',
      'Across the More Plains, flat and high and faster than it looks.',
      'Down the Gata Loops - 21 hairpins stacked into one hillside - to Sarchu at 4,290m.',
      'Sarchu is the highest night of the trip. Expect broken sleep and do not let it alarm you.',
    ],
  },
  {
    day: 11, title: 'Sarchu to Manali over Baralacha La and the Atal Tunnel', altitude: '4,890m at the pass', distance: '220 km',
    meals, accommodation: 'Hotel, Manali',
    activities: [
      'Baralacha La early, then Zing Zing Bar and down to Jispa and Keylong.',
      'The Atal Tunnel takes 9 km off what used to be the Rohtang crossing.',
      'Green returns suddenly on the Manali side. After ten days of high desert it is a genuine shock.',
      'Overnight in Manali.',
    ],
  },
  {
    day: 12, title: 'Manali at Leisure | Evening Coach to Delhi', altitude: '2,050m', distance: '—',
    meals: 'Breakfast', accommodation: 'Overnight AC Volvo coach',
    activities: [
      'Morning free in Manali. Old Manali, the Hadimba temple, or simply a long breakfast.',
      'Bikes handed back and kit repacked in the afternoon.',
      'Evening boarding for the overnight Volvo to Delhi.',
    ],
  },
  {
    day: 13, title: 'Arrive in Delhi | Trip Ends', altitude: '216m', distance: '—',
    meals: '—', accommodation: '—',
    activities: [
      'Morning arrival in Delhi and the end of the traverse.',
      'Twelve nights, Srinagar to Delhi under your own wheels, with Umling La in the middle of it.',
    ],
  },
];

/* ------------------------------ 2. Delhi -> Manali -> Leh -> Srinagar 13D */

const MANALI_FIRST = [
  {
    day: 1, title: 'Delhi to Manali | Overnight Coach', altitude: '216m to 2,050m', distance: '—',
    meals: '—', accommodation: 'Overnight AC Volvo coach',
    activities: [
      'Evening boarding in New Delhi for the overnight Volvo to Manali.',
      'Travel light on the coach; the backup vehicle takes the heavy luggage from Manali onward.',
    ],
  },
  {
    day: 2, title: 'Arrive in Manali | Bikes and Briefing', altitude: '2,050m', distance: '—',
    meals: 'Dinner', accommodation: 'Hotel, Manali',
    activities: [
      'Morning arrival, hotel check-in and rest.',
      'Bike handover, gear check and the safety and altitude briefing.',
      'Afternoon free in Old Manali.',
      'Read the altitude note on Day 4 before you ride. Going north from Manali gains height much faster than the Srinagar approach.',
    ],
  },
  {
    day: 3, title: 'Manali to Sarchu over the Atal Tunnel and Baralacha La', altitude: '4,890m at the pass', distance: '220 km',
    meals, accommodation: 'Camp, Sarchu',
    activities: [
      'Through the Atal Tunnel, then Keylong and Jispa up the Bhaga valley.',
      'Zing Zing Bar and the climb to Baralacha La at 16,040 ft.',
      'Green gives way to high desert inside a single morning.',
      'Overnight at the Sarchu camps, 4,290m. A hard night at height this early in the trip.',
    ],
  },
  {
    day: 4, title: 'Sarchu to Leh over Nakee La, Lachung La and Tanglang La', altitude: '5,328m at Tanglang La', distance: '255 km',
    meals, accommodation: 'Hotel, Leh',
    activities: [
      'The Gata Loops first, 21 hairpins up the hillside out of the Sarchu plain.',
      'Nakee La at 15,547 ft and Lachung La at 16,616 ft in quick succession, then the More Plains.',
      'Tanglang La at 17,480 ft and the long descent along the Indus into Leh.',
      'Be straight with yourself tonight. Four days from Delhi you are sleeping at 3,524m with three 16,000 ft passes behind you and Khardung La tomorrow. Tell the road captain early if you have a headache - that is what he is here for.',
    ],
  },
  { day: 5, ...NUBRA_DAY, meals, accommodation: 'Camp / Hotel, Hunder' },
  { day: 6, ...TURTUK_DAY, meals, accommodation: 'Camp / Hotel, Hunder' },
  { day: 7, ...PANGONG_DAY, meals, accommodation: 'Camp / Homestay, Pangong' },
  { day: 8, ...HANLE_DAY, meals, accommodation: 'Homestay, Hanle' },
  { day: 9, ...UMLING_DAY, meals, accommodation: 'Homestay, Hanle' },
  { day: 10, ...CHUMATHANG_DAY, meals, accommodation: 'Hotel, Leh' },
  {
    day: 11, title: 'Leh to Kargil over Fotu La and Namika La', altitude: '4,108m at Fotu La', distance: '230 km',
    meals, accommodation: 'Hotel, Kargil',
    activities: [
      'West down the Indus past Magnetic Hill and Sangam.',
      'Lamayuru and the Moonland badlands, then Fotu La and Namika La.',
      'Mulbekh and its rock-carved Maitreya beside the road.',
      'Overnight in Kargil.',
    ],
  },
  {
    day: 12, title: 'Kargil to Srinagar over Zoji La', altitude: '3,528m at the pass', distance: '205 km',
    meals, accommodation: 'Hotel / Houseboat, Srinagar',
    activities: [
      'The Kargil war memorial, then Drass, second-coldest inhabited place on earth.',
      'Down Zoji La into Kashmir - narrow, often wet, and the most weather-dependent pass of the trip.',
      'Sonamarg and the Sindh valley, green all the way to Srinagar.',
      'Farewell dinner, and a night on the Dal if houseboats are running.',
    ],
  },
  {
    day: 13, title: 'Departure from Srinagar', altitude: '1,585m', distance: '—',
    meals: 'Breakfast', accommodation: '—',
    activities: [
      'Transfer to Srinagar airport for your onward flight.',
      'Twelve nights, Delhi to Srinagar under your own wheels, Umling La included.',
    ],
  },
];

const SRINAGAR_FIRST_DEPARTURES = [
  { start: '2027-05-29', end: '2027-06-10', bookedSeats: 14, interestedCount: 38, tag: 'fixed-departure' },
  { start: '2027-06-12', end: '2027-06-24', bookedSeats: 19, interestedCount: 47, tag: 'fixed-departure' },
  { start: '2027-06-26', end: '2027-07-08', bookedSeats: 17, interestedCount: 43, tag: 'fixed-departure' },
  { start: '2027-07-10', end: '2027-07-22', bookedSeats: 21, interestedCount: 52, tag: 'fixed-departure' },
  { start: '2027-07-24', end: '2027-08-05', bookedSeats: 16, interestedCount: 40, tag: 'fixed-departure' },
  { start: '2027-08-07', end: '2027-08-19', bookedSeats: 13, interestedCount: 34, tag: 'fixed-departure' },
  { start: '2027-08-21', end: '2027-09-02', bookedSeats: 11, interestedCount: 29, tag: 'fixed-departure' },
  { start: '2027-09-04', end: '2027-09-16', bookedSeats: 9,  interestedCount: 23, tag: 'fixed-departure' },
];

const MANALI_FIRST_DEPARTURES = [
  { start: '2027-06-05', end: '2027-06-17', bookedSeats: 12, interestedCount: 33, tag: 'fixed-departure' },
  { start: '2027-06-19', end: '2027-07-01', bookedSeats: 16, interestedCount: 41, tag: 'fixed-departure' },
  { start: '2027-07-03', end: '2027-07-15', bookedSeats: 18, interestedCount: 46, tag: 'fixed-departure' },
  { start: '2027-07-17', end: '2027-07-29', bookedSeats: 15, interestedCount: 38, tag: 'fixed-departure' },
  { start: '2027-07-31', end: '2027-08-12', bookedSeats: 14, interestedCount: 36, tag: 'fixed-departure' },
  { start: '2027-08-14', end: '2027-08-26', bookedSeats: 12, interestedCount: 31, tag: 'fixed-departure' },
  { start: '2027-08-28', end: '2027-09-09', bookedSeats: 10, interestedCount: 26, tag: 'fixed-departure' },
  { start: '2027-09-11', end: '2027-09-23', bookedSeats: 7,  interestedCount: 19, tag: 'fixed-departure' },
];

/* -------------------------------------------------------------------- upsert */

async function resolveCategory() {
  const existing = await prisma.category.findFirst({
    where: { OR: [{ slug: 'expedition' }, { slug: 'bike-trips' }, { name: 'Expedition' }, { name: 'Bike Trips' }] },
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
  pkgData: Record<string, any>,
  batches: Array<{ start: string; end: string; bookedSeats: number; interestedCount: number; tag: string }>,
) {
  const { slug, ...rest } = pkgData;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = { categoryId, ...rest };

  const pkg = await prisma.package.upsert({ where: { slug }, update: data, create: { slug, ...data } });

  let created = 0, updated = 0;
  for (const b of batches) {
    const startDate = new Date(`${b.start}T00:00:00.000Z`);
    const endDate = new Date(`${b.end}T00:00:00.000Z`);
    const existingDep = await prisma.departure.findFirst({ where: { packageId: pkg.id, startDate } });
    const depData = {
      endDate, seats: 24, minSeats: 8,
      bookedSeats: b.bookedSeats, interestedCount: b.interestedCount,
      price: pkg.discountedPrice,
      status: b.bookedSeats >= 24 ? 'full' : 'available',
      startLocation: pkg.startPoint, endLocation: pkg.endPoint, tag: b.tag,
    };
    if (existingDep) { await prisma.departure.update({ where: { id: existingDep.id }, data: depData }); updated++; }
    else { await prisma.departure.create({ data: { packageId: pkg.id, startDate, ...depData } }); created++; }
  }
  console.log(`  ${pkg.slug} (id ${pkg.id}): ${created} departures created, ${updated} updated`);
  return pkg;
}

const SHARED = {
  duration: '12N/13D',
  nights: 12,
  maxAltitude: '19,024 ft',
  originalPrice: 47999,
  discountedPrice: 39999,
  bookingAmount: 2500,
  isBestSeller: true,
  isFeatured: true,
  isGroupTour: true,
  isActive: true,
  difficulty: 'Challenging',
  minAge: 18,
  maxGroupSize: 24,
  rating: 4.9,
  reviewCount: 0,
  inclusions: INCLUSIONS,
  exclusions: EXCLUSIONS,
  cancellationPolicy: CANCELLATION,
  bikeOptions: riderTiers(39999, 52999, 28999, 36999),
};

const HIGHLIGHTS = [
  'Umling La at 19,024 ft, the highest motorable road in the world',
  'Hanle, its dark-sky reserve and India\'s highest astronomical observatory',
  'Khardung La, Tanglang La, Baralacha La, Fotu La and Zoji La in one trip',
  'Turtuk and the Balti villages close to the Line of Control',
  'Pangong Tso, 134 km long and running into Tibet',
  'The Rezang La memorial at Chushul',
  'The Gata Loops and the More Plains on the Manali highway',
  'A full Himalayan traverse: Kashmir green to high desert to Himachal green',
];

async function main() {
  console.log('Seeding the two 12N/13D full-traverse packages...');
  const cat = await resolveCategory();
  console.log(`  category: ${cat.name} (id ${cat.id})`);

  await upsertPackageAndBatches(cat.id, {
    slug: 'srinagar-leh-manali-umling-12n13d',
    title: 'Srinagar to Manali Grand Traverse (with Umling La)',
    tagline: 'The whole range, Kashmir to Himachal, over the highest road on earth',
    description:
      'The complete traverse, ridden the gentle way round. Srinagar at 1,585m gives you three days of steady climbing into Ladakh before anything serious, which is why this direction suits riders doing the Himalaya for the first time. Zoji La and Fotu La into Leh, Khardung La into Nubra, the Balti villages at Turtuk, the Shyok crossing to Pangong, then south to Hanle and up Umling La at 19,024 ft - the highest motorable road in the world. Out over Tanglang La and Baralacha La to Manali, and the overnight coach to Delhi. Thirteen days, five major passes and the full width of the range.',
    route: 'Srinagar - Zoji La - Kargil - Fotu La - Leh - Khardung La - Nubra - Turtuk - Shyok - Pangong - Hanle - Umling La - Chumathang - Leh - Tanglang La - Sarchu - Baralacha La - Manali - Delhi',
    startPoint: 'Srinagar',
    endPoint: 'Delhi',
    highlights: HIGHLIGHTS,
    itinerary: SRINAGAR_FIRST,
    ...SHARED,
  }, SRINAGAR_FIRST_DEPARTURES);

  await upsertPackageAndBatches(cat.id, {
    slug: 'delhi-manali-leh-srinagar-umling-12n13d',
    title: 'Manali to Srinagar Grand Traverse (with Umling La)',
    tagline: 'Delhi to Kashmir the hard way, with Umling La in the middle',
    description:
      'The same traverse ridden north-west, and the tougher of the two. From Manali you are over Baralacha La on Day 3 and sleeping at Sarchu, then across Nakee La, Lachung La and Tanglang La into Leh on Day 4 - a fast altitude gain with no rest day before Khardung La. Experienced riders prefer it precisely for that. Nubra, Turtuk, the Shyok crossing to Pangong, Hanle and Umling La at 19,024 ft, then west over Fotu La and down Zoji La into Kashmir. Thirteen days ending on the Dal.',
    route: 'Delhi - Manali - Atal Tunnel - Baralacha La - Sarchu - Tanglang La - Leh - Khardung La - Nubra - Turtuk - Shyok - Pangong - Hanle - Umling La - Chumathang - Leh - Fotu La - Kargil - Zoji La - Srinagar',
    startPoint: 'Delhi',
    endPoint: 'Srinagar',
    highlights: HIGHLIGHTS,
    itinerary: MANALI_FIRST,
    ...SHARED,
  }, MANALI_FIRST_DEPARTURES);

  console.log('Done.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
