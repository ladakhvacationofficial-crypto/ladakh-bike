'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, MapPin } from 'lucide-react'
import { fetchGallery } from '@/lib/api'

// Fallback tiles shown until photos are uploaded in Admin → Photos → Gallery.
const placeholders = [
  { caption: 'Pangong Lake', color: 'bg-cyan-700' },
  { caption: 'Khardung La', color: 'bg-slate-700', tall: true },
  { caption: 'Nubra Dunes', color: 'bg-amber-700' },
  { caption: 'Leh Palace', color: 'bg-orange-700' },
  { caption: 'Zanskar River', color: 'bg-blue-800', tall: true },
  { caption: 'Umling-La Top', color: 'bg-indigo-800' },
]

export default function Gallery() {
  const [images, setImages] = useState<any[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    fetchGallery()
      .then((d: any[]) => { if (Array.isArray(d)) setImages(d) })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  const hasReal = images.length > 0
  const tiles = hasReal
    ? images.map((g, i) => ({ url: g.url, caption: g.caption, location: g.location, tall: i % 3 === 1 }))
    : placeholders.map((p) => ({ ...p, url: undefined, location: undefined }))

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-primary font-semibold text-sm mb-1">MEMORIES</p>
          <h2 className="section-title">Stories from the Road</h2>
          <p className="text-gray-400 mt-2">Real moments from our riders across Ladakh</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {tiles.map((p: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className={`${p.color || 'bg-slate-800'} rounded-2xl flex flex-col items-start justify-end text-white relative overflow-hidden group cursor-pointer ${p.tall ? 'row-span-2 min-h-64' : 'h-40 md:h-48'}`}
            >
              {p.url ? (
                <img src={p.url} alt={p.caption || ''} loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
              ) : (
                <>
                  <div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.18), transparent 55%)' }} />
                  <Camera size={18} strokeWidth={1.6} className="absolute top-3 right-3 opacity-40" />
                </>
              )}
              {/* Bottom scrim for caption legibility over photos */}
              {p.url && <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.6) 100%)' }} />}
              {(p.caption || p.location) && (
                <div className="relative z-10 p-4 drop-shadow">
                  {p.caption && <div className="text-sm font-semibold tracking-wide">{p.caption}</div>}
                  {p.location && <div className="flex items-center gap-1 text-[11px] text-white/80 mt-0.5"><MapPin size={11} /> {p.location}</div>}
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-all duration-300 rounded-2xl" />
            </motion.div>
          ))}
        </div>

        {loaded && !hasReal && (
          <p className="flex items-center justify-center gap-2 text-center text-gray-400 text-sm mt-6">
            <Camera size={14} strokeWidth={1.6} />
            Add real ride photos in Admin → Photos → Gallery
          </p>
        )}
      </div>
    </section>
  )
}
