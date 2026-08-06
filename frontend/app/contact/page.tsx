import Link from 'next/link'
import { Phone, Mail, MapPin, Clock, MessageCircle, ArrowRight } from 'lucide-react'
import LeadCTA from '@/components/home/LeadCTA'
import { SITE, organizationLd, breadcrumbLd, JsonLd } from '@/lib/siteData'

export const metadata = {
  title: 'Contact Us | Welcome to Ladakh — Srinagar Bike Tour Operator',
  description: 'Call, WhatsApp or email our Leh office to plan your Ladakh motorcycle trip. Office hours, address and a direct enquiry form.',
  alternates: { canonical: `${SITE.url}/contact` },
}

const CHANNELS = [
  {
    Icon: Phone, label: 'Call us', value: SITE.phoneDisplay,
    href: `tel:${SITE.phoneHref}`, note: 'Fastest way to reach a trip captain',
  },
  {
    Icon: MessageCircle, label: 'WhatsApp', value: SITE.phoneDisplay,
    href: `https://wa.me/${SITE.whatsapp}?text=Hi, I want to plan a Ladakh bike trip`,
    note: 'Share dates and we will send itineraries', accent: '#25D366',
  },
  {
    Icon: Mail, label: 'Email', value: SITE.email,
    href: `mailto:${SITE.email}`, note: 'Detailed quotes and custom itineraries',
  },
]

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={organizationLd()} />
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />

      {/* Header */}
      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <svg aria-hidden viewBox="0 0 1440 180" preserveAspectRatio="none"
          style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '150px', opacity: 0.12 }} fill="none" stroke="#fff" strokeWidth="1.2">
          <path d="M-20 150 C 200 110 380 170 620 128 S 1100 70 1460 120" />
          <path d="M-20 115 C 200 75 380 135 620 93 S 1100 35 1460 85" />
        </svg>
        <div className="max-w-5xl mx-auto px-4 py-16 lg:py-20 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Contact</span>
          </nav>
          <h1 className="text-3xl lg:text-5xl font-bold text-white mb-3">Contact Us</h1>
          <p className="text-white/50 text-sm mb-4">{SITE.parentNote}</p>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed">
            We&apos;re a Leh-based team, not a call centre. Ring us, message us on WhatsApp, or drop by the office —
            you&apos;ll speak to someone who has actually ridden the route you&apos;re asking about.
          </p>
        </div>
      </section>

      {/* Channels */}
      <section className="max-w-5xl mx-auto px-4 -mt-8 relative z-10">
        <div className="grid gap-4 md:grid-cols-3">
          {CHANNELS.map((c, i) => (
            <a key={i} href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
              className="group bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3"
                style={{ background: c.accent ? 'rgba(37,211,102,0.12)' : 'rgba(27,79,228,0.1)' }}>
                <c.Icon size={20} color={c.accent || '#1B4FE4'} />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">{c.label}</p>
              <p className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors break-all">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1.5">{c.note}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Office + hours */}
      <section className="max-w-5xl mx-auto px-4 py-14">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">Our Office</p>
            <h2 className="section-title mb-5">Come say hello</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 flex-shrink-0" color="#E8A33D" />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Address</p>
                  <address className="not-italic text-gray-600 text-sm leading-relaxed">
                    {SITE.street}<br />{SITE.landmark}<br />{SITE.city}, {SITE.region}, India — {SITE.postalCode}
                  </address>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={18} className="mt-0.5 flex-shrink-0" color="#E8A33D" />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Office Hours</p>
                  {SITE.hours.map((h, i) => (
                    <p key={i} className="text-gray-600 text-sm">
                      <span className="text-gray-500">{h.days}:</span> {h.time}
                    </p>
                  ))}
                  <p className="text-xs text-gray-400 mt-1">Riding season (Jun–Sep): phones answered later into the evening.</p>
                </div>
              </div>
            </div>

            <div className="mt-7 rounded-xl p-4" style={{ background: 'rgba(232,163,61,0.08)', border: '1px solid rgba(232,163,61,0.22)' }}>
              <p className="text-sm text-gray-700 leading-relaxed">
                <strong>Planning for the {new Date().getFullYear() + 1} season?</strong> Passes typically open from June.
                Message us now and we&apos;ll hold a seat on the batch that suits your dates.
              </p>
            </div>
          </div>

          {/* Map */}
          <div className="rounded-2xl overflow-hidden border border-gray-200 min-h-[300px]">
            <iframe
              title="Our office in Zangsti, Leh"
              src="https://www.google.com/maps?q=Zangsti%2C%20Leh%2C%20Ladakh%20194101&output=embed"
              width="100%" height="100%" style={{ border: 0, minHeight: '300px' }}
              loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="section-title mb-2">Looking for something specific?</h2>
          <p className="text-gray-500 text-sm mb-7">Common questions are usually answered faster here.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              ['Browse all trips', '/packages'],
              ['Build a custom trip', '/custom-trip'],
              ['Frequently asked questions', '/faq'],
              ['Cancellation policy', '/cancellation-policy'],
            ].map(([label, href]) => (
              <Link key={href} href={href}
                className="inline-flex items-center gap-2 bg-white border border-gray-200 hover:border-blue-400 hover:shadow-md text-gray-700 text-sm font-semibold px-5 py-2.5 rounded-xl transition-all">
                {label} <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* The existing enquiry form, kept exactly as-is */}
      <LeadCTA />
    </div>
  )
}
