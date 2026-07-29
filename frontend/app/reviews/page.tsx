import Link from 'next/link'
import { Star, MapPin, Quote, ArrowRight } from 'lucide-react'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export const metadata = {
  title: 'Rider Reviews — What Our Ladakh Trip Guests Say',
  description: 'Honest reviews from riders who have travelled Ladakh, Nubra, Pangong and Zanskar with Welcome to Ladakh.',
  alternates: { canonical: `${SITE.url}/reviews` },
}

async function getReviews() {
  try {
    const res = await fetch(`${API}/testimonials`, { next: { revalidate: 60 } })
    if (!res.ok) return []
    return await res.json()
  } catch { return [] }
}

export default async function ReviewsPage() {
  const reviews = await getReviews()
  const avg = reviews.length
    ? (reviews.reduce((s: number, r: any) => s + (r.rating || 5), 0) / reviews.length).toFixed(1)
    : null

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Reviews', path: '/reviews' }])} />

      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <div className="max-w-5xl mx-auto px-4 py-16 lg:py-20 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Reviews</span>
          </nav>
          <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">Rider Reviews</h1>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed mb-5">
            The trip is only as good as the people who ran it. Here&apos;s what our riders said afterwards.
          </p>
          {avg && (
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2">
              <span className="flex" aria-hidden>
                {[...Array(5)].map((_, i) => <Star key={i} size={15} className="fill-current" color="#E8A33D" />)}
              </span>
              <span className="text-white font-bold text-sm">{avg}</span>
              <span className="text-white/60 text-sm">from {reviews.length} rider reviews</span>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {reviews.length === 0 ? (
          <p className="text-center text-gray-500 py-16">Reviews will appear here soon.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {reviews.map((r: any) => (
              <blockquote key={r.id} className="rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-shadow relative">
                <Quote size={28} className="absolute top-5 right-5 opacity-10" />
                <div className="flex items-center gap-1 mb-3" aria-label={`${r.rating || 5} out of 5`}>
                  {[...Array(r.rating || 5)].map((_, i) => <Star key={i} size={14} className="fill-current" color="#E8A33D" />)}
                </div>
                <p className="text-gray-700 leading-relaxed mb-4">&ldquo;{r.comment}&rdquo;</p>
                <footer className="flex items-center gap-3 pt-3 border-t border-gray-100">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0" style={{ background: '#1B4FE4' }}>
                    {(r.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <cite className="not-italic font-semibold text-gray-900 text-sm block">{r.name}</cite>
                    <span className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
                      {r.location && <span className="inline-flex items-center gap-1"><MapPin size={11} /> {r.location}</span>}
                      {r.tripName && <span className="text-amber-600">{r.tripName}</span>}
                    </span>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link href="/packages" className="inline-flex items-center gap-2 text-white font-bold text-sm px-6 py-3 rounded-xl" style={{ background: '#1B4FE4' }}>
            Browse our trips <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )
}
