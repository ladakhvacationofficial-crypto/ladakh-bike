import Link from 'next/link'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

export const metadata = {
  title: 'Terms of Service | Welcome to Ladakh',
  description: 'Booking terms, rider responsibilities, payments, permits and liability for Ladakh motorcycle trips with Welcome to Ladakh.',
  alternates: { canonical: `${SITE.url}/terms` },
}

const UPDATED = 'July 2026'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Terms of Service', path: '/terms' }])} />

      <section style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 py-14 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Terms of Service</span>
          </nav>
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">Terms of Service</h1>
          <p className="text-white/60 text-sm">Last updated: {UPDATED}</p>
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-4 py-12 space-y-8 text-gray-700 leading-relaxed">
        <p>
          These terms apply when you book a trip with {SITE.name}. By confirming a booking you accept them on
          behalf of everyone in your party.
        </p>

        <section>
          <h2 className="section-title mb-3">Booking &amp; payment</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>A booking is confirmed only once we have received your deposit and issued a written confirmation.</li>
            <li>The balance is due before departure, on the date stated in your confirmation. We may treat an unpaid balance as a cancellation.</li>
            <li>Prices are per person unless stated otherwise, and taxes apply as shown at the time of booking.</li>
            <li>Prices may change before confirmation due to fuel, permit or accommodation cost changes; your confirmed price does not change afterwards.</li>
          </ul>
        </section>

        <section>
          <h2 className="section-title mb-3">What is and isn&apos;t included</h2>
          <p>
            Inclusions and exclusions are listed on each trip page and repeated in your confirmation. Anything not
            listed as included — flights to the start point, personal expenses, riding gear, insurance, and costs
            arising from leaving the trip early — is your responsibility.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Rider requirements &amp; conduct</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>You must hold a valid motorcycle licence to ride, and carry it along with a government photo ID for permits.</li>
            <li>You are responsible for riding within your ability and for following your captain&apos;s route and safety instructions.</li>
            <li>Riding under the influence of alcohol or drugs is not permitted. We may remove a rider from a trip, without refund, for behaviour that endangers themselves or the group.</li>
            <li>You must disclose any medical condition that may affect your safety at high altitude before departure.</li>
          </ul>
        </section>

        <section>
          <h2 className="section-title mb-3">Motorcycle damage &amp; security deposit</h2>
          <p>
            Motorcycles are provided in serviced, roadworthy condition. You are responsible for damage caused by
            an accident, misuse or negligence, up to the amounts stated in your confirmation. A refundable security
            deposit may be collected before the ride and returned after the bike is checked in.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Permits &amp; documents</h2>
          <p>
            We arrange Inner Line Permits where they are required. You must provide accurate identity details in
            time; we are not liable if a permit is refused or delayed because of incorrect or late documents.
            Foreign nationals may face different permit rules and should tell us at the time of enquiry.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Itinerary changes &amp; safety</h2>
          <p>
            Ladakh&apos;s roads and weather are unpredictable. We may change routes, stays or the order of days where
            needed for safety or where circumstances outside our control require it. We will always aim to provide
            an equivalent experience. See our{' '}
            <Link href="/cancellation-policy" className="font-semibold" style={{ color: '#1B4FE4' }}>cancellation &amp; refund policy</Link>{' '}
            for how refunds work in these situations.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Insurance</h2>
          <p>
            Travel and medical insurance is strongly recommended, and you are responsible for arranging cover
            appropriate to motorcycling at high altitude. We are not an insurer and do not provide medical cover.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Liability</h2>
          <p>
            Adventure motorcycling at high altitude carries inherent risk. We take reasonable care in planning and
            running our trips, but we are not liable for loss, injury or delay arising from events outside our
            reasonable control, or from your own failure to follow safety instructions. Nothing in these terms
            limits liability that cannot be limited under applicable law.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Governing law</h2>
          <p>
            These terms are governed by the laws of India, and the courts at Leh, Ladakh have
            jurisdiction over any dispute.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Contact</h2>
          <address className="not-italic">
            {SITE.name} ({SITE.parentNote}) · {SITE.street}, {SITE.landmark}, {SITE.city}, {SITE.region} — {SITE.postalCode}, India<br />
            <a href={`mailto:${SITE.email}`} className="font-semibold" style={{ color: '#1B4FE4' }}>{SITE.email}</a> · {SITE.phoneDisplay}
          </address>
        </section>
      </article>
    </div>
  )
}
