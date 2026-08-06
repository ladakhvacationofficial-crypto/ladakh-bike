import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  Gauge, Zap, Weight, Ruler, Fuel, Mountain, Star, Check, ArrowRight, ArrowLeft,
  Wrench, ShieldCheck, LifeBuoy, Phone, MessageCircle, Cog,
} from 'lucide-react'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

async function getBikes() {
  try {
    const res = await fetch(`${API}/bikes`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    return await res.json()
  } catch { return [] }
}
async function getBike(slug: string) {
  const all = await getBikes()
  return all.find((b: any) => b.slug === slug) || null
}

export async function generateStaticParams() {
  const bikes = await getBikes()
  return bikes.map((b: any) => ({ slug: b.slug }))
}

export async function generateMetadata({ params }: any) {
  const { slug } = await params
  const b = await getBike(slug)
  if (!b) return { title: 'Bike not found' }
  const title = `${b.brand} ${b.name} for Ladakh — Specs, Price & Who It Suits`
  const description = b.bestFor || `${b.brand} ${b.name} (${b.engineCc}cc) for Ladakh motorcycle tours. Full specs, rental cost and honest advice on whether it is the right bike for you.`
  return {
    title, description,
    alternates: { canonical: `${SITE.url}/bikes/${b.slug}` },
    openGraph: { title, description, images: b.image ? [b.image] : undefined, type: 'website' },
  }
}

const CAT_COLOR: Record<string, string> = {
  adventure: '#E8A33D', premium: '#a78bfa', cruiser: '#1BA8B5', lightweight: '#22c55e',
}

const CARE = [
  { Icon: Wrench, t: 'Serviced before every departure', d: 'Brakes, chain, tyres and fluids checked before each batch.' },
  { Icon: LifeBuoy, t: 'Mechanic rides with the group', d: 'Spares kit travels in the backup vehicle on every trip.' },
  { Icon: ShieldCheck, t: 'Breakdown means a swap', d: 'If it cannot be fixed roadside, you get another bike.' },
]

function SpecRow({ Icon, label, value }: any) {
  if (!value) return null
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
      <Icon size={16} className="text-gray-400 flex-shrink-0" />
      <span className="text-sm text-gray-500 flex-1">{label}</span>
      <span className="text-sm font-semibold text-gray-900">{value}</span>
    </div>
  )
}

