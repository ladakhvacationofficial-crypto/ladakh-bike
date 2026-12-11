'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, MapPin, Users, ChevronLeft, ChevronRight, CalendarDays, Star, Heart, CheckCircle2 } from 'lucide-react'
import { fetchUpcomingDepartures } from '@/lib/api'
import { formatDate, formatPrice } from '@/lib/utils'
import type { DepartureMetrics } from '@/types'
import Link from 'next/link'

interface UpcomingDepItem {
  id: number
  startDate: string
  endDate: string
  seats: number
  minSeats?: number
  bookedSeats: number
  interestedCount?: number
  price?: number
  metrics?: DepartureMetrics
  package: {
    id: number
    title: string
    slug: string
    route: string
    duration: string
    discountedPrice: number
    coverImage?: string
    isBestSeller?: boolean
  }
}

const MONTHS = ['All', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
const DEP_GRADS = [
  'linear-gradient(135deg,#0d4f3c,#0d6b8c)',
  'linear-gradient(135deg,#1B4FE4,#0A1628)',
  'linear-gradient(135deg,#c2410c,#FF6B35)',
  'linear-gradient(135deg,#2d1b4e,#4a2d7a)',
]

export default function UpcomingDepartures() {
  const [departures, setDepartures] = useState<UpcomingDepItem[]>([])
  const [month, setMonth] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUpcomingDepartures().then(setDepartures).catch(console.error).finally(() => setLoading(false))
  }, [])

  // One card per package (earliest matching departure) — no duplicate packages.
  const seen = new Set<number>()
  const filtered = departures
    .filter((d) => month === 'All' || new Date(d.startDate).toLocaleString('default', { month: 'short' }) === month)
    .filter((d) => {
      const pid = d.package?.id
      if (pid == null) return true
      if (seen.has(pid)) return false
      seen.add(pid)
      return true
    })

  return (
    <section style={{ backgroundColor: '#fff', padding: '48px 0' }}>
      <div className="section-pad" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 40px' }}>

        {/* Header */}
        <div className="upcoming-header" style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px',
        }}>
          <h2 className="section-title">Upcoming Trips</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '4px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '9999px' }}>
              {['Domestic', 'International'].map((t, i) => (
                <button key={t} style={{
                  padding: '7px 16px', borderRadius: '9999px', fontSize: '13px',
                  fontWeight: 600, border: 'none', cursor: 'pointer',
                  backgroundColor: i === 0 ? '#1B4FE4' : 'transparent',
                  color: i === 0 ? '#fff' : '#6b7280',
                }}>{t}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[ChevronLeft, ChevronRight].map((Icon, i) => (
                <button key={i} style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  backgroundColor: '#1B4FE4', color: '#fff', border: 'none',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Month tabs — horizontal scroll on mobile */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', overflowX: 'auto', paddingBottom: '4px' }}>
          {MONTHS.map((m) => (
            <button key={m} onClick={() => setMonth(m)}
              style={{
                padding: '8px 18px', borderRadius: '9999px', fontSize: '13px',
                fontWeight: 600, border: 'none', cursor: 'pointer', flexShrink: 0,
                backgroundColor: month === m ? '#1B4FE4' : '#f1f5f9',
                color: month === m ? '#fff' : '#6b7280', transition: 'all 0.2s',
              }}>
              {m}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="dep-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
            {[...Array(6)].map((_, i) => <div key={i} style={{ height: '160px', backgroundColor: '#f1f5f9', borderRadius: '16px' }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: '#9ca3af' }}>
            <CalendarDays size={44} strokeWidth={1.5} style={{ margin: '0 auto 16px', color: '#cbd5e1' }} />
            <p>No departures for {month === 'All' ? 'this period' : month}. Try another month.</p>
          </div>
        ) : (
          <div className="dep-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
            {filtered.map((dep, i) => {
              const m = dep.metrics
              const total = m?.totalSeats ?? dep.seats ?? 15
              const joined = m?.joinedTotal ?? dep.bookedSeats ?? 0
              const seatsLeft = m?.available ?? Math.max(0, total - joined)
              const pct = m?.fill ?? Math.min(100, Math.round((joined / Math.max(1, total)) * 100))
              const interest = m?.shownInterest ?? dep.interestedCount ?? 0
              const confirmed = m?.isConfirmedDeparture ?? joined >= (dep.minSeats ?? 15)
              return (
                <motion.div key={dep.id}
                  className="ltx-dep-card"
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  style={{ position: 'relative', backgroundColor: '#fff', borderRadius: '16px', padding: 0, border: '1px solid #f1f5f9', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}
                >
                  {/* Image band — real cover if set, textured gradient otherwise */}
                  <div style={{ position: 'relative', height: '170px', background: DEP_GRADS[i % DEP_GRADS.length], overflow: 'hidden' }}>
                    <svg aria-hidden viewBox="0 0 360 170" preserveAspectRatio="none"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.16 }} fill="none" stroke="#fff" strokeWidth="1">
                      <path d="M-10 140 C 70 110 130 165 200 128 S 320 80 380 120"/>
                      <path d="M-10 108 C 70 78 130 133 200 96 S 320 48 380 88"/>
                      <path d="M-10 76 C 70 46 130 101 200 64 S 320 16 380 56"/>
                    </svg>
                    {dep.package.coverImage && (
                      <img src={dep.package.coverImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                    )}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 100%)' }} />
                    {dep.package.isBestSeller && (
                      <span style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#FF6B35', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Star size={10} fill="currentColor" strokeWidth={0} /> Top
                      </span>
                    )}
                    <div style={{ position: 'absolute', bottom: '8px', left: '12px', right: '12px' }}>
                      <h4 style={{ fontWeight: 700, color: '#fff', fontSize: '13px', lineHeight: 1.25, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
                        {dep.package.title}
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'rgba(255,255,255,0.85)', fontSize: '11px', marginTop: '2px' }}>
                        <MapPin size={10} /> {dep.package.route}
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '14px 16px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b7280', fontSize: '12px', marginBottom: '10px' }}>
                    <Calendar size={12} color="#1B4FE4" />
                    {formatDate(dep.startDate)} → {formatDate(dep.endDate)}
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#6b7280', marginBottom: '5px', fontVariantNumeric: 'tabular-nums' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600, color: '#0A1628' }}>
                        <Users size={11} color="#1B4FE4" /> {joined}/{total} Joined
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#e11d48', fontWeight: 600 }}>
                        <Heart size={10} /> {interest} interested
                      </span>
                    </div>
                    <div style={{ height: '5px', backgroundColor: '#f1f5f9', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: '9999px', width: `${pct}%`, backgroundColor: pct >= 80 ? '#dc2626' : confirmed ? '#16a34a' : '#E8A33D' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#9ca3af', marginTop: '4px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: confirmed ? '#15803d' : '#64748b', fontWeight: confirmed ? 700 : 500 }}>
                        {confirmed && <CheckCircle2 size={10} />}
                        {confirmed ? 'Confirmed group' : `${seatsLeft} spots left`}
                      </span>
                      <span>{dep.package.duration}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: '17px', color: '#1B4FE4', lineHeight: 1 }}>{formatPrice(dep.price || dep.package.discountedPrice)}</div>
                      <div style={{ fontSize: '11px', color: '#9ca3af' }}>per person</div>
                    </div>
                    <Link href={`/packages/${dep.package.slug}`}
                      style={{ backgroundColor: '#EBF0FD', color: '#1B4FE4', fontSize: '12px', fontWeight: 700, padding: '7px 14px', borderRadius: '9999px', textDecoration: 'none' }}>
                      Book Now
                    </Link>
                  </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
