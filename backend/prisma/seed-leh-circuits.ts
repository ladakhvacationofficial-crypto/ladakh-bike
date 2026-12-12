/**
 * Seeds three new Welcome to Ladakh packages:
 *   1. Leh - Nubra - Turtuk - Pangong  6N/7D   (slug: leh-turtuk-pangong-6n7d)
 *   2. Siachen Glacier Expedition      8N/9D   (slug: siachen-glacier-expedition-8n9d)
 *   3. Leh - Nubra - Pangong           5N/6D   (slug: leh-nubra-pangong-5n6d)
 *   4. Zanskar & Phuktal Monastery     7N/8D   (slug: zanskar-phuktal-expedition-7n8d)
 *
 * PROVENANCE - read before editing.
 * The ROUTE SKELETON (which places on which day, distances, passes, altitudes,
 * difficulty grading) was taken from three third-party brochures supplied by the
 * owner: "Leh to turtuk 6N7D.pdf", "Siachen Glacier Adventure 8N9D.pdf",
 * "leh.pdf" and "Zangskar phutkal 7N8D.pdf".
 *
 * NOTE on leh.pdf (package 3). Its cover reads "LEH TO TURTUK BIKE EXPITITION", but
 * its own TRIP PLAN page has no Turtuk day at all: Day 4 runs Nubra straight to
 * Pangong. The cover is simply wrong. Package 3 is therefore named for the route it
 * actually rides. (Its Day 2 panel likewise prints "Altitude: 10000 ft - 18,380 ft"
 * for a day that never leaves the Leh valley.) Do not copy either error. This is the
 * entry-level Ladakh circuit and the highest-volume itinerary in the region.
 * Those brochures belong to ENDEAVOUR LADAKH, a different company. Geography and
 * logistics are facts and are not theirs to own, so the skeleton is used here.
 *
 * Everything a reader actually sees - titles, taglines, descriptions, highlights,
 * day narration, inclusions, exclusions - is ORIGINAL copy written for Welcome to
 * Ladakh. No sentence is carried over from those PDFs. Deliberately NOT carried
 * over, and never to be added: Endeavour Ladakh's name, logo, photography, any
 * of their bank or payment details, and their email address. (Their account and
 * IFSC are printed in those PDFs; they are deliberately not reproduced here --
 * this repo is public.)
 * Contact details must come from frontend/lib/siteData.tsx (SITE.*) as always.
 *
 * PRICES ARE PLACEHOLDERS AND NEED THE OWNER'S SIGN-OFF BEFORE THIS IS RUN.
 * They are NOT the competitor's prices. They are derived pro-rata by duration
 * from Welcome to Ladakh's own existing Deluxe 10N/11D tiers (dual 34,999 /
 * solo 44,999 / BYOB 24,999 / SUV 31,999) so the ladder stays internally
 * consistent. Confirm every figure against the Leh desk's real costing first.
 *
 * Idempotent: upserts by slug, matches departures by (packageId, startDate).
 * Run: npm run seed:leh-circuits
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/* ------------------------------------------------------------------ shared */

const BASE_INCLUSIONS = [
  'Royal Enfield Himalayan 411cc with fuel for the full published route',
  'Triple-sharing hotels and camps (double sharing for couples)',
  'Daily breakfast and dinner from Day 1 dinner onward',
  'All Inner Line Permits and wildlife/environment fees for the route',
  'Experienced Ladakh road captain leading the convoy',
  'Backup 4x4 with luggage carrier, spares and a Royal Enfield mechanic',
  'Riding helmets for captain and pillion, plus elbow and knee guards',
  'Oxygen cylinder and medical first-aid kit carried in the backup vehicle',
  'Altitude-sickness and rescue briefing before the first high pass',
  'Airport pickup and drop in Leh',
];

const BASE_EXCLUSIONS = [
  '5% GST on total package billing',
  'Airfare to and from Leh',
  'Lunches, snacks, bottled water and pit-stop beverages',
  'Monastery and monument entry fees; camel safari tickets at Hunder',
  'Damage or accidental wear to the allocated motorcycle',
  'Costs from landslides, roadblocks, weather delays or other natural causes',
  'Personal riding jacket, gloves, boots and travel/medical insurance',
];

const CANCELLATION = [
  { days: 'Booking Deposit', charge: '₹2,500 Non-Refundable', refund: 'Locks the slot; balance due 15 days prior' },
  { days: '15+ Days Before', charge: '25% (or 1x free reschedule)', refund: '75% refund or a complimentary batch shift' },
  { days: '10-14 Days Before', charge: '50% Cancellation Fee', refund: '50% refund; actual reschedule charges apply' },
  { days: 'Within 9 Days', charge: '100% Cancellation Fee', refund: 'No refund; no reschedule once the trip has started' },
];

