import Link from 'next/link'
import { Mountain, ShieldCheck, Users, Wrench, MapPin, Phone, Mail, ArrowRight } from 'lucide-react'
import LeadCTA from '@/components/home/LeadCTA'

export const metadata = {
  title: 'About Us | Welcome to Ladakh',
  description: 'Leh-based motorcycle tour operators running guided Ladakh expeditions since 2015. A business unit of Ladakh Vacation. Local crew, backup vehicle, oxygen on board.',
}

const STATS = [
  { value: '2015', label: 'Riding since' },
  { value: '5000+', label: 'Trips completed' },
  { value: '15+', label: 'Destinations' },
  { value: '3300+', label: 'Google reviews' },
]

const VALUES = [
  { Icon: MapPin, title: 'We actually live here', body: 'We are based in Leh, not booking desks in another city. Our captains have ridden these passes since before they were on anyone’s bucket list.' },
  { Icon: ShieldCheck, title: 'Safety is not an upsell', body: 'Every group rides with a backup vehicle, a mechanic, oxygen cylinders and a first-aid kit. Acclimatisation days are built into the itinerary, never skipped to save a night.' },
  { Icon: Wrench, title: 'Bikes that are ready', body: 'Serviced Royal Enfields and KTMs checked before every departure, with spares and a mechanic riding along the route.' },
  { Icon: Users, title: 'Small groups', body: 'Capped batches so nobody is riding alone at the back. You get a captain who knows your name and your pace.' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: '#0A1628' }}>
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: 'url(/images/hero.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(120deg,rgba(10,14,26,.92) 0%,rgba(15,61,222,.7) 100%)' }} />
        <div className="max-w-5xl mx-auto px-4 py-20 lg:py-24 relative">
          <p className="text-white/60 font-semibold text-sm tracking-widest uppercase mb-2">About Us</p>
          <p className="text-white/45 text-sm mb-3">A business unit of Ladakh Vacation</p>
          <h1 className="text-3xl lg:text-5xl font-bold text-white leading-tight mb-5 max-w-2xl">
            A Ladakhi crew that rides the Himalayas for a living.
          </h1>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed">
            Welcome to Ladakh has been putting riders on the world&apos;s highest motorable roads since 2015 —
            from Zoji La and Khardung La to Pangong, Nubra and Umling La.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={i} className="py-8 px-4 text-center" style={{ borderRight: i < 3 ? '1px solid #f1f5f9' : 'none' }}>
              <div className="text-2xl lg:text-3xl font-black text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">Our Story</p>
        <h2 className="section-title mb-6">Built by riders, for riders</h2>
        <div className="space-y-5 text-gray-700 leading-[1.85]">
          <p>
            We started with a handful of motorcycles and a simple conviction: the Himalayas are best seen from a
            saddle, and best ridden with people who know the road. What began as small groups of friends heading
            over Zoji La has grown into weekly guided departures across Ladakh, Zanskar, Nubra and Spiti.
          </p>
          <p>
            Ladakh is not a forgiving place to learn logistics. Passes close without notice, weather turns in an
            hour, and altitude does not care how fit you are. Riding here for a decade has taught us where to
            break the journey, when to hold a group back a day, and which mechanic to call at 11pm in Karu.
            That hard-won local knowledge is the actual product — the itinerary is just how we write it down.
          </p>
          <p>
            Today we run trips for riders from all over India and abroad, and we still do it the same way: local
            captains, small batches, a backup vehicle behind every group, and no corner cut on acclimatisation.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">Why Ride With Us</p>
            <h2 className="section-title">What we do differently</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {VALUES.map((v, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(232,163,61,0.12)' }}>
                  <v.Icon size={20} color="#E8A33D" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{v.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Accreditation + contact */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-2 items-center">
          <div>
            <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">Recognised &amp; Registered</p>
            <h2 className="section-title mb-4">A registered Ladakh tour operator</h2>
            <p className="text-gray-600 leading-relaxed mb-5">
              We operate as a registered travel business in Ladakh, with the permits and paperwork
              handled for every inner-line area on our routes — so you can focus on the ride.
            </p>
            <div className="flex flex-wrap gap-2">
              {['J&K Tourism', 'ATOI', 'IATO'].map((b) => (
                <span key={b} className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-600">{b}</span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl p-6 text-white" style={{ background: 'linear-gradient(135deg,#0A1628,#1B4FE4)' }}>
            <div className="flex items-center gap-2 mb-4">
              <Mountain size={20} color="#E8A33D" />
              <span className="font-bold">Talk to a real person</span>
            </div>
            <div className="space-y-3 text-sm">
              <a href="tel:+919419999876" className="flex items-center gap-3 text-white/85 hover:text-white transition-colors">
                <Phone size={16} /> +91 94199 99876
              </a>
              <a href="mailto:info@welcometoladakh.com" className="flex items-center gap-3 text-white/85 hover:text-white transition-colors">
                <Mail size={16} /> info@welcometoladakh.com
              </a>
              <p className="flex items-center gap-3 text-white/70">
                <MapPin size={16} /> 1st Floor, D Manzil, Zangsti, Leh, Ladakh — 194101
              </p>
            </div>
            <Link href="/packages"
              className="inline-flex items-center gap-2 mt-6 bg-white font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
              style={{ color: '#1B4FE4' }}>
              See our trips <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Reuses the homepage lead form — also provides the #contact anchor */}
      <LeadCTA />
    </div>
  )
}
