#!/bin/bash
set -e
echo "=== [41] Enrich Itinerary Data in DB ==="

BACKEND="$USERPROFILE/Desktop/ladakh-bike/backend"

# Create scripts directory first
mkdir -p "$BACKEND/scripts"

cat > "$BACKEND/scripts/enrich-itinerary.js" << 'ENDOFFILE'
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const LEH_TO_LEH_7D = [
  {
    day: 1, title: 'Arrival in Leh | Acclimatization Day',
    altitude: '3524m', meals: 'Dinner', accommodation: 'Hotel Leh',
    activities: [
      'Welcome to Leh (3,524m) — the Land of High Passes. Our team receives you at Kushok Bakula Rimpochhe Airport and transfers you to your hotel.',
      'Check in and rest completely. Today is reserved for acclimatization — your body needs time to adjust to high altitude and thin air.',
      'Stay well-hydrated, avoid physical exertion, and rest for the first 24 hours to prevent Acute Mountain Sickness (AMS).',
      'In the evening, meet your Trip Captain for a detailed briefing: route plan, safety protocols, packing tips, bike allocation, and emergency procedures.',
      'Welcome dinner at the hotel. Get a good night sleep — the adventure begins tomorrow.',
      'Note: No riding today. Acclimatization is critical for a safe high-altitude journey.'
    ]
  },
  {
    day: 2, title: 'Leh Local Sightseeing | Warm-up Ride',
    altitude: '3524m', distance: '70 km', meals: 'Breakfast + Dinner', accommodation: 'Hotel Leh',
    activities: [
      'After breakfast, gear up for your first ride — a 70km warm-up loop around Leh city on your Royal Enfield Himalayan 450.',
      'Visit Shanti Stupa — a white-domed Buddhist stupa built by Japanese Buddhist monks, offering panoramic 360° views of the Leh valley and surrounding peaks at 20,000ft+.',
      'Explore the 17th-century Leh Palace, former royal residence of the King of Ladakh. Nine stories tall, it dominates the Leh skyline and offers stunning views of the city and Stok Kangri (6,153m).',
      'Experience the famous Magnetic Hill (3,559m), where vehicles appear to roll uphill against gravity — a natural optical illusion that has baffled travelers for decades.',
      'Pay your respects at Gurudwara Pathar Sahib (3,450m), a sacred Sikh shrine maintained by the Indian Army, built to honor Guru Nanak Dev Ji.',
      'Stop at the Hall of Fame Museum — a moving tribute to Indian Army soldiers who defended Ladakh. Houses weapons, uniforms, and citations from the Siachen conflict.',
      'Return to hotel in the evening. Bikes are allocated and checked after dinner.',
      'Note: Airport pickups are at 9:00 AM and 12:00 PM only. Hotel check-in time is 11:00 AM.'
    ]
  },
  {
    day: 3, title: 'Leh to Nubra Valley via Khardung La (18,380 ft)',
    altitude: '5602m', distance: '125 km', meals: 'Breakfast + Dinner', accommodation: 'Camp Hunder, Nubra',
    activities: [
      'Early 6:30 AM departure — we need to cross Khardung La before afternoon weather sets in.',
      'Ride to Khardung La (5,602m / 18,380 ft). The ascent takes approximately 2 hours on serpentine mountain roads with dramatic switchbacks and sheer drops.',
      'Summit Khardung La — one of the world\'s highest motorable roads. Take the iconic photo at the milestone. Views of the Karakoram Range are breathtaking. Limit your time at the top to 15-20 minutes due to thin air.',
      'Begin the dramatic descent into Nubra Valley — the landscape transforms magically from barren rocky terrain to a lush valley with sand dunes, poplar trees, and the turquoise Shyok River below.',
      'Stop at South Pullu checkpost. Our team handles all permits and documentation.',
      'Arrive at Hunder Camp in Nubra Valley (3,048m). Check in and rest briefly.',
      'Evening Bactrian camel safari on the famous double-humped sand dunes of Hunder — a surreal experience of riding ancient Silk Road camels through cold desert dunes at 3,000m elevation. Sunset views are extraordinary.',
      'Campfire under the stars. Dinner at camp. The night sky in Nubra is extraordinary — the Milky Way is fully visible far from city lights.'
    ]
  },
  {
    day: 4, title: 'Nubra Valley | Diskit Monastery & Sand Dunes',
    altitude: '3048m', distance: '40 km', meals: 'Breakfast + Dinner', accommodation: 'Camp Hunder, Nubra',
    activities: [
      'Morning leisure — wake up at your own pace. Enjoy breakfast at camp with views of the sand dunes and surrounding peaks.',
      'Ride to Diskit Monastery (3,050m) — the oldest and largest monastery in Nubra Valley, dating back to the 14th century. A giant 32-meter Maitreya Buddha statue overlooks the entire valley.',
      'Visit Samstanling Monastery and explore the unique culture of the Nubra Valley — an ancient trade route connecting Ladakh with Central Asia along the Silk Road.',
      'Return to Hunder sand dunes — unusual cold desert dunes surrounded by snow-capped mountains. This surreal landscape is unique in the world.',
      'Optional: Second camel safari. Free time in the afternoon for village walks, local interaction, or simply relaxing.',
      'Bonfire evening at camp. Group dinner and storytelling around the fire under a brilliant star-filled sky.',
      'Note: Nubra Valley requires an Inner Line Permit — handled entirely by our team.'
    ]
  },
  {
    day: 5, title: 'Nubra to Pangong Tso via Shyok Valley',
    altitude: '4350m', distance: '160 km', meals: 'Breakfast + Dinner', accommodation: 'Lakeside Camp, Pangong',
    activities: [
      'Depart Nubra after breakfast. Today\'s ride through the Shyok River Valley is one of the most scenic in all of Ladakh.',
      'The 160km route follows the turquoise Shyok River through remote villages, desert plains, and rugged mountain terrain. Some sections are rocky trails alongside the river — the riding is adventurous.',
      'Pass through Khalsar, Agham, and Shyok village — ancient settlements that have remained unchanged for centuries. Wave at local children who cheer passing bikes.',
      'First glimpse of Pangong Tso (4,350m) — a high-altitude salt lake stretching 134km into Tibet, with only 45km on the Indian side. The color of the water changes from deep blue to turquoise to green throughout the day.',
      'Arrive at Spangmik lakeside camp. Set up and rest briefly.',
      'Evening on the banks of Pangong Tso watching the sunset paint the mountains gold and the lake turn silver. Among the most photographed landscapes in the Himalayas.',
      'Dinner at the lakeside camp. The silence here is profound — broken only by wavelets on the lakeshore.'
    ]
  },
  {
    day: 6, title: 'Pangong Sunrise | Return to Leh via Chang La (17,590 ft)',
    altitude: '5360m', distance: '225 km', meals: 'Breakfast + Dinner', accommodation: 'Hotel Leh',
    activities: [
      '5:00 AM wake-up for the Pangong sunrise — one of the most extraordinary natural spectacles in India. The first light transforms the lake from darkness to shimmering blue in minutes.',
      'Spend the golden hour at the lake. Photography, meditation, or simply sitting in silence watching one of the world\'s most beautiful natural phenomena.',
      'After breakfast, depart Pangong Tso heading back toward Leh.',
      'Ascend to Chang La (5,360m / 17,590 ft) — the third highest motorable pass in the world. A significant achievement on its own. Views from the top encompass vast Himalayan vistas including the Zanskar range.',
      'Descend through Sakti and Karu villages, passing through the green Indus Valley.',
      'Visit Hemis Monastery — the largest and wealthiest monastery in Ladakh, famous for its annual Hemis Festival. Dating to 1630 CE, it houses rare thangkas, statues, and Tibetan Buddhist artifacts.',
      'Visit Thiksey Monastery (3,600m) — modeled after the Potala Palace in Lhasa, Tibet. The 12-storey monastery overlooks the Indus Valley and houses a magnificent 15-meter Maitreya Buddha statue.',
      'Return to Leh. Freshen up, and gather for the Farewell Dinner — celebrate an incredible journey with your co-riders and Trip Captain.'
    ]
  },
  {
    day: 7, title: 'Departure from Leh',
    altitude: '3524m', meals: 'Breakfast', accommodation: null,
    activities: [
      'Wake up at leisure. Final breakfast in Leh — exchange contacts, share photos, relive the best moments of the journey.',
      'Bike handover to our team. Final paperwork and documentation completed.',
      'Transfer to Leh Airport for your onward journey. Our team drops you in time for your flight.',
      'The journey has ended — but the memories of Khardung La, Nubra Valley, and Pangong Tso will last a lifetime.',
      'Note: We recommend booking afternoon flights from Leh to avoid any last-minute rushing.'
    ]
  }
]