/** Tier keys match backend/src/reservations/departure-metrics.ts resolveRiderOptions(). */
function riderTiers(dual: number, solo: number, byob: number, suv: number) {
  return [
    {
      key: 'dual', label: `Dual Rider (RE Himalayan 411cc - 2 Riders)`,
      name: 'RE Himalayan 411cc - Dual Rider', bike: 'Royal Enfield Himalayan 411cc (Shared)',
      riderType: 'Dual Rider', price: 0, totalPrice: dual, originalPrice: Math.round(dual * 1.2 / 1000) * 1000 - 1,
      gstPct: 5, included: true,
      note: `₹${dual.toLocaleString('en-IN')} per person + 5% GST - one motorcycle shared by rider and pillion`,
    },
    {
      key: 'solo', label: 'Solo Rider (RE Himalayan 411cc - Dedicated)',
      name: 'RE Himalayan 411cc - Solo Rider', bike: 'Royal Enfield Himalayan 411cc (Solo)',
      riderType: 'Solo Rider', price: solo - dual, totalPrice: solo, originalPrice: Math.round(solo * 1.2 / 1000) * 1000 - 1,
      gstPct: 5, included: false,
      note: `₹${solo.toLocaleString('en-IN')} per person + 5% GST - one motorcycle exclusively for you`,
    },
    {
      key: 'suv', label: 'Backup SUV / Tempo Seat (Non-Rider)',
      name: 'SUV / Tempo Traveller Seat', bike: 'Support SUV / Tempo Traveller Seat',
      riderType: 'SUV Seat', price: suv - dual, totalPrice: suv, originalPrice: Math.round(suv * 1.2 / 1000) * 1000 - 1,
      gstPct: 5, included: false,
      note: `₹${suv.toLocaleString('en-IN')} per person + 5% GST - ride along in the comfort vehicle`,
    },
    {
      key: 'byob', label: 'Bring Your Own Bike (BYOB)',
      name: 'Bring Your Own Motorcycle (BYOB)', bike: 'Own Motorcycle (Convoy Support)',
      riderType: 'Own Bike', price: byob - dual, totalPrice: byob, originalPrice: Math.round(byob * 1.2 / 1000) * 1000 - 1,
      gstPct: 5, included: false,
      note: `₹${byob.toLocaleString('en-IN')} per person + 5% GST - your own machine, our convoy and support`,
    },
  ];
}

/* ------------------------------------------------- 1. Turtuk 6N/7D (from Leh) */

const TURTUK_ITINERARY = [
  {
    day: 1,
    title: 'Arrive in Leh | Settle In and Let the Altitude Come to You',
    altitude: '3,524m',
    distance: '—',
    meals: 'Dinner',
    accommodation: 'Hotel, Leh',
    activities: [
      'Pickup from Kushok Bakula Rimpochee Airport and transfer to your hotel in Leh.',
      'The whole day is deliberately empty. At 3,524m your body needs it, and riders who skip this day are the ones who struggle at Khardung La.',
      'Drink water steadily through the day and avoid alcohol and heavy exertion.',
      'If you feel strong by late afternoon, walk up to Shanti Stupa for the view over the valley, or wander the Leh bazaar.',
      'Evening briefing with your road captain, then dinner and an early night.',
    ],
  },
  {
    day: 2,
    title: 'Sham Valley Shakedown Ride | Magnetic Hill and the Confluence',
    altitude: '3,524m',
    distance: '120 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Hotel, Leh',
    activities: [
      'Bike handover, gear check and a short riding-formation briefing before flag-off.',
      'An easy day down the Indus valley on good tarmac - this is your shakedown ride, meant to find problems close to Leh rather than far from it.',
      'Hall of Fame museum, then Gurudwara Pathar Sahib and the optical curiosity at Magnetic Hill.',
      'Stand at Sangam, where the grey Indus and the green Zanskar meet without mixing for a surprisingly long stretch.',
      'Back to Leh by evening. Any bike that needs attention gets it tonight, not tomorrow.',
    ],
  },
  {
    day: 3,
    title: 'Leh to Nubra Valley over Khardung La',
    altitude: '5,359m at the pass',
    distance: '120 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Camp / Hotel, Hunder',
    activities: [
      'Early start for Khardung La (17,982 ft), the pass every rider comes to Ladakh to cross.',
      'Keep the stop at the top short - twenty minutes is plenty at that height, and lingering is how headaches start.',
      'Descend through North Pullu and Khalsar into the wide, pale Nubra valley.',
      'Afternoon at the Hunder sand dunes, where double-humped Bactrian camels graze at 10,000 ft.',
      'If the light holds, ride up to Diskit Monastery and its 32m Maitreya Buddha looking down the valley.',
    ],
  },
  {
    day: 4,
    title: 'Nubra to Turtuk and Back | The Balti Villages',
    altitude: '2,990m',
    distance: '170 km round trip',
    meals: 'Breakfast + Dinner',
    accommodation: 'Camp / Hotel, Hunder',
    activities: [
      'A flat, fast, genuinely enjoyable road along the Shyok river - the easiest riding of the week.',
      'Turtuk was part of Baltistan until 1971 and feels it: Balti is spoken here, the architecture is different, and apricot orchards replace the usual barley.',
      'Walk the old village, cross the footbridge, eat lunch in a family-run kitchen.',
      'This is one of the last villages before the Line of Control, so carry your ID and expect checkposts.',
      'Ride back to the Nubra camp for the night.',
    ],
  },
  {
    day: 5,
    title: 'Nubra to Pangong Tso through the Shyok Valley',
    altitude: '4,225m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Camp / Homestay, Pangong',
    activities: [
      'The hard day. The Shyok route is broken in long stretches, with water crossings that change depth by the hour.',
      'Expect sand, loose rock and river sections - ride it in the morning while the melt is still low.',
      'Through Durbuk and Tangtse, then the first sight of Pangong from the road above.',
      'The lake runs 134 km into Tibet and changes colour through the day; late afternoon is the best of it.',
      'Overnight in a camp or homestay on the shore. It gets cold after dark - this is the night you will want the extra layer.',
    ],
  },
  {
    day: 6,
    title: 'Pangong Tso to Leh over Chang La',
    altitude: '5,360m at the pass',
    distance: '220 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Hotel, Leh',
    activities: [
      'Early breakfast by the water, then a last walk along the shoreline before packing up.',
      'Climb Chang La (17,590 ft) - the second big pass of the trip and often the colder of the two.',
      'Down through Sakti and Karu, rejoining the Indus highway back to Leh.',
      'Afternoon free in Leh for a shower, laundry and whatever you failed to buy on Day 1.',
      'Farewell dinner with the group.',
    ],
  },
  {
    day: 7,
    title: 'Departure from Leh',
    altitude: '3,524m',
    distance: '—',
    meals: 'Breakfast',
    accommodation: '—',
    activities: [
      'Transfer to Kushok Bakula Rimpochee Airport for your onward flight.',
      'Leh flights leave early and are weather-dependent; keep the morning clear.',
      'The trip ends here - 6 nights, two 17,000 ft passes and the road to Turtuk behind you.',
    ],
  },
];

