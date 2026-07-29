import Link from 'next/link'
import { Route, CalendarCheck, Users2, Wallet, Briefcase, Heart, ArrowRight, Phone } from 'lucide-react'
import LeadCTA from '@/components/home/LeadCTA'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

export const metadata = {
  title: 'Custom Ladakh Trips — Private, Corporate & Tailor-Made Itineraries',
  description: 'Build a Ladakh motorcycle trip around your own dates, pace and budget. Private groups, couples, solo riders and corporate offsites — planned by our Srinagar team.',
  alternates: { canonical: `${SITE.url}/custom-trip` },
}

const WHO = [
  { Icon: Users2, title: 'Private groups', body: 'Friends, riding clubs or families who want the road to themselves and their own pace.' },
  { Icon: Heart, title: 'Couples & honeymoons', body: 'Slower itineraries, better stays, and the option to swap saddle days for a car where you want to.' },
  { Icon: Briefcase, title: 'Corporate & offsites', body: 'Team rides with invoicing, GST paperwork and a fixed per-head cost agreed up front.' },
  { Icon: Route, title: 'Off-standard routes', body: 'Hanle, Umling La, Zanskar, Turtuk — or a mix nobody sells as a package.' },
]

const STEPS = [
  { n: '01', title: 'Tell us the basics', body: 'Dates (even rough ones), group size, and whether you want to ride or be driven.' },
  { n: '02', title: 'We draft an itinerary', body: 'A day-by-day plan with altitudes, distances and stays — built around acclimatisation, not just mileage.' },
  { n: '03', title: 'You change what you want', body: 'Swap days, upgrade stays, add a rest day. We rework it until it fits.' },
  { n: '04', title: 'Lock it in', body: 'Confirm with a deposit. Permits, bikes, backup vehicle and captain are arranged by us.' },
]

export default function CustomTripPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Custom Trip', path: '/custom-trip' }])} />

      <section className="relative overflow-hidden" style={{ background: '#0A1628' }}>
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: 'url(/images/hero.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(120deg,rgba(10,14,26,.92) 0%,rgba(194,65,12,.62) 100%)' }} />
        <div className="max-w-5xl mx-auto px-4 py-16 lg:py-24 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Custom Trip</span>
          </nav>
          <p className="text-white/60 font-semibold text-sm tracking-widest uppercase mb-3">Customised Tours</p>
          <h1 className="text-3xl lg:text-5xl font-bold text-white leading-tight mb-5 max-w-2xl">
            Can&apos;t find your dates? We&apos;ll build the trip around you.
          </h1>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed mb-7">
            Every itinerary we sell started as a custom request. Tell us how you want to ride Ladakh and
            we&apos;ll plan it — your dates, your pace, your budget.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#enquiry" className="inline-flex items-center gap-2 text-white font-bold text-sm px-6 py-3 rounded-xl" style={{ background: '#1B4FE4' }}>
              Start planning <ArrowRight size={16} />
            </a>
            <a href={`tel:${SITE.phoneHref}`}
              className="inline-flex items-center gap-2 border border-white/35 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
              <Phone size={16} /> {SITE.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">Who It&apos;s For</p>
          <h2 className="section-title">Trips we tailor most often</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {WHO.map((w, i) => (
            <div key={i} className="rounded-2xl p-6 border border-gray-100 bg-white hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(232,163,61,0.12)' }}>
                <w.Icon size={20} color="#E8A33D" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{w.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">How It Works</p>
            <h2 className="section-title">From idea to confirmed trip</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100">
                <div className="text-2xl font-black mb-2" style={{ color: '#E8A33D' }}>{s.n}</div>
                <h3 className="font-bold text-gray-900 text-sm mb-2">{s.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-3 mt-8">
            {[
              { Icon: CalendarCheck, t: 'Your dates', d: 'Including shoulder-season departures we don’t list publicly.' },
              { Icon: Wallet, t: 'Your budget', d: 'We show where the money goes and what can flex.' },
              { Icon: Route, t: 'Your route', d: 'Add Hanle, Umling La, Turtuk or Zanskar to any base itinerary.' },
            ].map((x, i) => (
              <div key={i} className="flex items-start gap-3">
                <x.Icon size={18} className="mt-0.5 flex-shrink-0" color="#1B4FE4" />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{x.t}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{x.d}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/packages" className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: '#1B4FE4' }}>
              Or start from one of our existing itineraries <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <div id="enquiry">
        <LeadCTA />
      </div>
    </div>
  )
}
