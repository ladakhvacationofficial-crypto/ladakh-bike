import Link from 'next/link'
import { Calendar, User, ArrowRight, BookOpen } from 'lucide-react'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export const metadata = {
  title: 'Ladakh Ride Journal | Welcome to Ladakh',
  description: 'Route guides, packing lists and first-hand notes from our riders across Ladakh, Zanskar and Nubra.',
}

async function getBlogs() {
  try {
    const res = await fetch(`${API}/blogs`, { next: { revalidate: 60 } })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

function fmt(d: string) {
  try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) }
  catch { return '' }
}

export default async function BlogsPage() {
  const blogs = await getBlogs()

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <svg aria-hidden viewBox="0 0 1440 180" preserveAspectRatio="none"
          style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '140px', opacity: 0.12 }} fill="none" stroke="#fff" strokeWidth="1.2">
          <path d="M-20 150 C 200 110 380 170 620 128 S 1100 70 1460 120" />
          <path d="M-20 115 C 200 75 380 135 620 93 S 1100 35 1460 85" />
        </svg>
        <div className="max-w-5xl mx-auto px-4 py-16 lg:py-20 relative">
          <p className="text-white/60 font-semibold text-sm tracking-widest uppercase mb-2">The Journal</p>
          <h1 className="text-3xl lg:text-5xl font-bold text-white mb-3">Stories &amp; Route Guides</h1>
          <p className="text-white/70 max-w-xl">
            Everything we&apos;ve learned riding the world&apos;s highest passes — routes, seasons, permits and packing.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {blogs.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={40} strokeWidth={1.4} className="mx-auto mb-4 text-gray-300" />
            <h2 className="font-bold text-gray-800 mb-1">No posts published yet</h2>
            <p className="text-sm text-gray-500">Ride guides are on the way — check back soon.</p>
            <Link href="/packages" className="inline-flex items-center gap-2 mt-6 text-white font-semibold text-sm px-5 py-2.5 rounded-xl"
              style={{ background: '#1B4FE4' }}>
              Browse Trips <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {blogs.map((b: any) => (
              <Link key={b.id} href={`/blogs/${b.slug}`}
                className="group block rounded-2xl overflow-hidden bg-white border border-gray-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="relative h-44 overflow-hidden" style={{ background: 'linear-gradient(135deg,#0d4f3c,#0d6b8c)' }}>
                  {b.coverImage ? (
                    <img src={b.coverImage} alt={b.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <svg aria-hidden viewBox="0 0 400 176" preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full" style={{ opacity: 0.18 }} fill="none" stroke="#fff" strokeWidth="1.2">
                      <path d="M-10 140 C 80 110 150 165 220 130 S 350 80 410 115" />
                      <path d="M-10 110 C 80 80 150 135 220 100 S 350 50 410 85" />
                      <path d="M-10 80 C 80 50 150 105 220 70 S 350 20 410 55" />
                    </svg>
                  )}
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 40%,rgba(0,0,0,0.55) 100%)' }} />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-3 text-[11px] text-gray-400 mb-2">
                    <span className="inline-flex items-center gap-1"><Calendar size={12} /> {fmt(b.createdAt)}</span>
                    {b.author && <span className="inline-flex items-center gap-1"><User size={12} /> {b.author}</span>}
                  </div>
                  <h2 className="font-bold text-gray-900 text-lg leading-snug mb-2 group-hover:text-blue-700 transition-colors">
                    {b.title}
                  </h2>
                  {b.excerpt && <p className="text-sm text-gray-500 line-clamp-3">{b.excerpt}</p>}
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold mt-3" style={{ color: '#1B4FE4' }}>
                    Read more <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