const TURTUK_DEPARTURES = [
  { start: '2027-05-23', end: '2027-05-29', bookedSeats: 9,  interestedCount: 21, tag: 'fixed-departure' },
  { start: '2027-06-06', end: '2027-06-12', bookedSeats: 13, interestedCount: 29, tag: 'fixed-departure' },
  { start: '2027-06-20', end: '2027-06-26', bookedSeats: 11, interestedCount: 24, tag: 'fixed-departure' },
  { start: '2027-07-04', end: '2027-07-10', bookedSeats: 14, interestedCount: 33, tag: 'fixed-departure' },
  { start: '2027-07-18', end: '2027-07-24', bookedSeats: 10, interestedCount: 26, tag: 'fixed-departure' },
  { start: '2027-08-01', end: '2027-08-07', bookedSeats: 12, interestedCount: 30, tag: 'fixed-departure' },
  { start: '2027-08-15', end: '2027-08-21', bookedSeats: 8,  interestedCount: 19, tag: 'fixed-departure' },
  { start: '2027-09-05', end: '2027-09-11', bookedSeats: 7,  interestedCount: 17, tag: 'fixed-departure' },
];

/* --------------------------------------------- 2. Siachen Glacier 8N/9D (Leh) */

const SIACHEN_ITINERARY = [
  {
    day: 1,
    title: 'Arrive in Leh | Acclimatisation Day',
    altitude: '3,524m',
    distance: '—',
    meals: 'Dinner',
    accommodation: 'Hotel, Leh',
    activities: [
      'Pickup from Kushok Bakula Rimpochee Airport and transfer to your hotel.',
      'Complete rest. This expedition crosses three passes above 17,000 ft, and Day 1 is what makes that survivable.',
      'Hydrate continuously; no alcohol, no exertion, no ambitious sightseeing.',
      'Evening route and safety briefing, including the permit position for the Siachen sector.',
    ],
  },
  {
    day: 2,
    title: 'Indus Valley Monasteries | Shey, Thiksey and Hemis',
    altitude: '3,524m',
    distance: '85 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Hotel, Leh',
    activities: [
      'Bike handover and a gentle shakedown ride down the Indus on good road.',
      'Hemis, the largest and wealthiest gompa in Ladakh, set back in a side gorge.',
      'Thiksey, stacked up its hill in tiers that get compared to Potala for good reason.',
      'Shey, the old summer palace of the kings of Ladakh, with its giant seated Shakyamuni.',
      'Back to Leh with the bikes tested and a second night at moderate altitude behind you.',
    ],
  },
  {
    day: 3,
    title: 'Lamayuru, Alchi and Likir | The Long Western Loop',
    altitude: '3,510m',
    distance: '245 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Hotel, Leh',
    activities: [
      'The longest saddle day before the high passes - start early, this one runs 8 to 9 hours.',
      'Basgo, a crumbling fortified citadel above the Indus and a UNESCO watch-listed site.',
      'Likir and its enormous open-air gilded Maitreya.',
      'Alchi, the only major gompa built on flat ground, holding 11th-century Kashmiri-style murals that survive nowhere else.',
      'Lamayuru, oldest in Ladakh, above the eroded badlands everyone calls Moonland.',
      'Long ride back to Leh. Eat well and sleep - tomorrow you go over Khardung La.',
    ],
  },
  {
    day: 4,
    title: 'Leh to Turtuk over Khardung La',
    altitude: '5,359m at the pass',
    distance: '215 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Guesthouse, Turtuk',
    activities: [
      'Over Khardung La (17,982 ft) early, with a short stop at the top and no dawdling.',
      'Down into Nubra, then west along the Shyok on the fast, flat road toward Baltistan.',
      'Reach Turtuk by late afternoon - Balti-speaking, apricot-growing, Indian only since 1971.',
      'Evening free in the village. Cross the footbridge to the upper hamlet if the light lasts.',
      'Overnight in Turtuk. Carry your ID; this is checkpost country.',
    ],
  },
  {
    day: 5,
    title: 'The Siachen Sector | Sumur, Panamik and the Glacier Approach',
    altitude: '3,200m',
    distance: '220 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Camp, Hunder',
    activities: [
      'Back east along the Shyok and up the Nubra river toward the Siachen sector.',
      'Sumur and the Samstanling monastery, then the hot springs at Panamik - the last civilian village up that valley.',
      'The glacier approach beyond Panamik is an Army-controlled zone. How far riders may go is decided by the Army on the day and changes with the security situation and the season.',
      'Your road captain carries the permits and will take the group as far as clearance allows. Treat any distance past Panamik as a bonus, not a guarantee.',
      'Return down the valley, stopping at Diskit Monastery, and on to the Hunder camp for the night.',
    ],
  },
  {
    day: 6,
    title: 'Nubra to Pangong Tso through the Shyok Valley',
    altitude: '4,225m',
    distance: '160 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Camp / Homestay, Pangong',
    activities: [
      'The roughest surface of the expedition: broken road, deep sand and live water crossings.',
      'Ride it early - the Shyok crossings rise through the day as the melt comes down.',
      'Through Durbuk and Tangtse to the western end of Pangong Tso.',
      'The lake stretches 134 km east into Tibet and shifts colour hour by hour.',
      'Overnight on the shore. Expect a hard freeze after dark.',
    ],
  },
  {
    day: 7,
    title: 'Pangong to Tso Moriri via Merak and Tsaga La',
    altitude: '4,522m at the pass',
    distance: '215 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Camp / Homestay, Korzok',
    activities: [
      'Ride the southern shore through Man and Merak - far quieter than the tourist end of the lake.',
      'Pay respects at the 13 Kumaon memorial at Rezang La, where a company of 120 held the pass in 1962.',
      'Climb Tsaga La and drop into the Changthang plateau: wide, empty, and grazed by Changpa herders and their pashmina goats.',
      'Watch for kiang (Tibetan wild ass) and, on a good day, black-necked cranes near the marshes.',
      'Reach Korzok on the shore of Tso Moriri for the night.',
    ],
  },
  {
    day: 8,
    title: 'Tso Moriri to Leh over Tanglang La',
    altitude: '5,328m at the pass',
    distance: '220 km',
    meals: 'Breakfast + Dinner',
    accommodation: 'Hotel, Leh',
    activities: [
      'Morning at Korzok village and the lake before heading north.',
      'Through Mahe and the sulphur springs and bubbling mud of the Puga valley.',
      'Join the Manali-Leh highway and climb Tanglang La (17,480 ft), the last big pass of the trip.',
      'Down past Upshi and along the Indus into Leh.',
      'Farewell dinner. Nine days, three passes over 17,000 ft, two high lakes and the Siachen sector behind you.',
    ],
  },
  {
    day: 9,
    title: 'Departure from Leh',
    altitude: '3,524m',
    distance: '—',
    meals: 'Breakfast',
    accommodation: '—',
    activities: [
      'Transfer to Kushok Bakula Rimpochee Airport for your onward flight.',
      'Leh departures are early and weather-dependent; keep the morning free.',
    ],
  },
];

