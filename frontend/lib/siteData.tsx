// Single source of truth for site-wide facts: reused by pages, the homepage
// sections, and JSON-LD structured data so nothing drifts out of sync.

export const SITE = {
  name: 'Welcome to Ladakh',
  legalName: 'Welcome to Ladakh',
  parentCompany: 'Ladakh Vacation',
  parentNote: 'A business unit of Ladakh Vacation',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.welcometoladakh.com',
  phoneDisplay: '+91 94199 99876',
  phoneHref: '+919419999876',
  // Deliberately NOT read from env: a stale NEXT_PUBLIC_WHATSAPP in Vercel
  // silently overrode this and kept publishing the old number.
  whatsapp: '919419999876',
  email: 'info@welcometoladakh.com',
  street: '1st Floor, D Manzil, Zangsti',
  landmark: 'Near Main Branch, SBI Bank',
  city: 'Leh',
  region: 'Ladakh',
  postalCode: '194101',
  country: 'IN',
  foundingYear: '2015',
  hours: [
    { days: 'Monday – Saturday', time: '9:00 AM – 8:00 PM' },
    { days: 'Sunday', time: '10:00 AM – 6:00 PM' },
  ],
} as const

export const FAQS: { q: string; a: string }[] = [
  {
    q: 'Do I need prior biking experience for a Ladakh trip?',
    a: 'Basic biking experience (at least 1 year) is recommended. You should be comfortable riding on mountain roads. We provide a briefing session and bike check before departure.',
  },
  {
    q: 'What is the best time to visit Ladakh by bike?',
    a: 'June to September is the main riding season, when the passes are reliably open. July and August are the busiest; late September offers clear skies and thinner crowds but colder nights.',
  },
  {
    q: 'What bikes do you provide?',
    a: 'Royal Enfield Himalayan 450, Classic 350 and KTM 390 Adventure, all serviced before every departure. A mechanic and spares ride along with the group.',
  },
  {
    q: 'How do you handle altitude sickness?',
    a: 'Acclimatisation days are built into every itinerary and never skipped. Each group carries oxygen cylinders and a first-aid kit, and our captains are trained to spot early symptoms and adjust the plan.',
  },
  {
    q: 'Is Ladakh safe for solo travellers on a group trip?',
    a: 'Yes. Most of our riders join solo. Group sizes are capped, a backup vehicle follows every batch, and our captains keep the group together on the road.',
  },
  {
    q: 'What permits are required for Ladakh?',
    a: 'Inner Line Permits are required for Nubra, Pangong, Hanle and Umling La. We arrange all permits for your group as part of the package — you only need a valid government photo ID.',
  },
  {
    q: 'What is included in the trip cost?',
    a: 'Accommodation, meals as listed in the itinerary, the motorcycle and fuel, permits, backup vehicle, mechanic support, oxygen and a trip captain. Flights to and from the start point are not included.',
  },
  {
    q: 'How do I book and what is the deposit?',
    a: 'Pick a departure date and send an enquiry — we confirm your seat with a booking deposit and the balance is due before departure. Our team walks you through the whole process on a call.',
  },
]

// ── JSON-LD builders ────────────────────────────────────────────────────────
export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: SITE.name,
    url: SITE.url,
    telephone: SITE.phoneHref,
    email: SITE.email,
    foundingDate: SITE.foundingYear,
    parentOrganization: { '@type': 'Organization', name: SITE.parentCompany },
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${SITE.street}, ${SITE.landmark}`,
      addressLocality: SITE.city,
      addressRegion: SITE.region,
      postalCode: SITE.postalCode,
      addressCountry: SITE.country,
    },
    areaServed: ['Ladakh', 'Zanskar', 'Nubra Valley', 'Pangong', 'Spiti'],
  }
}

export function faqLd(items = FAQS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: `${SITE.url}${t.path}`,
    })),
  }
}

export function tripLd(pkg: any) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: pkg.title,
    description: pkg.tagline || pkg.description || undefined,
    image: pkg.coverImage || undefined,
    url: `${SITE.url}/packages/${pkg.slug}`,
    provider: { '@type': 'TravelAgency', name: SITE.name, url: SITE.url },
    itinerary: pkg.route ? { '@type': 'ItemList', name: pkg.route } : undefined,
    offers: pkg.discountedPrice
      ? {
          '@type': 'Offer',
          price: String(pkg.discountedPrice),
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
          url: `${SITE.url}/packages/${pkg.slug}`,
        }
      : undefined,
    aggregateRating: pkg.rating
      ? { '@type': 'AggregateRating', ratingValue: String(pkg.rating), reviewCount: String(pkg.reviewCount || 10) }
      : undefined,
  }
}

/** Renders a JSON-LD <script> tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}
