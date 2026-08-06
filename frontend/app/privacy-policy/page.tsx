import Link from 'next/link'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

export const metadata = {
  title: 'Privacy Policy | Welcome to Ladakh',
  description: 'How Welcome to Ladakh collects, uses and protects the personal information you share when enquiring about or booking a trip.',
  alternates: { canonical: `${SITE.url}/privacy-policy` },
}

const UPDATED = 'July 2026'

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy-policy' }])} />

      <section style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 py-14 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Privacy Policy</span>
          </nav>
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">Privacy Policy</h1>
          <p className="text-white/60 text-sm">Last updated: {UPDATED}</p>
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-4 py-12 space-y-8 text-gray-700 leading-relaxed">
        <p>
          This policy explains what personal information {SITE.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects when you use
          {' '}<Link href="/" className="font-semibold" style={{ color: '#1B4FE4' }}>{SITE.url.replace('https://', '')}</Link>,
          why we collect it, and what we do with it.
        </p>

        <section>
          <h2 className="section-title mb-3">Information we collect</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Enquiry details</strong> — your name, phone number, email address, preferred destination, travel dates and any message you send us through our forms or WhatsApp.</li>
            <li><strong>Booking details</strong> — information needed to run your trip, including government photo ID details required for Inner Line Permits, emergency contact and any medical information you choose to disclose for your safety.</li>
            <li><strong>Technical data</strong> — standard server and analytics data such as IP address, browser type, pages visited and referring site.</li>
          </ul>
        </section>

        <section>
          <h2 className="section-title mb-3">How we use it</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>To respond to your enquiry and prepare an itinerary or quote.</li>
            <li>To arrange your trip — bookings, permits, accommodation and transport.</li>
            <li>To contact you about your booking before, during and after the trip.</li>
            <li>To improve our website and understand which trips people are looking for.</li>
          </ul>
          <p className="mt-3">
            We do not sell your personal information. We share it only with the service providers required to
            deliver your trip (such as hotels, transport operators and permit authorities) and with the technology
            providers that host this website and our data.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Permits &amp; identity documents</h2>
          <p>
            Inner Line Permits for Nubra, Pangong, Hanle and Umling La legally require us to submit rider identity
            details to the relevant authorities. We collect these documents only for that purpose and retain them
            only as long as required for the permit and our records.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Cookies &amp; analytics</h2>
          <p>
            We use cookies and similar technologies to keep the site working and to measure traffic. If analytics or
            advertising tools are enabled on this site, they may set their own cookies. You can block or delete
            cookies in your browser settings; core parts of the site will still function.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Data retention &amp; security</h2>
          <p>
            We keep enquiry and booking records for as long as needed to run your trip and to meet our accounting
            and legal obligations. Data is stored with reputable hosting providers using access controls and
            encryption in transit. No online service can guarantee absolute security, but we take reasonable
            measures to protect your information.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Your rights</h2>
          <p>
            You can ask us to show you the personal information we hold about you, correct it, or delete it where we
            are not required to keep it. You can also ask us to stop sending marketing messages at any time. To make
            any of these requests, email <a href={`mailto:${SITE.email}`} className="font-semibold" style={{ color: '#1B4FE4' }}>{SITE.email}</a>.
          </p>
        </section>

        <section>
          <h2 className="section-title mb-3">Contact</h2>
          <address className="not-italic">
            {SITE.name}<br />
            {SITE.street}, {SITE.landmark}<br />{SITE.city}, {SITE.region} — {SITE.postalCode}, India<br />
            <a href={`mailto:${SITE.email}`} className="font-semibold" style={{ color: '#1B4FE4' }}>{SITE.email}</a> · {SITE.phoneDisplay}
          </address>
        </section>
      </article>
    </div>
  )
}