const UMLING_LA_9D = [
  {
    day: 1, title: 'Arrival in Leh | Premium Welcome',
    altitude: '3524m', meals: 'Dinner', accommodation: 'Premium Hotel Leh',
    activities: [
      'Welcome to Leh — starting point of your journey to the world\'s highest motorable road. Our representative meets you at the airport.',
      'Transfer to your premium hotel. Check in and rest — acclimatization begins immediately.',
      'Complimentary oxygen session at the hotel for faster acclimatization (oxygen saturation monitored by our team).',
      'Evening briefing with your Expedition Captain — route presentation, medical protocols, gear inspection, and Umling La altitude preparation.',
      'Welcome dinner. The team shares stories of previous Umling La summits.',
      'Note: This expedition requires participants to be in good health with no pre-existing heart or respiratory conditions.'
    ]
  },
  {
    day: 2, title: 'Leh Acclimatization | Altitude Preparation',
    altitude: '3524m', meals: 'Breakfast + Dinner', accommodation: 'Premium Hotel Leh',
    activities: [
      'Full acclimatization day — absolutely essential before attempting altitudes above 5,500m.',
      'Morning walk to Shanti Stupa (3,560m) — a gentle exercise hike to test your body\'s response to altitude.',
      'Visit Leh Palace and Thiksey Monastery in the afternoon — cultural immersion while your body adjusts.',
      'Blood oxygen levels (SpO2) and heart rate monitored by our team. Anyone with SpO2 below 85% receives additional oxygen support.',
      'Gear check and organization. Your captain conducts a detailed equipment review — riding gear, thermals, emergency medications.',
      'Briefing: What to expect at Umling La (5,799m). AMS symptoms, emergency protocols, and the summit experience.',
      'Early dinner at 8 PM. Lights out by 10 PM — rest is the best preparation for altitude.'
    ]
  },
  {
    day: 3, title: 'Leh to Chumathang Hot Springs',
    altitude: '4500m', distance: '130 km', meals: 'Breakfast + Dinner', accommodation: 'Guesthouse Chumathang',
    activities: [
      'Departure at 8:00 AM. Ride along the ancient Indus Valley — one of the world\'s great rivers, flowing from Tibet through Ladakh.',
      'Pass through Upshi checkpoint where permits are verified by our team.',
      'Ride along the Leh-Manali Highway past stunning canyon scenery, then branch off toward the Hanle road.',
      'Arrive at Chumathang (4,500m) — a remote settlement famous for natural geothermal hot springs by the Indus River banks.',
      'Soak in the Chumathang hot springs — the mineral-rich thermal water (42°C) is deeply rejuvenating after your first high-altitude riding day.',
      'Dinner and early rest. Tomorrow is the gateway to the Rupshu Plateau.'
    ]
  },
  {
    day: 4, title: 'Chumathang to Hanle | Dark Sky Reserve',
    altitude: '4572m', distance: '110 km', meals: 'Breakfast + Dinner', accommodation: 'Guesthouse Hanle',
    activities: [
      'Ride through the Rupshu Plateau — a vast, surreal high-altitude plain. Nomadic Changpa herders tend their pashmina goats across this extraordinary landscape.',
      'Arrive in Hanle (4,572m) — one of India\'s most remote inhabited villages, home to fewer than 200 people.',
      'Visit Hanle Monastery, perched dramatically on a hilltop. Dating to the 11th century, it\'s one of the oldest monasteries in Ladakh.',
      'Visit the Indian Astronomical Observatory at Hanle — home to the world\'s highest optical telescope (4,500m). The IAO studies some of the universe\'s most distant objects from here.',
      'Post-dinner guided stargazing session. Hanle is a designated Dark Sky Reserve — the Milky Way is so clear it looks like a painting. The Andromeda Galaxy is visible to the naked eye.',
      'Early sleep — tomorrow is Summit Day. 4:30 AM wake-up.'
    ]
  },
  {
    day: 5, title: 'SUMMIT DAY — Umling La (5,799m / 19,024 ft)',
    altitude: '5799m SUMMIT', distance: '180 km', meals: 'Breakfast + Dinner', accommodation: 'Guesthouse Hanle',
    activities: [
      '4:30 AM wake-up. Today is the day. Summit day.',
      '5:00 AM departure in the dark, headlights cutting through the silence. The early start is essential — afternoon weather at this altitude can close windows quickly.',
      'Ride through the Korzok plateau as dawn breaks over the Himalaya. The silence is absolute. Stars slowly fade as the sky turns orange, pink, then brilliant blue.',
      'Begin the ascent to Umling La. At 5,000m breathing becomes noticeably difficult. At 5,400m, every minor incline feels enormous. Your captain rides sweep — nobody gets left behind.',
      'SUMMIT: Umling La Pass (5,799m / 19,024 ft) — THE WORLD\'S HIGHEST MOTORABLE ROAD. You made it.',
      'Certificate of Achievement presented at the summit. Team photographs at the milestone sign. A moment of absolute triumph that very few motorcyclists on Earth have experienced.',
      'Limit summit time to 15-20 minutes — oxygen at this altitude is 47% of sea level. Return ride begins.',
      'Descent back to Hanle. The return ride feels completely different. You carry this achievement for life.',
      'Celebration dinner at Hanle. Stories, laughter, camaraderie of those who shared something extraordinary.'
    ]
  },
  {
    day: 6, title: 'Hanle to Pangong Tso via Rezang La',
    altitude: '4350m', distance: '200 km', meals: 'Breakfast + Dinner', accommodation: 'Premium Camp Pangong',
    activities: [
      'Depart Hanle after breakfast. Ride through remote Rupshu terrain toward Pangong Tso.',
      'Stop at Rezang La War Memorial (5,360m) — a deeply moving tribute to C Company, 13 Kumaon Regiment, who defended this pass against Chinese forces in 1962. Every one of the 120 soldiers died fighting.',
      'First view of Pangong Tso from the Chushul side — a rare perspective that most tourists never see.',
      'Arrive at your premium lakeside camp on Pangong Tso\'s southern shore.',
      'Evening at Pangong. After the intensity of Summit Day, this is the perfect place to breathe, reflect, and absorb what you\'ve achieved.',
      'Premium dinner at the lakeside camp under a brilliant star-filled sky.'
    ]
  },
  {
    day: 7, title: 'Pangong Full Day | Photography & Reflection',
    altitude: '4350m', meals: 'Breakfast + Dinner', accommodation: 'Premium Camp Pangong',
    activities: [
      '5:30 AM sunrise at Pangong Tso. Golden hour light on the lake is among the finest natural photography light in the world.',
      'The lake changes color continuously — deep blue at dawn, turquoise at noon, silver at dusk. Each hour offers a different photograph.',
      'Explore Maan and Merak villages on the lakeshore — ancient fishing communities. Taste traditional Ladakhi butter tea (po cha) with local families.',
      'Lakeside picnic lunch organized by our team.',
      'Optional kayaking on Pangong Tso — the experience of being on this high-altitude lake in a kayak is extraordinary.',
      'Final bonfire dinner at the lakeshore. The last night of this extraordinary expedition.'
    ]
  },
  {
    day: 8, title: 'Pangong to Leh via Chang La | Farewell Dinner',
    altitude: '5360m', distance: '225 km', meals: 'Breakfast + Dinner', accommodation: 'Premium Hotel Leh',
    activities: [
      'Final sunrise at Pangong. After 2 nights, leaving this lake feels bittersweet.',
      'Ascend to Chang La (5,360m / 17,590 ft) — the third highest motorable pass in the world. Your body handles altitude far better now after days at 4,500m+.',
      'Visit Hemis Monastery — the largest monastery in Ladakh, famed for rare thangka paintings and the annual Hemis Festival.',
      'Visit Thiksey Monastery with its magnificent 15-meter Maitreya Buddha.',
      'Return to Leh. Premium hotel check-in. Warm showers. Real beds.',
      'Grand Farewell Dinner — the entire team gathers. Umling La Certificates of Completion distributed with photographs. Speeches, toasts, and the deep camaraderie of a shared extraordinary journey.'
    ]
  },
  {
    day: 9, title: 'Departure from Leh',
    altitude: '3524m', meals: 'Breakfast', accommodation: null,
    activities: [
      'Final breakfast. Exchange contacts — these are friendships forged at 19,024 feet.',
      'Bike handover and final paperwork.',
      'Transfer to Leh Airport for your onward journey.',
      'You have ridden the world\'s highest motorable road. You carry that with you forever.'
    ]
  }
]

