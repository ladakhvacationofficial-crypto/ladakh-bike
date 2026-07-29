import Link from 'next/link'
import { HelpCircle, MessageCircle, Phone, ArrowRight } from 'lucide-react'
import { SITE, FAQS, faqLd, breadcrumbLd, JsonLd } from '@/lib/siteData'

export const metadata = {
  title: 'Ladakh Bike Trip FAQs — Permits, Season, Bikes & Altitude',
  description: 'Answers to the questions we get most: best time to ride Ladakh, permits needed, bikes provided, altitude sickness, safety for solo riders and what is included.',
  alternates: { canonical: `${SITE.url}/faq` },
}

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={faqLd()} />
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }])} />

      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <div className="max-w-4xl mx-auto px-4 py-16 lg:py-20 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">FAQ</span>
          </nav>
          <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">Frequently Asked Questions</h1>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed">
            Everything riders ask us before booking — season, permits, bikes, altitude and safety.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Rendered open (not collapsed) so the answers are in the HTML for search engines */}
        <dl className="space-y-4">
          {FAQS.map((f, i) => (
            <div key={i} className="rounded-2xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <dt className="flex items-start gap-3 mb-2">
                <HelpCircle size={18} className="mt-0.5 flex-shrink-0" color="#E8A33D" />
                <h2 className="font-bold text-gray-900 text-base leading-snug">{f.q}</h2>
              </dt>
              <dd className="text-gray-600 leading-relaxed text-[15px] pl-[30px]">{f.a}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 rounded-2xl p-7 text-center text-white" style={{ background: 'linear-gradient(135deg,#1B4FE4,#0A1628)' }}>
          <h2 className="text-xl font-bold mb-2">Still have a question?</h2>
          <p className="text-white/70 text-sm mb-6">Our trip captains answer calls and WhatsApp messages personally.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={`tel:${SITE.phoneHref}`}
              className="inline-flex items-center gap-2 bg-white font-bold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity" style={{ color: '#1B4FE4' }}>
              <Phone size={15} /> {SITE.phoneDisplay}
            </a>
            <a href={`https://wa.me/${SITE.whatsapp}?text=Hi, I have a question about a Ladakh trip`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white font-bold text-sm px-5 py-2.5 rounded-xl" style={{ background: '#25D366' }}>
              <MessageCircle size={15} /> WhatsApp
            </a>
            <Link href="/contact"
              className="inline-flex items-center gap-2 border border-white/30 text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-white/10 transition-colors">
              Contact page <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