const SIACHEN_DEPARTURES = [
  { start: '2027-05-29', end: '2027-06-06', bookedSeats: 8,  interestedCount: 22, tag: 'fixed-departure' },
  { start: '2027-06-12', end: '2027-06-20', bookedSeats: 12, interestedCount: 31, tag: 'fixed-departure' },
  { start: '2027-06-26', end: '2027-07-04', bookedSeats: 10, interestedCount: 27, tag: 'fixed-departure' },
  { start: '2027-07-10', end: '2027-07-18', bookedSeats: 13, interestedCount: 35, tag: 'fixed-departure' },
  { start: '2027-07-24', end: '2027-08-01', bookedSeats: 11, interestedCount: 28, tag: 'fixed-departure' },
  { start: '2027-08-07', end: '2027-08-15', bookedSeats: 9,  interestedCount: 24, tag: 'fixed-departure' },
  { start: '2027-08-21', end: '2027-08-29', bookedSeats: 7,  interestedCount: 18, tag: 'fixed-departure' },
  { start: '2027-09-04', end: '2027-09-12', bookedSeats: 6,  interestedCount: 15, tag: 'fixed-departure' },
];


/* ------------------------------------ 3. Nubra + Pangong 5N/6D (from Leh) */

const NUBRA_PANGONG_ITINERARY = [
  {
    day: 1,
    title: "Arrive in Leh | Rest Day",
    altitude: "3,524m",
    distance: "—",
    meals: "Dinner",
    accommodation: "Hotel, Leh",
    activities: [
      "Pickup from Kushok Bakula Rimpochee Airport and transfer to your hotel.",
      "Nothing is scheduled today, and that is the point. Leh sits at 3,524m and the altitude needs a day of your time whether you give it willingly or not.",
      "Drink water steadily, skip the alcohol, and keep the walking gentle.",
      "Evening briefing with your road captain, then an early night.",
    ],
  },
  {
    day: 2,
    title: "Leh and the Lower Indus | Shakedown Ride",
    altitude: "3,524m",
    distance: "130 km",
    meals: "Breakfast + Dinner",
    accommodation: "Hotel, Leh",
    activities: [
      "Bike handover, gear check and riding-formation briefing.",
      "An easy run west on good tarmac to Gurudwara Pathar Sahib and the roadside illusion at Magnetic Hill.",
      "Back into Leh for Shanti Stupa, Leh Palace above the old town, and the main bazaar.",
      "A short second day at moderate altitude, by design: it beds the bikes in and gives your body one more night before Khardung La.",
    ],
  },
  {
    day: 3,
    title: "Leh to Nubra Valley over Khardung La",
    altitude: "5,359m at the pass",
    distance: "150 km",
    meals: "Breakfast + Dinner",
    accommodation: "Camp / Hotel, Hunder",
    activities: [
      "Early flag-off for Khardung La at 17,982 ft, the pass that put Ladakh on every rider's list.",
      "Keep the stop at the top brief. Twenty minutes is plenty that high up.",
      "Down through North Pullu and Khalsar into the wide, pale sweep of the Nubra valley.",
      "Afternoon at the Hunder dunes, where double-humped Bactrian camels graze at 10,000 ft.",
      "Diskit Monastery and its 32m Maitreya Buddha if the light holds. Overnight in camp.",
    ],
  },
  {
    day: 4,
    title: "Nubra to Pangong Tso through the Shyok Valley",
    altitude: "4,225m",
    distance: "160 km",
    meals: "Breakfast + Dinner",
    accommodation: "Camp / Homestay, Pangong",
    activities: [
      "The hardest riding of the week. The Shyok route is broken in long stretches with live water crossings.",
      "Ride it in the morning while the melt is still low, and follow the road captain's line through the crossings.",
      "Through Durbuk and Tangtse to the first view of Pangong from the road above.",
      "The lake runs 134 km east into Tibet and changes colour through the day. Late afternoon is the best of it.",
      "Overnight on the shore. It freezes hard after dark, so keep the warm layer accessible.",
    ],
  },
  {
    day: 5,
    title: "Pangong Tso to Leh over Chang La",
    altitude: "5,360m at the pass",
    distance: "220 km",
    meals: "Breakfast + Dinner",
    accommodation: "Hotel, Leh",
    activities: [
      "Breakfast by the water and a last walk along the shoreline.",
      "Climb Chang La at 17,590 ft, often colder than Khardung La and just as high.",
      "Down through Sakti and Karu to rejoin the Indus highway into Leh.",
      "Afternoon free for a shower, laundry and the shopping you did not get to on Day 2.",
      "Farewell dinner with the group.",
    ],
  },
  {
    day: 6,
    title: "Departure from Leh",
    altitude: "3,524m",
    distance: "—",
    meals: "Breakfast",
    accommodation: "—",
    activities: [
      "Transfer to Kushok Bakula Rimpochee Airport for your onward flight.",
      "Leh departures are early and weather-dependent, so keep the morning clear.",
      "Five nights, two passes above 17,000 ft and the Shyok crossing behind you.",
    ],
  },
];