export default async function BikeDetailPage({ params }: any) {
  const { slug } = await params
  const bike = await getBike(slug)
  if (!bike) notFound()
  const others = (await getBikes()).filter((b: any) => b.slug !== slug).slice(0, 3)
  const accent = CAT_COLOR[bike.category] || '#E8A33D'

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${bike.brand} ${bike.name}`,
    description: bike.description || bike.bestFor,
    image: bike.image || undefined,
    brand: { '@type': 'Brand', name: bike.brand },
    category: 'Motorcycle rental',
    offers: {
      '@type': 'Offer',
      price: String(bike.isIncluded ? 0 : bike.upgradePrice || bike.pricePerDay || 0),
      priceCurrency: 'INR',
      availability: bike.isAvailable ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${SITE.url}/bikes/${bike.slug}`,
      seller: { '@type': 'TravelAgency', name: SITE.name },
    },
    aggregateRating: bike.rating
      ? { '@type': 'AggregateRating', ratingValue: String(bike.rating), reviewCount: '25' }
      : undefined,
  }

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd([
        { name: 'Home', path: '/' },
        { name: 'Our Bikes', path: '/bikes' },
        { name: bike.name, path: `/bikes/${bike.slug}` },
      ])} />

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: '#0A1628' }}>
        {bike.image ? (
          <>
            <img src={bike.image} alt={`${bike.brand} ${bike.name}`} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(110deg,rgba(10,14,26,.93) 0%,rgba(10,14,26,.6) 60%,rgba(10,14,26,.35) 100%)' }} />
          </>
        ) : (
          <>
            <div className="absolute inset-0" style={{ background: `linear-gradient(140deg, ${accent}33, #0A1628)` }} />
            <svg aria-hidden viewBox="0 0 900 320" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" style={{ opacity: 0.16 }} fill="none" stroke="#fff" strokeWidth="1.3">
              <path d="M-10 260 C 140 210 260 290 420 240 S 720 170 910 220" />
              <path d="M-10 215 C 140 165 260 245 420 195 S 720 125 910 175" />
              <path d="M-10 170 C 140 120 260 200 420 150 S 720 80 910 130" />
            </svg>
          </>
        )}
        <div className="max-w-5xl mx-auto px-4 py-14 lg:py-20 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-5">
            <Link href="/" className="hover:text-white">Home</Link> <span className="mx-1.5">/</span>
            <Link href="/bikes" className="hover:text-white">Our Bikes</Link> <span className="mx-1.5">/</span>
            <span className="text-white/80">{bike.name}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full text-white capitalize" style={{ background: accent }}>{bike.category}</span>
            {bike.isIncluded && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white text-green-700">INCLUDED IN EVERY PACKAGE</span>}
            {bike.rating && (
              <span className="inline-flex items-center gap-1 text-[11px] text-white/80">
                <Star size={12} className="fill-current" color="#E8A33D" /> {bike.rating}
              </span>
            )}
          </div>

          <p className="text-white/55 text-sm uppercase tracking-widest">{bike.brand}</p>
          <h1 className="text-3xl lg:text-5xl font-bold text-white leading-tight mb-4">{bike.name}</h1>
          {bike.bestFor && <p className="text-white/80 text-lg max-w-2xl leading-relaxed mb-6">{bike.bestFor}</p>}

          <div className="flex flex-wrap items-end gap-6 mb-7">
            {[[bike.engineCc ? `${bike.engineCc}cc` : null, 'Engine'], [bike.power, 'Power'],
              [bike.groundClearance ? `${bike.groundClearance}mm` : null, 'Clearance'],
              [bike.weightKg ? `${bike.weightKg}kg` : null, 'Weight']].map(([v, l]: any, i) =>
              v ? (
                <div key={i}>
                  <div className="text-xl font-black text-white leading-none">{v}</div>
                  <div className="text-[10px] text-white/50 mt-1">{l}</div>
                </div>
              ) : null)}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/packages" className="inline-flex items-center gap-2 text-white font-bold text-sm px-6 py-3 rounded-xl" style={{ background: '#1B4FE4' }}>
              Trips with this bike <ArrowRight size={16} />
            </Link>
            <a href={`https://wa.me/${SITE.whatsapp}?text=Hi, I want to ride the ${bike.brand} ${bike.name} in Ladakh`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white font-bold text-sm px-6 py-3 rounded-xl" style={{ background: '#25D366' }}>
              <MessageCircle size={16} /> Check availability
            </a>
          </div>
        </div>
      </section>

      {/* Pricing strip */}
      <section className="border-b border-gray-100 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Check size={16} color="#22c55e" />
            {bike.isIncluded
              ? 'Included in every package at no extra cost.'
              : bike.upgradePrice > 0
                ? <>Upgrade to this bike for <strong className="text-gray-900">₹{bike.upgradePrice.toLocaleString('en-IN')}</strong> per trip.</>
                : <>Available from <strong className="text-gray-900">₹{(bike.pricePerDay || 0).toLocaleString('en-IN')}</strong> per day.</>}
          </div>
          <Link href="/bikes" className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: '#1B4FE4' }}>
            <ArrowLeft size={14} /> Compare all bikes
          </Link>
        </div>
      </section>

      {/* Body */}
      <section className="max-w-5xl mx-auto px-4 py-14">
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            {bike.description && (
              <div>
                <h2 className="section-title mb-4">Riding it in Ladakh</h2>
                <p className="text-gray-700 leading-[1.85]">{bike.description}</p>
              </div>
            )}

            {bike.features?.length > 0 && (
              <div>
                <h2 className="section-title mb-4">What you get</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {bike.features.map((f: string, i: number) => (
                    <div key={i} className="flex items-start gap-2.5 rounded-xl border border-gray-100 p-3">
                      <Check size={15} className="mt-0.5 flex-shrink-0" color={accent} />
                      <span className="text-sm text-gray-700">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="section-title mb-4">How we look after it</h2>
              <div className="space-y-3">
                {CARE.map((c, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl border border-gray-100 p-4">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(232,163,61,0.12)' }}>
                      <c.Icon size={17} color="#E8A33D" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{c.t}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{c.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Spec sheet */}
          <aside>
            <div className="rounded-2xl border border-gray-200 p-5 lg:sticky lg:top-24">
              <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Cog size={17} color={accent} /> Specifications</h2>
              <SpecRow Icon={Gauge}    label="Engine"       value={bike.engineCc ? `${bike.engineCc} cc` : null} />
              <SpecRow Icon={Zap}      label="Power"        value={bike.power} />
              <SpecRow Icon={Zap}      label="Torque"       value={bike.torque} />
              <SpecRow Icon={Weight}   label="Kerb weight"  value={bike.weightKg ? `${bike.weightKg} kg` : null} />
              <SpecRow Icon={Ruler}    label="Seat height"  value={bike.seatHeightMm ? `${bike.seatHeightMm} mm` : null} />
              <SpecRow Icon={Mountain} label="Clearance"    value={bike.groundClearance ? `${bike.groundClearance} mm` : null} />
              <SpecRow Icon={Fuel}     label="Fuel tank"    value={bike.fuelTankL ? `${bike.fuelTankL} L` : null} />
              <SpecRow Icon={Fuel}     label="Mileage"      value={bike.mileage} />

              <a href={`tel:${SITE.phoneHref}`}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 text-white font-bold text-sm py-3 rounded-xl" style={{ background: '#1B4FE4' }}>
                <Phone size={15} /> Talk to a captain
              </a>
              <p className="text-[11px] text-gray-400 text-center mt-2">
                Not sure this is your bike? We&apos;ll tell you honestly.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Other bikes */}
      {others.length > 0 && (
        <section className="bg-gray-50 py-14">
          <div className="max-w-5xl mx-auto px-4">
            <h2 className="section-title mb-6">Other bikes in the fleet</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {others.map((b: any) => (
                <Link key={b.id} href={`/bikes/${b.slug}`}
                  className="group rounded-2xl overflow-hidden bg-white border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="h-32 relative" style={{ background: `linear-gradient(140deg, ${CAT_COLOR[b.category]}22, #0A1628)` }}>
                    {b.image && <img src={b.image} alt={b.name} className="absolute inset-0 w-full h-full object-cover" />}
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400">{b.brand}</p>
                    <p className="font-bold text-gray-900 text-sm group-hover:text-blue-700 transition-colors">{b.name}</p>
                    <p className="text-[11px] text-gray-500 mt-1">
                      {b.engineCc}cc · {b.isIncluded ? 'Included' : b.upgradePrice > 0 ? `+₹${b.upgradePrice.toLocaleString('en-IN')}` : `₹${(b.pricePerDay || 0).toLocaleString('en-IN')}/day`}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
