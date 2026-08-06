import Link from 'next/link'
import {
  Gauge, Zap, Weight, Ruler, Fuel, Mountain, Star, Check, ArrowRight,
  Wrench, ShieldCheck, LifeBuoy, Phone,
} from 'lucide-react'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export const metadata = {
  title: 'Our Bikes — Himalayan 450, KTM 390 & More for Ladakh | Welcome to Ladakh',
  description: 'The motorcycles we run in Ladakh: Royal Enfield Himalayan 450, KTM 390 Adventure, BMW G 310 GS, Classic 350 and Xpulse 200. Full specs, day rates and which bike suits which rider.',
  alternates: { canonical: `${SITE.url}/bikes` },
}

async function getBikes() {
  try {
    const res = await fetch(`${API}/bikes`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    return await res.json()
  } catch { return [] }
}

const CAT_LABEL: Record<string, string> = {
  adventure: 'Adventure', premium: 'Premium', cruiser: 'Cruiser', lightweight: 'Lightweight',
}
const CAT_COLOR: Record<string, string> = {
  adventure: '#E8A33D', premium: '#a78bfa', cruiser: '#1BA8B5', lightweight: '#22c55e',
}

const PROMISES = [
  { Icon: Wrench, title: 'Serviced before every departure', body: 'Full check on brakes, chain, tyres and fluids before each batch — not once a season.' },
  { Icon: LifeBuoy, title: 'Mechanic rides with the group', body: 'A mechanic and a spares kit travel in the backup vehicle on every trip.' },
  { Icon: ShieldCheck, title: 'Breakdown means a swap, not a lost day', body: 'If a bike cannot be fixed on the road, we put you on another one.' },
  { Icon: Mountain, title: 'Tuned for altitude', body: 'Fuel-injected engines that hold throttle response above 17,000 ft.' },
]

function Spec({ Icon, label, value }: any) {
  if (!value) return null
  return (
    <div className="flex items-center gap-2">
      <Icon size={14} className="flex-shrink-0 text-gray-400" />
      <div className="min-w-0">
        <div className="text-[10px] text-gray-400 leading-none">{label}</div>
        <div className="text-xs font-semibold text-gray-800 truncate">{value}</div>
      </div>
    </div>
  )
}

export default async function BikesPage() {
  const bikes = await getBikes()
  const included = bikes.find((b: any) => b.isIncluded)

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Ladakh motorcycle fleet',
    itemListElement: bikes.map((b: any, i: number) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: `${b.brand} ${b.name}`,
        description: b.bestFor || b.description,
        image: b.image || undefined,
        brand: { '@type': 'Brand', name: b.brand },
        offers: b.pricePerDay ? {
          '@type': 'Offer', price: String(b.pricePerDay), priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        } : undefined,
        aggregateRating: b.rating ? { '@type': 'AggregateRating', ratingValue: String(b.rating), reviewCount: '25' } : undefined,
      },
    })),
  }

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={ld} />
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Our Bikes', path: '/bikes' }])} />

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: '#0A1628' }}>
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: 'url(/images/hero.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(120deg,rgba(10,14,26,.93) 0%,rgba(10,14,26,.72) 55%,rgba(27,79,228,.6) 100%)' }} />
        <div className="max-w-6xl mx-auto px-4 py-16 lg:py-24 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Our Bikes</span>
          </nav>
          <p className="text-white/60 font-semibold text-sm tracking-widest uppercase mb-3">The Fleet</p>
          <h1 className="text-3xl lg:text-5xl font-bold text-white leading-tight mb-5 max-w-3xl">
            The right motorcycle matters more than you think at 18,000 feet.
          </h1>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed mb-8">
            Every bike below is one we own and maintain ourselves — not a last-minute rental sourced
            from the Leh market. Here is exactly what each one is good at, and who should ride it.
          </p>
          <div className="flex flex-wrap gap-6">
            {[[bikes.length, 'models available'], ['100%', 'fuel-injected'], ['Every trip', 'mechanic + spares']].map(([v, l]: any, i) => (
              <div key={i}>
                <div className="text-2xl font-black text-white">{v}</div>
                <div className="text-[11px] text-white/55">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Included banner */}
      {included && (
        <section className="max-w-6xl mx-auto px-4 -mt-7 relative z-10">
          <div className="rounded-2xl px-5 py-4 flex items-center gap-3 flex-wrap shadow-lg"
            style={{ background: 'linear-gradient(135deg,#0d4f3c,#1BA8B5)' }}>
            <Check size={18} className="text-white flex-shrink-0" />
            <p className="text-white text-sm">
              <strong>{included.brand} {included.name}</strong> is included in every package at no extra cost.
              Upgrades are priced per trip below.
            </p>
          </div>
        </section>
      )}

      {/* Fleet */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        {bikes.length === 0 ? (
          <p className="text-center text-gray-500 py-16">Fleet details are being updated — call us for what&apos;s available.</p>
        ) : (
          <div className="space-y-6">
            {bikes.map((b: any, i: number) => (
              <article key={b.id} id={b.slug}
                className="rounded-3xl border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className="grid md:grid-cols-5">
                  {/* Visual */}
                  <div className="md:col-span-2 relative min-h-[220px]"
                    style={{ background: `linear-gradient(140deg, ${CAT_COLOR[b.category]}22, #0A1628)` }}>
                    {b.image ? (
                      <img src={b.image} alt={`${b.brand} ${b.name} for Ladakh bike trips`}
                        className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <svg aria-hidden viewBox="0 0 400 260" preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full" style={{ opacity: 0.2 }} fill="none" stroke="#fff" strokeWidth="1.2">
                        <path d="M-10 210 C 90 170 160 230 240 190 S 360 140 420 175" />
                        <path d="M-10 175 C 90 135 160 195 240 155 S 360 105 420 140" />
                        <path d="M-10 140 C 90 100 160 160 240 120 S 360 70 420 105" />
                      </svg>
                    )}
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full text-white" style={{ background: CAT_COLOR[b.category] }}>
                        {CAT_LABEL[b.category] || b.category}
                      </span>
                      {b.isIncluded && (
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white text-green-700">INCLUDED</span>
                      )}
                    </div>
                    {!b.image && (
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="text-white/40 text-[11px] uppercase tracking-widest">{b.brand}</div>
                        <div className="text-white text-2xl font-black leading-tight">{b.name}</div>
                      </div>
                    )}
                  </div>

                  {/* Detail */}
                  <div className="md:col-span-3 p-6">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-gray-400">{b.brand}</p>
                        <h2 className="text-xl font-bold text-gray-900 leading-tight">{b.name}</h2>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {b.rating && (
                          <div className="flex items-center gap-1 justify-end mb-1">
                            <Star size={13} className="fill-current" color="#E8A33D" />
                            <span className="text-sm font-bold text-gray-800">{b.rating}</span>
                          </div>
                        )}
                        {b.isIncluded ? (
                          <span className="text-sm font-bold text-green-600">Included</span>
                        ) : b.upgradePrice > 0 ? (
                          <>
                            <div className="text-sm font-bold text-gray-900">+₹{b.upgradePrice.toLocaleString('en-IN')}</div>
                            <div className="text-[10px] text-gray-400">upgrade / trip</div>
                          </>
                        ) : b.pricePerDay ? (
                          <>
                            <div className="text-sm font-bold text-gray-900">₹{b.pricePerDay.toLocaleString('en-IN')}</div>
                            <div className="text-[10px] text-gray-400">per day</div>
                          </>
                        ) : null}
                      </div>
                    </div>

                    {b.bestFor && (
                      <p className="text-sm font-medium mb-3 pl-3 border-l-2" style={{ borderColor: CAT_COLOR[b.category], color: '#334155' }}>
                        {b.bestFor}
                      </p>
                    )}
                    {b.description && <p className="text-sm text-gray-600 leading-relaxed mb-4">{b.description}</p>}

                    {/* Specs */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-4 border-y border-gray-100 mb-4">
                      <Spec Icon={Gauge}    label="Engine"      value={b.engineCc ? `${b.engineCc} cc` : null} />
                      <Spec Icon={Zap}      label="Power"       value={b.power} />
                      <Spec Icon={Mountain} label="Clearance"   value={b.groundClearance ? `${b.groundClearance} mm` : null} />
                      <Spec Icon={Weight}   label="Kerb weight" value={b.weightKg ? `${b.weightKg} kg` : null} />
                      <Spec Icon={Ruler}    label="Seat height" value={b.seatHeightMm ? `${b.seatHeightMm} mm` : null} />
                      <Spec Icon={Fuel}     label="Tank"        value={b.fuelTankL ? `${b.fuelTankL} L` : null} />
                    </div>

                    {b.features?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {b.features.map((f: string, j: number) => (
                          <span key={j} className="text-[11px] px-2.5 py-1 rounded-full bg-gray-50 border border-gray-100 text-gray-600">{f}</span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Link href={`/bikes/${b.slug}`}
                        className="inline-flex items-center gap-1.5 text-white text-sm font-bold px-4 py-2.5 rounded-xl"
                        style={{ background: '#1B4FE4' }}>
                        Full specs &amp; details <ArrowRight size={15} />
                      </Link>
                      <a href={`https://wa.me/${SITE.whatsapp}?text=Hi, I want to ride the ${b.brand} ${b.name} in Ladakh`}
                        target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:border-blue-400 transition-colors">
                        Ask about availability
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Comparison */}
      {bikes.length > 1 && (
        <section className="bg-gray-50 py-14">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-8">
              <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">Side by Side</p>
              <h2 className="section-title">Compare the fleet</h2>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
              <table className="w-full text-sm min-w-[720px]">
                <thead>
                  <tr className="text-left text-gray-500 text-xs uppercase tracking-wider bg-gray-50">
                    <th className="px-4 py-3 font-semibold">Motorcycle</th>
                    <th className="px-4 py-3 font-semibold">Engine</th>
                    <th className="px-4 py-3 font-semibold">Power</th>
                    <th className="px-4 py-3 font-semibold">Weight</th>
                    <th className="px-4 py-3 font-semibold">Seat</th>
                    <th className="px-4 py-3 font-semibold">Clearance</th>
                    <th className="px-4 py-3 font-semibold text-right">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {bikes.map((b: any) => (
                    <tr key={b.id} className="border-t border-gray-100 hover:bg-gray-50/60">
                      <td className="px-4 py-3">
                        <Link href={`/bikes/${b.slug}`} className="font-semibold text-gray-900 hover:text-blue-700">{b.name}</Link>
                        <div className="text-[11px] text-gray-400">{b.brand}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{b.engineCc} cc</td>
                      <td className="px-4 py-3 text-gray-600">{b.power || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{b.weightKg ? `${b.weightKg} kg` : '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{b.seatHeightMm ? `${b.seatHeightMm} mm` : '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{b.groundClearance ? `${b.groundClearance} mm` : '—'}</td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {b.isIncluded ? <span className="text-green-600">Included</span>
                          : b.upgradePrice > 0 ? <span className="text-gray-900">+₹{b.upgradePrice.toLocaleString('en-IN')}</span>
                          : <span className="text-gray-900">₹{(b.pricePerDay || 0).toLocaleString('en-IN')}/day</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">
              Upgrade prices are per trip, not per day. Availability varies by departure — confirm when you book.
            </p>
          </div>
        </section>
      )}

      {/* Promises */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="text-center mb-9">
          <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">How We Run Them</p>
          <h2 className="section-title">A good bike is a maintained bike</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p, i) => (
            <div key={i} className="rounded-2xl p-5 border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3.5" style={{ background: 'rgba(232,163,61,0.12)' }}>
                <p.Icon size={19} color="#E8A33D" />
              </div>
              <h3 className="font-bold text-gray-900 text-sm mb-1.5">{p.title}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="rounded-3xl p-8 lg:p-10 text-center text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#0A1628,#1B4FE4)' }}>
          <svg aria-hidden viewBox="0 0 800 200" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" style={{ opacity: 0.12 }} fill="none" stroke="#fff" strokeWidth="1.2">
            <path d="M-10 160 C 120 120 220 180 360 140 S 640 90 810 130" />
            <path d="M-10 125 C 120 85 220 145 360 105 S 640 55 810 95" />
          </svg>
          <div className="relative">
            <h2 className="text-2xl font-bold mb-2">Not sure which bike suits you?</h2>
            <p className="text-white/70 text-sm mb-6 max-w-lg mx-auto">
              Tell us your height, riding experience and the route you want — we&apos;ll tell you honestly
              which machine to take, even if it&apos;s the cheaper one.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href={`tel:${SITE.phoneHref}`}
                className="inline-flex items-center gap-2 bg-white font-bold text-sm px-6 py-3 rounded-xl hover:opacity-90 transition-opacity" style={{ color: '#1B4FE4' }}>
                <Phone size={16} /> {SITE.phoneDisplay}
              </a>
              <Link href="/contact"
                className="inline-flex items-center gap-2 border border-white/30 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
                Contact us <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
