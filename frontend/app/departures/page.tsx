import Link from 'next/link'
import { CalendarDays, ShieldCheck, Timer, Users } from 'lucide-react'
import SeatReservation from '@/components/booking/SeatReservation'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

export const metadata = {
  title: 'Upcoming Ladakh Bike Trip Departures — Live Joined & Seat Meter',
  description:
    'Every scheduled Ladakh motorcycle fixed departure with live joined rider count, minimum group confirmation meter, shown interest tracker and instant 45-minute seat hold.',
  alternates: { canonical: `${SITE.url}/departures` },
}

const HOW = [
  { Icon: CalendarDays, t: 'Pick a fixed departure', d: 'Check live riders joined vs the 15-rider minimum confirmation threshold and current interest.' },
  { Icon: Timer, t: 'Hold your slot (45 min)', d: 'Lock dual, solo, BYOB or backup SUV spots instantly online. Zero card charge up front.' },
  { Icon: ShieldCheck, t: 'Reserve at ₹2,500', d: 'Confirm your fixed group seat with the booking deposit; balance is due 15 days prior.' },
]

export default function DeparturesPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Departures', path: '/departures' }])} />

      <section className="relative overflow-hidden" style={{ background: 'var(--grad-dusk, #0A1628)' }}>
        <div className="max-w-5xl mx-auto px-4 py-14 lg:py-20 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span className="mx-1.5">/</span><span className="text-white/80">Departures</span>
          </nav>
          <p className="text-white/60 font-semibold text-sm tracking-widest uppercase mb-3">Fixed Departures</p>
          <h1 className="text-3xl lg:text-5xl font-bold text-white leading-tight mb-4 max-w-3xl">
            Every batch, every seat, live.
          </h1>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed">
            No guessing whether a trip is full. Each departure below shows the real number of seats
            left and what the ride costs — reserve one online and we&apos;ll call you to confirm.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          {HOW.map((h, i) => (
            <div key={i} className="rounded-2xl border border-gray-100 p-5 lift-sm">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: 'rgba(232,163,61,0.12)' }}>
                <h.Icon size={18} color="#E8A33D" />
              </div>
              <h2 className="font-bold text-gray-900 text-sm mb-1">{h.t}</h2>
              <p className="text-xs text-gray-600 leading-relaxed">{h.d}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-5">
          <Users size={18} color="#1B4FE4" />
          <h2 className="section-title" style={{ fontSize: '1.5rem' }}>Choose your departure</h2>
        </div>

        <SeatReservation />

        <p className="text-xs text-gray-400 mt-8 text-center">
          Seat counts update live. A held seat is released automatically if we can&apos;t reach you.
        </p>
      </section>
    </div>
  )
}
