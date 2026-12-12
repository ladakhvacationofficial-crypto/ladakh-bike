'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Phone, Compass, Search, Bike, Mountain, Star, MessageSquare } from 'lucide-react'
import { useRouter } from 'next/navigation'

const bannerSlides = [
  {
    title: 'BEST BIKE & BACKPACKING TRIPS',
    subtitle: 'EXPLORE — LEH | NUBRA | ZANSKAR | PANGONG',
    discount: 'GET DISCOUNT UPTO ₹5,000',
    bg: 'linear-gradient(135deg, #0d6b4f 0%, #0a5a6b 50%, #1a6b4f 100%)',
    Icon: Bike, href: '/packages',
  },
  {
    title: 'UMLING LA EXPEDITION',
    subtitle: "WORLD'S HIGHEST MOTORABLE ROAD — 19,024 FT",
    discount: 'STARTING FROM ₹31,500',
    bg: 'linear-gradient(135deg, #0A1628 0%, #1B3A8C 100%)',
    Icon: Mountain, href: '/packages/umling-la-bike-expedition',
  },
]

export default function MobileHero() {
  const [active,    setActive]    = useState(0)
  const [query,     setQuery]     = useState('')
  const router = useRouter()

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer: ReturnType<typeof setInterval> | undefined
    function syncMotion() {
      clearInterval(timer)
      if (!preference.matches) timer = setInterval(() => setActive(p => (p + 1) % bannerSlides.length), 6500)
    }
    syncMotion()
    preference.addEventListener('change', syncMotion)
    return () => { clearInterval(timer); preference.removeEventListener('change', syncMotion) }
  }, [])

  const slide = bannerSlides[active]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/packages?search=${encodeURIComponent(query)}`)
  }

  return (
    // The entire blue scrollable section — NOT fixed
    <div className="expedition-hero expedition-hero--mobile text-white">
      {/* ── Logo row ── */}
      <div style={{ padding: '14px 16px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" className="expedition-logo" style={{ marginBottom: 0 }}>
          <img src="/logo.png" alt="Welcome to Ladakh Logo" style={{ height: '48px', borderRadius: '4px', objectFit: 'contain' }} />
        </Link>

        {/* 2 white circle buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <a aria-label="Call Welcome to Ladakh" href="tel:+919419999876"
            style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.92)', color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            <Phone size={20} />
          </a>
          <Link href="/packages" aria-label="Browse trips"
            style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.92)', color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            <Compass size={20} />
          </Link>
        </div>
      </div>

      <h1 className="expedition-hero__mobile-title">Ride the high roads of Ladakh</h1>

      {/* ── Search bar ── */}
      <div style={{ padding: '0 16px 12px' }}>
        <form onSubmit={handleSearch}>
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 3px 14px rgba(0,0,0,0.15)' }}>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search trips and destinations" aria-label="Search trips and destinations"
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: '15px', color: '#374151', backgroundColor: 'transparent', padding: '14px 16px', minWidth: 0 }} />
            <button type="submit" aria-label="Submit trip search" style={{ width: '52px', height: '52px', flexShrink: 0, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--n-600)' }}>
              <Search size={22} />
            </button>
          </div>
        </form>
      </div>

      {/* ── Trust badges — two white pills ── */}
      <div style={{ display: 'flex', gap: '12px', padding: '0 16px 14px' }}>
        {[
          { Icon: Star, title: '4.9 Star Rating', sub: 'Google Reviews' },
          { Icon: MessageSquare,  title: '10k+ Reviews',    sub: 'TripAdvisor' },
        ].map((b, i) => (
          <div key={i} style={{ flex: 1, backgroundColor: '#ffffff', borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.12)' }}>
            <b.Icon size={20} strokeWidth={1.8} color="#E8A33D" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#1f2937', lineHeight: 1 }}>{b.title}</div>
              <div style={{ fontSize: '11px', color: 'var(--n-600)', marginTop: '2px' }}>{b.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Banner — full width, slight margins, rounded ── */}
      <div style={{ padding: '0 8px' }}>
        <div style={{
          background: slide.bg,
          borderRadius: '12px',
          overflow: 'hidden',
          minHeight: '185px',
          display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
          padding: '20px 18px',
          position: 'relative',
          transition: 'background 0.6s ease',
        }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 0.06, backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '20px 20px', pointerEvents: 'none' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <slide.Icon size={30} strokeWidth={1.8} color="#ffffff" style={{ marginBottom: '8px' }} />
            <h2 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', lineHeight: 1.2, marginBottom: '6px', fontFamily: 'Poppins, system-ui, sans-serif' }}>
              {slide.title}
            </h2>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginBottom: '10px', letterSpacing: '0.5px' }}>
              {slide.subtitle}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '6px', padding: '5px 14px', fontSize: '13px', fontWeight: 700, color: 'white' }}>
                {slide.discount}
              </div>
              <Link href={slide.href} style={{ backgroundColor: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '6px', padding: '7px 14px', fontSize: '11px', fontWeight: 700, color: 'white', textDecoration: 'none', letterSpacing: '0.5px' }}>
                EXPLORE ALL →
              </Link>
            </div>
          </div>
        </div>

        {/* Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '7px', padding: '10px 0 0' }}>
          {bannerSlides.map((_, i) => (
            <button key={i} aria-label={bannerSlides[i].title} aria-pressed={i === active} onClick={() => setActive(i)}
              style={{ width: '28px', height: '24px', borderRadius: '9999px', border: 'none', cursor: 'pointer', padding: 0, backgroundColor: i === active ? '#fff' : 'rgba(255,255,255,0.4)', transition: 'all 0.3s' }} />
          ))}
        </div>
      </div>
    </div>
  )
}