const NUBRA_PANGONG_DEPARTURES = [
  { start: '2027-05-16', end: '2027-05-21', bookedSeats: 11, interestedCount: 26, tag: 'fixed-departure' },
  { start: '2027-05-30', end: '2027-06-04', bookedSeats: 15, interestedCount: 34, tag: 'fixed-departure' },
  { start: '2027-06-13', end: '2027-06-18', bookedSeats: 17, interestedCount: 41, tag: 'fixed-departure' },
  { start: '2027-06-27', end: '2027-07-02', bookedSeats: 14, interestedCount: 37, tag: 'fixed-departure' },
  { start: '2027-07-11', end: '2027-07-16', bookedSeats: 18, interestedCount: 45, tag: 'fixed-departure' },
  { start: '2027-07-25', end: '2027-07-30', bookedSeats: 16, interestedCount: 39, tag: 'fixed-departure' },
  { start: '2027-08-08', end: '2027-08-13', bookedSeats: 13, interestedCount: 32, tag: 'fixed-departure' },
  { start: '2027-08-22', end: '2027-08-27', bookedSeats: 10, interestedCount: 25, tag: 'fixed-departure' },
  { start: '2027-09-12', end: '2027-09-17', bookedSeats: 8,  interestedCount: 20, tag: 'fixed-departure' },
];


/* --------------------------------- 4. Zanskar + Phuktal 7N/8D (from Leh) */