async function main() {
  console.log('Enriching itinerary data in database...\n')

  const leh7d = await prisma.package.findFirst({ where: { slug: 'leh-to-leh-bike-trip-7d' } })
  if (leh7d) {
    await prisma.package.update({ where: { id: leh7d.id }, data: { itinerary: LEH_TO_LEH_7D } })
    console.log('✅ 7D Leh to Leh — itinerary enriched (7 days, 5-8 activities each)')
  } else { console.log('⚠️  7D Leh to Leh package not found') }

  const umling = await prisma.package.findFirst({ where: { slug: 'umling-la-premium-expedition' } })
  if (umling) {
    await prisma.package.update({ where: { id: umling.id }, data: { itinerary: UMLING_LA_9D } })
    console.log('✅ Umling La 9D — itinerary enriched (9 days, summit day has 9 activities)')
  } else { console.log('⚠️  Umling La package not found') }

  console.log('\n✅ Done! Reload the package pages to see detailed itineraries.')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
ENDOFFILE

echo "Running enrichment script..."
cd "$BACKEND"
node scripts/enrich-itinerary.js

echo ""
echo "============================================"
echo " ✅ Itinerary data enriched in database!"
echo " Each day: 5-9 detailed activity sentences"
echo " Test: localhost:3000/packages/leh-to-leh-bike-trip-7d"
echo " → Tour Detail → Itinerary → Click any day"
echo "============================================"
