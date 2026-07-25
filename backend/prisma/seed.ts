import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear old departures first
  await prisma.departure.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.testimonial.deleteMany({});
  await prisma.package.deleteMany({});
  await prisma.category.deleteMany({});

  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Leh Ladakh', slug: 'leh-ladakh', sortOrder: 1 } }),
    prisma.category.create({ data: { name: 'Nubra Valley', slug: 'nubra-valley', sortOrder: 2 } }),
    prisma.category.create({ data: { name: 'Pangong Lake', slug: 'pangong-lake', sortOrder: 3 } }),
    prisma.category.create({ data: { name: 'Zanskar Valley', slug: 'zanskar-valley', sortOrder: 4 } }),
    prisma.category.create({ data: { name: 'Hanle & Umling-La', slug: 'hanle-umling-la', sortOrder: 5 } }),
    prisma.category.create({ data: { name: 'Manali–Leh Highway', slug: 'manali-leh-highway', sortOrder: 6 } }),
  ]);

  const pkg1 = await prisma.package.create({
    data: {
      title: 'Leh Ladakh Bike Trip from Srinagar',
      slug: 'leh-ladakh-bike-trip-srinagar',
      categoryId: categories[0].id,
      route: 'Srinagar to Leh',
      duration: '8N/9D',
      originalPrice: 45000,
      discountedPrice: 42000,
      isBestSeller: true,
      isGroupTour: true,
      difficulty: 'Moderate-Difficult',
      maxGroupSize: 15,
      highlights: [
        'Ride through famous Zoji La Pass (11,575 ft)',
        'Cross Khardung La – one of the world\'s highest passes',
        'Nubra Valley & Bactrian Camel safari',
        'Pangong Tso Lake at sunrise',
        'Night halt at 14,000 ft in Leh',
      ],
      inclusions: [
        'Royal Enfield Himalayan / Bullet 350',
        'Accommodation (twin sharing)',
        'Breakfast & Dinner daily',
        'Experienced Ride Leader',
        'Backup vehicle with mechanic',
        'All Inner Line Permits',
        'Oxygen cylinder & first aid kit',
      ],
      exclusions: [
        'Airfare to/from Srinagar or Leh',
        'Personal expenses & shopping',
        'Lunch',
        'Travel & medical insurance',
      ],
      itinerary: {
        days: [
          { day: 1, title: 'Arrive Srinagar', description: 'Arrival, team meet, bike inspection & briefing. Overnight in Srinagar houseboat.' },
          { day: 2, title: 'Srinagar → Kargil', description: 'Ride via Zoji La Pass (11,575 ft), Drass – coldest inhabited place in India. 220 km.' },
          { day: 3, title: 'Kargil → Leh', description: 'Via Lamayuru Monastery, Magnetic Hill, Gurudwara Pathar Sahib, Sangam point. 220 km.' },
          { day: 4, title: 'Leh Acclimatization', description: 'Rest day at 11,500 ft. Visit Leh Palace, Shanti Stupa, local market. No riding.' },
          { day: 5, title: 'Leh → Nubra Valley', description: 'Cross Khardung La (17,982 ft), descend to Nubra. Camel safari at Hunder sand dunes. 125 km.' },
          { day: 6, title: 'Nubra → Pangong Lake', description: 'Ride to Pangong via Shyok river valley. Arrive for sunset at the lake. 160 km.' },
          { day: 7, title: 'Pangong → Leh', description: 'Sunrise at the blue lake, return via Chang La (17,688 ft). 140 km.' },
          { day: 8, title: 'Leh Free Day', description: 'Optional monastery visits, shopping for local handicrafts, group dinner.' },
          { day: 9, title: 'Departure', description: 'Drop to Kushok Bakula Rinpochee Airport for your flight home.' },
        ],
      },
    },
  });

  const pkg2 = await prisma.package.create({
    data: {
      title: 'Nubra–Turtuk–Hanle Circuit',
      slug: 'nubra-turtuk-hanle-circuit',
      categoryId: categories[1].id,
      route: 'Leh to Leh',
      duration: '9N/10D',
      originalPrice: 36000,
      discountedPrice: 31500,
      isBestSeller: true,
      isGroupTour: true,
      difficulty: 'Difficult',
      maxGroupSize: 12,
      highlights: [
        'Turtuk – Last Indian village on Pakistan border',
        'Hanle Dark Sky Reserve & Observatory',
        'Umling La – World\'s highest motorable road (19,024 ft)',
        'Nubra Valley sand dunes & camels',
        'Pangong Lake at sunrise',
      ],
      inclusions: ['Royal Enfield on rent', 'Accommodation', 'Breakfast & Dinner', 'All permits', 'Ride leader'],
      exclusions: ['Flights', 'Lunch', 'Personal expenses'],
      itinerary: {
        days: [
          { day: 1, title: 'Arrive Leh', description: 'Arrival and acclimatization. Bike check and briefing.' },
          { day: 2, title: 'Leh Acclimatization', description: 'Local sightseeing – Leh Palace, Shanti Stupa, Leh market.' },
          { day: 3, title: 'Leh → Nubra Valley', description: 'Cross Khardung La (17,982 ft). Arrive Hunder. Camel ride.' },
          { day: 4, title: 'Nubra → Turtuk', description: 'Ride to Turtuk, last Indian village before Pakistan. 80 km.' },
          { day: 5, title: 'Turtuk → Pangong', description: 'Via Shyok valley to Pangong Tso. Sunset at the lake.' },
          { day: 6, title: 'Pangong → Hanle', description: 'Morning at lake, ride to Hanle via Chushul. 160 km.' },
          { day: 7, title: 'Hanle → Umling La', description: 'Attempt Umling La (19,024 ft) – world\'s highest motorable road.' },
          { day: 8, title: 'Hanle → Leh', description: 'Return to Leh via Chumathang hot springs. 280 km.' },
          { day: 9, title: 'Leh Free Day', description: 'Rest, shopping, group dinner celebration.' },
          { day: 10, title: 'Departure', description: 'Airport drop.' },
        ],
      },
    },
  });

  const pkg3 = await prisma.package.create({
    data: {
      title: 'Manali to Leh Bike Trip',
      slug: 'manali-leh-bike-trip',
      categoryId: categories[5].id,
      route: 'Manali to Leh',
      duration: '7N/8D',
      originalPrice: 32000,
      discountedPrice: 28500,
      isBestSeller: false,
      isGroupTour: true,
      difficulty: 'Moderate',
      maxGroupSize: 15,
      highlights: [
        'Rohtang Pass (13,051 ft)',
        'Baralacha La (16,040 ft)',
        'Morey Plains – The plateau of dreams',
        'Tanglang La (17,480 ft)',
        '480 km of pure Himalayan riding',
      ],
      inclusions: ['Bike on rent', 'Accommodation', 'Meals (B+D)', 'Permits', 'Ride leader'],
      exclusions: ['Flights', 'Personal expenses', 'Lunch'],
      itinerary: {
        days: [
          { day: 1, title: 'Arrive Manali', description: 'Arrival, bike check, briefing. Explore Manali market.' },
          { day: 2, title: 'Manali → Jispa', description: 'Via Rohtang Pass (13,051 ft), Gramphu, Khoksar. 145 km.' },
          { day: 3, title: 'Jispa → Sarchu', description: 'Via Baralacha La (16,040 ft). Camp at 14,000 ft. 85 km.' },
          { day: 4, title: 'Sarchu → Pang', description: 'Via Lachulung La and Nakee La. Morey Plains. 110 km.' },
          { day: 5, title: 'Pang → Leh', description: 'Via Tanglang La (17,480 ft), More Plains, Upshi. 135 km.' },
          { day: 6, title: 'Leh Acclimatization', description: 'Rest day. Local sightseeing.' },
          { day: 7, title: 'Leh Free Day', description: 'Optional excursions to Khardung La or monasteries.' },
          { day: 8, title: 'Departure', description: 'Airport drop from Leh.' },
        ],
      },
    },
  });

  const pkg4 = await prisma.package.create({
    data: {
      title: 'Zanskar Valley Bike Expedition',
      slug: 'zanskar-valley-bike-expedition',
      categoryId: categories[3].id,
      route: 'Kargil to Padum',
      duration: '6N/7D',
      originalPrice: 38000,
      discountedPrice: 34000,
      isBestSeller: true,
      isGroupTour: true,
      difficulty: 'Very Difficult',
      maxGroupSize: 10,
      highlights: [
        'Zoji La and Pensi La high passes',
        'Ancient Zanskar Kingdom monasteries',
        'Drang Drung Glacier viewpoint',
        'Wild Zanskar River gorges',
        'Most remote motorcycle route in India',
      ],
      inclusions: ['Bike on rent', 'Accommodation (camping + guesthouse)', 'All meals', 'Expert guide'],
      exclusions: ['Flights', 'Personal expenses'],
      itinerary: {
        days: [
          { day: 1, title: 'Arrive Kargil', description: 'Arrival, briefing, bike check. Explore Kargil market.' },
          { day: 2, title: 'Kargil → Rangdum', description: 'Via Suru Valley and Nun-Kun massif views. 130 km.' },
          { day: 3, title: 'Rangdum → Padum', description: 'Cross Pensi La (14,436 ft), Drang Drung Glacier. 110 km.' },
          { day: 4, title: 'Padum Exploration', description: 'Visit Karsha, Sani and Phugtal monasteries. 60 km.' },
          { day: 5, title: 'Padum → Kargil', description: 'Return journey via Pensi La. 240 km.' },
          { day: 6, title: 'Kargil → Leh', description: 'Via Lamayuru and Magnetic Hill. 220 km.' },
          { day: 7, title: 'Departure from Leh', description: 'Airport drop.' },
        ],
      },
    },
  });

  // ── Departures (2026 dates) ──
  const departureDates = [
    ['2026-06-01', '2026-06-09'],
    ['2026-06-15', '2026-06-23'],
    ['2026-07-01', '2026-07-09'],
    ['2026-07-15', '2026-07-23'],
    ['2026-08-01', '2026-08-09'],
    ['2026-08-15', '2026-08-23'],
    ['2026-09-01', '2026-09-09'],
    ['2026-09-15', '2026-09-23'],
  ];

  for (const [start, end] of departureDates) {
    await prisma.departure.create({
      data: {
        packageId: pkg1.id,
        startDate: new Date(start),
        endDate: new Date(end),
        seats: 15,
        bookedSeats: Math.floor(Math.random() * 10),
      },
    });
  }

  const departureDates2 = [
    ['2026-06-05', '2026-06-14'],
    ['2026-07-05', '2026-07-14'],
    ['2026-08-05', '2026-08-14'],
    ['2026-09-05', '2026-09-14'],
  ];
  for (const [start, end] of departureDates2) {
    await prisma.departure.create({
      data: {
        packageId: pkg2.id,
        startDate: new Date(start),
        endDate: new Date(end),
        seats: 12,
        bookedSeats: Math.floor(Math.random() * 8),
      },
    });
  }

  const departureDates3 = [
    ['2026-06-10', '2026-06-17'],
    ['2026-07-10', '2026-07-17'],
    ['2026-08-10', '2026-08-17'],
  ];
  for (const [start, end] of departureDates3) {
    await prisma.departure.create({
      data: {
        packageId: pkg3.id,
        startDate: new Date(start),
        endDate: new Date(end),
        seats: 15,
        bookedSeats: Math.floor(Math.random() * 6),
      },
    });
  }

  const departureDates4 = [
    ['2026-07-01', '2026-07-07'],
    ['2026-08-01', '2026-08-07'],
    ['2026-09-01', '2026-09-07'],
  ];
  for (const [start, end] of departureDates4) {
    await prisma.departure.create({
      data: {
        packageId: pkg4.id,
        startDate: new Date(start),
        endDate: new Date(end),
        seats: 10,
        bookedSeats: Math.floor(Math.random() * 5),
      },
    });
  }

  // ── Testimonials ──
  await prisma.testimonial.createMany({
    data: [
      { name: 'Rahul Sharma', location: 'New Delhi', rating: 5, comment: 'Absolutely life-changing! The Srinagar-Leh route was breathtaking. Bikes were well-maintained, team was extremely professional. Pangong at sunrise had me in tears. 100% recommend!', tripName: 'Leh Ladakh Bike Trip from Srinagar' },
      { name: 'Priya Kapoor', location: 'Mumbai', rating: 5, comment: 'I was nervous as a first-time high-altitude biker. The team was incredibly supportive. Crossing Khardung La was the proudest moment of my life. Already planning the Zanskar trip!', tripName: 'Nubra–Turtuk–Hanle Circuit' },
      { name: 'Aamir Khan', location: 'Hyderabad', rating: 5, comment: 'Umling La at 19,024 ft – we actually did it! The guides know every inch of these roads. Best organised Himalayan bike trip I have done in my life.', tripName: 'Nubra–Turtuk–Hanle Circuit' },
      { name: 'Sneha Reddy', location: 'Bangalore', rating: 5, comment: 'The Manali-Leh highway exceeded every expectation. 5 high altitude passes in one trip! Great food, wonderful team, and memories I will carry forever.', tripName: 'Manali to Leh Bike Trip' },
      { name: 'Vikram Singh', location: 'Chandigarh', rating: 5, comment: 'Zanskar is something else entirely. Most remote ride I have ever done. No phone network, just you, the machine, and the mountains. Perfect escape from city life.', tripName: 'Zanskar Valley Bike Expedition' },
    ],
  });

  // ── Blogs ──
  await prisma.blog.createMany({
    data: [
      { title: 'Complete Guide to Leh Ladakh Bike Trip 2026', slug: 'leh-ladakh-bike-trip-guide-2026', excerpt: 'Everything you need to know before your first Ladakh bike trip — permits, gear, fitness, altitude sickness and the best routes.', author: 'Team Welcome to Ladakh', isPublished: true },
      { title: 'Khardung La vs Umling La — Which Pass is Harder?', slug: 'khardung-la-vs-umling-la', excerpt: 'A detailed comparison of the two most iconic high-altitude passes in Ladakh. Which one should you target first?', author: 'Shahid Parvez', isPublished: true },
      { title: 'Best Time to Visit Ladakh by Bike', slug: 'best-time-visit-ladakh-bike', excerpt: 'June to September is the season — but which month is best for you? We break it down week by week based on weather, crowd and road conditions.', author: 'Team Welcome to Ladakh', isPublished: true },
    ],
  });

  console.log('✅ Seed complete with 2026 departure dates!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