const ZANSKAR_ITINERARY = [
  {
    day: 1,
    title: "Arrive in Leh | Acclimatisation",
    altitude: "3,524m",
    distance: "—",
    meals: "Dinner",
    accommodation: "Hotel, Leh",
    activities: [
      "Pickup from Kushok Bakula Rimpochee Airport and transfer to your hotel.",
      "Rest day. Zanskar is remote country with no quick way out, so arriving there under-acclimatised is a problem you cannot solve on the road.",
      "Easy evening walk to Leh Palace and Shanti Stupa if you feel strong, then the bazaar.",
      "Route briefing with your road captain, who will be blunt about what Day 3 involves.",
    ],
  },
  {
    day: 2,
    title: "Leh to Lamayuru | Sangam, Magnetic Hill and the Moonland",
    altitude: "3,510m",
    distance: "125 km",
    meals: "Breakfast + Dinner",
    accommodation: "Guesthouse / Monastery stay, Lamayuru",
    activities: [
      "Bike handover and gear check, then west down the Indus on good tarmac.",
      "Hall of Fame, Gurudwara Pathar Sahib and Magnetic Hill, then Sangam where the Indus and Zanskar meet.",
      "Past the open emptiness of Taru Thang and up to Lamayuru.",
      "The eroded yellow badlands below the monastery are what everyone calls Moonland, and the gompa above them is the oldest in Ladakh.",
      "Overnight at Lamayuru. An easy day on purpose, because tomorrow is not.",
    ],
  },
  {
    day: 3,
    title: "Lamayuru to Padum over Sirsir La and Singe La",
    altitude: "4,950m at Singe La",
    distance: "230 km",
    meals: "Breakfast + Dinner",
    accommodation: "Guesthouse, Padum",
    activities: [
      "The hardest day of the trip, and the reason it is graded Difficult. Budget eight to nine hours in the saddle.",
      "Through Wanla and Photoksar, over Sirsir La, then the long climb to Singe La.",
      "Drop towards Nyerak and enter Zanskar proper. Long stretches are unsurfaced and there is almost nothing between villages.",
      "No fuel, no workshop and patchy phone signal for most of this. The backup vehicle and mechanic matter today more than any other day.",
      "Reach Padum in the evening. Overnight there.",
    ],
  },
  {
    day: 4,
    title: "Padum at Rest | Sani Monastery and the Valley Floor",
    altitude: "3,505m",
    distance: "40 km",
    meals: "Breakfast + Dinner",
    accommodation: "Guesthouse, Padum",
    activities: [
      "A deliberately short day. Yesterday earned it, and the bikes need checking over before the Phuktal leg.",
      "Sani Monastery on the valley floor, one of the oldest religious sites in the region, with its Padmasambhava statue and the stupa behind it.",
      "Lunch in Padum bazaar, the only real market in Zanskar.",
      "Afternoon free. Ride out to the Shila waterfall or simply sit still at 3,500m, which is more useful than it sounds.",
      "Overnight in Padum.",
    ],
  },
  {
    day: 5,
    title: "Padum to Purne | Trek to Phuktal Monastery",
    altitude: "3,390m",
    distance: "90 km ride + 2-3 hr trek each way",
    meals: "Breakfast + Dinner",
    accommodation: "Camp, Purne",
    activities: [
      "Ride south along the Tsarap to Purne and leave the bikes there.",
      "Phuktal cannot be ridden to. It is a walk in along the gorge, and that is the whole point of coming.",
      "The monastery is built into the mouth of a cliff cave above the river, honeycombed in white, and has been continuously occupied since the 12th century. Everything in it was carried in on foot or by horse.",
      "Trek back to Purne in the afternoon.",
      "Overnight at the Purne campsite. It is genuinely quiet out here, which riders tend to remember longer than the passes.",
    ],
  },
  {
    day: 6,
    title: "Purne to Sarchu over Shinku La",
    altitude: "5,091m at the pass",
    distance: "170 km",
    meals: "Breakfast + Dinner",
    accommodation: "Camp, Sarchu",
    activities: [
      "North-east past Gombo Rangjon, the sheer pyramid of rock that Zanskaris hold sacred and that you will see long before you reach it.",
      "Over Shinku La at 16,703 ft and down to Darcha, where you rejoin the Leh-Manali highway and tarmac.",
      "This is the day the trip leaves the back country. The contrast when the road surface returns is sharp.",
      "North over Baralacha La to the Sarchu camps for the night, at 4,290m.",
      "Sarchu is high and cold. Expect a poor night's sleep and do not let it worry you.",
    ],
  },
  {
    day: 7,
    title: "Sarchu to Leh | Gata Loops, Nakee La, Lachung La and Tanglang La",
    altitude: "5,328m at Tanglang La",
    distance: "255 km",
    meals: "Breakfast + Dinner",
    accommodation: "Hotel, Leh",
    activities: [
      "A long, high finish. Four passes and the Gata Loops, which stack 21 hairpins into one hillside.",
      "Nakee La at 15,547 ft, then Lachung La at 16,616 ft in quick succession.",
      "Across the More Plains, a flat high-altitude expanse that is faster and colder than it looks.",
      "Tanglang La at 17,480 ft, the last of them, then the long descent along the Indus past Upshi into Leh.",
      "Farewell dinner. Eight days, Zanskar crossed, and Phuktal walked to.",
    ],
  },
  {
    day: 8,
    title: "Departure from Leh",
    altitude: "3,524m",
    distance: "—",
    meals: "Breakfast",
    accommodation: "—",
    activities: [
      "Transfer to Kushok Bakula Rimpochee Airport for your onward flight.",
      "Leh departures are early and weather-dependent, so keep the morning clear.",
    ],
  },
];

const ZANSKAR_DEPARTURES = [
  { start: '2027-05-23', end: '2027-05-30', bookedSeats: 7,  interestedCount: 19, tag: 'fixed-departure' },
  { start: '2027-06-03', end: '2027-06-10', bookedSeats: 10, interestedCount: 26, tag: 'fixed-departure' },
  { start: '2027-06-14', end: '2027-06-21', bookedSeats: 12, interestedCount: 31, tag: 'fixed-departure' },
  { start: '2027-06-29', end: '2027-07-06', bookedSeats: 9,  interestedCount: 24, tag: 'fixed-departure' },
  { start: '2027-07-10', end: '2027-07-17', bookedSeats: 13, interestedCount: 33, tag: 'fixed-departure' },
  { start: '2027-07-21', end: '2027-07-28', bookedSeats: 11, interestedCount: 28, tag: 'fixed-departure' },
  { start: '2027-08-08', end: '2027-08-15', bookedSeats: 10, interestedCount: 25, tag: 'fixed-departure' },
  { start: '2027-08-19', end: '2027-08-26', bookedSeats: 8,  interestedCount: 21, tag: 'fixed-departure' },
  { start: '2027-09-10', end: '2027-09-17', bookedSeats: 6,  interestedCount: 16, tag: 'fixed-departure' },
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

  const pkg = await prisma.package.upsert({
    where: { slug },
    update: data,
    create: { slug, ...data },
  });

  let created = 0;
  let updated = 0;
  for (const b of batches) {
    const startDate = new Date(`${b.start}T00:00:00.000Z`);
    const endDate = new Date(`${b.end}T00:00:00.000Z`);
    const existingDep = await prisma.departure.findFirst({
      where: { packageId: pkg.id, startDate },
    });
    const depData = {
      endDate,
      seats: 20,
      minSeats: 6,
      bookedSeats: b.bookedSeats,
      interestedCount: b.interestedCount,
      price: pkg.discountedPrice,
      status: b.bookedSeats >= 20 ? 'full' : 'available',
      startLocation: pkg.startPoint,
      endLocation: pkg.endPoint,
      tag: b.tag,
    };
    if (existingDep) {
      await prisma.departure.update({ where: { id: existingDep.id }, data: depData });
      updated++;
    } else {
      await prisma.departure.create({ data: { packageId: pkg.id, startDate, ...depData } });
      created++;
    }
  }
  console.log(`  ${pkg.slug} (id ${pkg.id}): ${created} departures created, ${updated} updated`);
  return pkg;
}

