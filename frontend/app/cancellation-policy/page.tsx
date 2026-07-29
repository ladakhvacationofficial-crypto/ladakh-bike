import Link from 'next/link'
import { AlertTriangle, ArrowRight, Phone } from 'lucide-react'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export const metadata = {
  title: 'Cancellation & Refund Policy | Welcome to Ladakh',
  description: 'Cancellation slabs and refund terms for Ladakh motorcycle trips, plus what happens if a pass closes or weather forces a change.',
  alternates: { canonical: `${SITE.url}/cancellation-policy` },
}

async function getPackages() {
  try {
    const res = await fetch(`${API}/packages`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    return await res.json()
  } catch { return [] }
}

export default async function CancellationPolicyPage() {
  const packages = await getPackages()
  const withPolicy = packages.filter((p: any) => Array.isArray(p.cancellationPolicy) && p.cancellationPolicy.length)

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Cancellation Policy', path: '/cancellation-policy' }])} />

      <section style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <div className="max-w-4xl mx-auto px-4 py-14 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Cancellation Policy</span>
          </nav>
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-3">Cancellation &amp; Refund Policy</h1>
          <p className="text-white/70 max-w-2xl">How refunds work if your plans change, and what happens when the mountain changes them for you.</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
        <section>
          <h2 className="section-title mb-3">How cancellations are calculated</h2>
          <p className="text-gray-700 leading-relaxed">
            Refunds depend on how far ahead of the departure date you cancel. Because permits, hotels and
            motorcycles are booked in advance, the closer to departure you cancel, the more of that cost is
            already committed. <strong>Slabs vary by trip</strong> — the exact terms for your booking are shown on the
            trip page and in your confirmation.
          </p>
        </section>

        {withPolicy.length > 0 && (
          <section>
            <h2 className="section-title mb-4">Policy by trip</h2>
            <div className="space-y-6">
              {withPolicy.map((p: any) => (
                <div key={p.id} className="rounded-2xl border border-gray-200 overflow-hidden">
                  <div className="px-5 py-3 bg-gray-50 flex items-center justify-between gap-3 flex-wrap">
                    <h3 className="font-bold text-gray-900 text-sm">{p.title}</h3>
                    <Link href={`/packages/${p.slug}`} className="text-xs font-semibold inline-flex items-center gap-1" style={{ color: '#1B4FE4' }}>
                      View trip <ArrowRight size={13} />
                    </Link>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-500 text-xs uppercase tracking-wider">
                          <th className="px-5 py-2.5 font-semibold">Cancelled before</th>
                          <th className="px-5 py-2.5 font-semibold">Cancellation charge</th>
                          <th className="px-5 py-2.5 font-semibold">Refund</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.cancellationPolicy.map((row: any, i: number) => (
                          <tr key={i} className="border-t border-gray-100">
                            <td className="px-5 py-3 text-gray-800">{row.days}</td>
                            <td className="px-5 py-3 text-gray-600">{row.charge}</td>
                            <td className="px-5 py-3 font-semibold text-gray-900">{row.refund}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="section-title mb-3">Weather, road closures &amp; force majeure</h2>
          <div className="rounded-2xl p-5 flex items-start gap-3" style={{ background: 'rgba(232,163,61,0.08)', border: '1px solid rgba(232,163,61,0.25)' }}>
            <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" color="#E8A33D" />
            <div className="text-sm text-gray-700 leading-relaxed space-y-2">
              <p>
                Ladakh is high-altitude terrain. Passes close, roads wash out and weather turns without warning.
                If a route becomes unsafe or impassable, our captains will re-route or shorten the itinerary to keep
                the group safe — this is a safety decision, not a change of plan.
              </p>
              <p>
                In those cases we do our best to substitute an equivalent experience. Costs already paid to hotels,
                permit authorities and transport operators are generally non-recoverable and cannot be refunded.
                We are not liable for delays or costs caused by events outside our control (weather, landslides,
                strikes, road or airspace closures, or government orders).
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="section-title mb-3">How to cancel</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Cancellations must be requested in writing to <a href={`mailto:${SITE.email}`} className="font-semibold" style={{ color: '#1B4FE4' }}>{SITE.email}</a>,
            or over the phone followed by a written confirmation. The cancellation date is the date we receive your
            written request. Approved refunds are processed to the original payment method, typically within 7–10
            working days of approval.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center gap-2 text-white font-bold text-sm px-5 py-2.5 rounded-xl" style={{ background: '#1B4FE4' }}>
              <Phone size={15} /> {SITE.phoneDisplay}
            </a>
            <Link href="/contact" className="inline-flex items-center gap-2 border border-gray-200 text-gray-700 font-bold text-sm px-5 py-2.5 rounded-xl hover:border-blue-400 transition-colors">
              Contact us <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <p className="text-xs text-gray-400 border-t border-gray-100 pt-6">
          These terms supplement the booking confirmation issued for your trip. Where the two differ, the terms in
          your written booking confirmation apply.
        </p>
      </div>
    </div>
  )
}
