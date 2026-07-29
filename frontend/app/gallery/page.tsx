import Link from 'next/link'
import { Camera, MapPin, ArrowRight } from 'lucide-react'
import { SITE, breadcrumbLd, JsonLd } from '@/lib/siteData'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export const metadata = {
  title: 'Ladakh Ride Gallery — Photos from Pangong, Nubra & Khardung La',
  description: 'Real photographs from our Ladakh motorcycle expeditions — Pangong Tso, Nubra dunes, Khardung La, Zanskar and Umling La.',
  alternates: { canonical: `${SITE.url}/gallery` },
}

async function getGallery() {
  try {
    const res = await fetch(`${API}/gallery`, { next: { revalidate: 60 } })
    if (!res.ok) return []
    return await res.json()
  } catch { return [] }
}

export default async function GalleryPage() {
  const images = await getGallery()

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }])} />

      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        <div className="max-w-5xl mx-auto px-4 py-16 lg:py-20 relative">
          <nav aria-label="Breadcrumb" className="text-white/50 text-xs mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link> <span className="mx-1.5">/</span> <span className="text-white/80">Gallery</span>
          </nav>
          <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">Stories from the Road</h1>
          <p className="text-white/75 text-lg max-w-2xl leading-relaxed">
            Unfiltered moments from our riders — high passes, cold lakes and the odd puncture at 5,000 metres.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {images.length === 0 ? (
          <div className="text-center py-20">
            <Camera size={40} strokeWidth={1.4} className="mx-auto mb-4 text-gray-300" />
            <h2 className="font-bold text-gray-800 mb-1">Photos coming soon</h2>
            <p className="text-sm text-gray-500">We&apos;re curating shots from this season&apos;s departures.</p>
            <Link href="/packages" className="inline-flex items-center gap-2 mt-6 text-white font-semibold text-sm px-5 py-2.5 rounded-xl" style={{ background: '#1B4FE4' }}>
              Browse trips <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {images.map((g: any, i: number) => (
              <figure key={g.id ?? i}
                className={`relative rounded-2xl overflow-hidden group bg-slate-800 ${i % 5 === 1 ? 'row-span-2 min-h-[300px]' : 'h-48 md:h-56'}`}>
                <img src={g.url} alt={g.caption || `Ladakh motorcycle trip photo ${i + 1}`} loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {(g.caption || g.location) && (
                  <>
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 45%,rgba(0,0,0,0.65) 100%)' }} />
                    <figcaption className="absolute bottom-0 left-0 right-0 p-4 text-white">
                      {g.caption && <div className="text-sm font-semibold">{g.caption}</div>}
                      {g.location && <div className="flex items-center gap-1 text-[11px] text-white/80 mt-0.5"><MapPin size={11} /> {g.location}</div>}
                    </figcaption>
                  </>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