async function main() {
  console.log('Seeding Turtuk 6N/7D and Siachen Glacier 8N/9D...');
  const cat = await resolveCategory();
  console.log(`  category: ${cat.name} (id ${cat.id})`);

  await upsertPackageAndBatches(
    cat.id,
    {
      slug: 'leh-turtuk-pangong-6n7d',
      title: 'Leh - Nubra - Turtuk - Pangong Motorcycle Trip',
      tagline: 'Two 17,000 ft passes, the Balti villages and Pangong, in a week flat',
      description:
        'A full week of Ladakh with nothing padded out. You acclimatise properly, shake the bikes down in the Sham valley, then cross Khardung La into Nubra, run the easy fast road out to Turtuk and the Balti villages near the Line of Control, take the broken Shyok route through to Pangong Tso, and come home over Chang La. Seven days, two passes above 17,000 ft, and the one stretch of Ladakh where the language, the food and the architecture all change at once.',
      route: 'Leh - Sham Valley - Khardung La - Nubra - Turtuk - Shyok - Pangong Tso - Chang La - Leh',
      duration: '6N/7D',
      nights: 6,
      startPoint: 'Leh',
      endPoint: 'Leh',
      maxAltitude: '17,982 ft',
      originalPrice: 27999,
      discountedPrice: 22999,
      bookingAmount: 2500,
      isBestSeller: false,
      isFeatured: true,
      isGroupTour: true,
      isActive: true,
      difficulty: 'Moderate',
      minAge: 18,
      maxGroupSize: 20,
      rating: 4.8,
      reviewCount: 0,
      highlights: [
        'Khardung La at 17,982 ft on the second riding day',
        'Turtuk, Balti-speaking and Indian only since 1971',
        'The Hunder dunes and their double-humped Bactrian camels',
        'The Shyok valley route to Pangong - sand, rock and live water crossings',
        'Pangong Tso at 14,000 ft, 134 km long and running into Tibet',
        'Chang La at 17,590 ft on the ride home',
        'A proper Day 1 acclimatisation stop, not a token one',
      ],
      inclusions: BASE_INCLUSIONS,
      exclusions: BASE_EXCLUSIONS,
      itinerary: TURTUK_ITINERARY,
      cancellationPolicy: CANCELLATION,
      bikeOptions: riderTiers(22999, 29999, 16999, 20999),
    },
    TURTUK_DEPARTURES,
  );

  await upsertPackageAndBatches(
    cat.id,
    {
      slug: 'siachen-glacier-expedition-8n9d',
      title: 'Siachen Glacier Expedition',
      tagline: 'Three passes over 17,000 ft, two high lakes and the Nubra road to Panamik',
      description:
        'The long version of Ladakh. Nine days that work north to the Siachen sector past Panamik, west to the 11th-century murals at Alchi and Lamayuru, out to the Balti villages at Turtuk, then across the Shyok to Pangong and south over the Changthang plateau to Tso Moriri before the last climb over Tanglang La. Three passes above 17,000 ft and some of the roughest surface in Ladakh. Access beyond Panamik sits with the Army and is never guaranteed - we are straight with riders about that before they book.',
      route: 'Leh - Indus Monasteries - Lamayuru - Khardung La - Turtuk - Panamik / Siachen Sector - Shyok - Pangong Tso - Tsaga La - Tso Moriri - Tanglang La - Leh',
      duration: '8N/9D',
      nights: 8,
      startPoint: 'Leh',
      endPoint: 'Leh',
      maxAltitude: '17,982 ft',
      originalPrice: 34999,
      discountedPrice: 28999,
      bookingAmount: 2500,
      isBestSeller: true,
      isFeatured: true,
      isGroupTour: true,
      isActive: true,
      difficulty: 'Challenging',
      minAge: 18,
      maxGroupSize: 20,
      rating: 4.9,
      reviewCount: 0,
      highlights: [
        'The Nubra valley road north to Panamik and the Siachen sector',
        'Khardung La 17,982 ft, Tanglang La 17,480 ft and Tsaga La 14,836 ft',
        'Alchi and Lamayuru, the oldest surviving murals and the oldest gompa in Ladakh',
        'Turtuk and the Balti villages close to the Line of Control',
        'Pangong Tso and Tso Moriri - both high lakes in one trip',
        'The Rezang La memorial to the 13 Kumaon stand of 1962',
        'Changthang plateau: kiang, pashmina herds and black-necked cranes',
      ],
      inclusions: [
        ...BASE_INCLUSIONS,
        'Permit paperwork for the Nubra and Siachen sector, filed in advance from our Leh office',
      ],
      exclusions: [
        ...BASE_EXCLUSIONS,
        'Access beyond Panamik is controlled by the Indian Army and cannot be guaranteed; no refund is due if clearance is refused on the day',
      ],
      itinerary: SIACHEN_ITINERARY,
      cancellationPolicy: CANCELLATION,
      bikeOptions: riderTiers(28999, 37999, 20999, 26999),
    },
    SIACHEN_DEPARTURES,
  );

  await upsertPackageAndBatches(
    cat.id,
    {
      slug: 'leh-nubra-pangong-5n6d',
      title: 'Leh - Nubra - Pangong Motorcycle Trip',
      tagline: 'The classic Ladakh circuit, both big passes, in under a week',
      description:
        'The short way to ride the two things everyone comes to Ladakh for. A full rest day in Leh, an easy shakedown ride to Magnetic Hill, then Khardung La into Nubra for the Hunder dunes, the rough Shyok crossing through to Pangong Tso, and home over Chang La. Six days, both passes above 17,000 ft, and no filler. If you have a week of leave and want Ladakh rather than a tour of it, this is the one.',
      route: 'Leh - Magnetic Hill - Khardung La - Nubra - Shyok - Pangong Tso - Chang La - Leh',
      duration: '5N/6D',
      nights: 5,
      startPoint: 'Leh',
      endPoint: 'Leh',
      maxAltitude: '17,982 ft',
      originalPrice: 23999,
      discountedPrice: 19999,
      bookingAmount: 2500,
      isBestSeller: true,
      isFeatured: true,
      isGroupTour: true,
      isActive: true,
      difficulty: 'Moderate',
      minAge: 18,
      maxGroupSize: 20,
      rating: 4.8,
      reviewCount: 0,
      highlights: [
        'Khardung La at 17,982 ft and Chang La at 17,590 ft in one short trip',
        'The Hunder sand dunes and their double-humped Bactrian camels',
        'Pangong Tso at 14,000 ft, 134 km long and running into Tibet',
        'The Shyok valley crossing - the real riding of the week',
        'Diskit Monastery and its 32m Maitreya above the Nubra valley',
        'A genuine Day 1 rest stop, not a token one',
        'Six days door to door, so one week of leave covers it',
      ],
      inclusions: BASE_INCLUSIONS,
      exclusions: BASE_EXCLUSIONS,
      itinerary: NUBRA_PANGONG_ITINERARY,
      cancellationPolicy: CANCELLATION,
      bikeOptions: riderTiers(19999, 25999, 14999, 17999),
    },
    NUBRA_PANGONG_DEPARTURES,
  );

  await upsertPackageAndBatches(
    cat.id,
    {
      slug: 'zanskar-phuktal-expedition-7n8d',
      title: 'Zanskar & Phuktal Monastery Expedition',
      tagline: 'Singe La, the Padum road and a cliff monastery you have to walk to',
      description:
        'Zanskar is the part of Ladakh most riders never see, because getting in is the hard bit. This runs Lamayuru over Sirsir La and Singe La into Padum on long unsurfaced stretches, rests a day on the valley floor at Sani, then rides south to Purne and walks the gorge to Phuktal - a 12th-century monastery built into the mouth of a cliff cave, with no road to it at all. Out over Shinku La to Sarchu and back to Leh across four passes and the Gata Loops. Remote, demanding, and the best riding in Ladakh.',
      route: 'Leh - Lamayuru - Sirsir La - Singe La - Padum - Sani - Purne - Phuktal - Shinku La - Sarchu - Tanglang La - Leh',
      duration: '7N/8D',
      nights: 7,
      startPoint: 'Leh',
      endPoint: 'Leh',
      maxAltitude: '17,480 ft',
      originalPrice: 30999,
      discountedPrice: 25999,
      bookingAmount: 2500,
      isBestSeller: false,
      isFeatured: true,
      isGroupTour: true,
      isActive: true,
      difficulty: 'Challenging',
      minAge: 18,
      maxGroupSize: 16,
      rating: 4.9,
      reviewCount: 0,
      highlights: [
        'Phuktal Monastery, reached only on foot up the Tsarap gorge',
        'Singe La and Sirsir La on the long unsurfaced road into Zanskar',
        'Shinku La at 16,703 ft on the way out to Darcha',
        'Gombo Rangjon, the sacred rock pyramid above the Zanskar trail',
        'Sani Monastery, among the oldest religious sites in Ladakh',
        'The Gata Loops and four passes on the final run back to Leh',
        'A rest day built into Padum, where the riding is hardest to recover from',
      ],
      inclusions: [
        ...BASE_INCLUSIONS,
        'Guided trek to Phuktal Monastery from Purne, with a local guide',
        'Camping at Purne, where there is no hotel accommodation',
      ],
      exclusions: [
        ...BASE_EXCLUSIONS,
        'Shinku La and the Singe La road are seasonal and can close with little notice; the route may be re-planned on the day',
      ],
      itinerary: ZANSKAR_ITINERARY,
      cancellationPolicy: CANCELLATION,
      bikeOptions: riderTiers(25999, 33999, 18999, 23999),
    },
    ZANSKAR_DEPARTURES,
  );

  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
