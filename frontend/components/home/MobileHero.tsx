'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Phone, Menu, Search, Bike, Mountain, Star, Car } from 'lucide-react'
import { useRouter } from 'next/navigation'

const searchPlaceholders = [
  'Leh Ladakh', 'Nubra Valley', 'Pangong Lake',
  'Zanskar Valley', 'Manali to Leh', 'Umling La',
]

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
    Icon: Mountain, href: '/packages/nubra-turtuk-hanle-circuit',
  },
]

export default function MobileHero() {
  const [phIdx,     setPhIdx]     = useState(0)
  const [active,    setActive]    = useState(0)
  const [query,     setQuery]     = useState('')
  const [isMobile,  setIsMobile]  = useState(false)
  const router = useRouter()

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024)
    check()
    window.addEventListener('resize', check)
    const t1 = setInterval(() => setPhIdx(p => (p + 1) % searchPlaceholders.length), 2500)
    const t2 = setInterval(() => setActive(p => (p + 1) % bannerSlides.length), 4000)
    return () => { window.removeEventListener('resize', check); clearInterval(t1); clearInterval(t2) }
  }, [])

  if (!isMobile) return null

  const slide = bannerSlides[active]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/packages?search=${encodeURIComponent(query)}`)
  }

  return (
    // The entire blue scrollable section — NOT fixed
    <div style={{
      background: 'linear-gradient(180deg, #4B96E0 0%, #3A7FCC 40%, #2E6BB5 100%)',
      paddingBottom: '14px',
    }}>
      {/* ── Logo row ── */}
      <div style={{ padding: '14px 16px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          {/* Logo icon — white circle like JustWravel */}
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
            <span style={{ fontSize: '20px', fontWeight: 900, color: '#22c55e' }}>W</span>
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: '20px', lineHeight: 1, color: '#ffffff', fontFamily: 'Poppins, system-ui, sans-serif' }}>
              Welcome to <span style={{ color: '#4ade80' }}>Ladakh</span>
            </div>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.75)', marginTop: '1px', letterSpacing: '0.5px' }}>
              A HIMALAYAN TRAVEL COMMUNITY
            </div>
          </div>
        </Link>

        {/* 2 white circle buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <a href="tel:+919906000000"
            style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.92)', color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            <Phone size={20} />
          </a>
          <a href="#"
            style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.92)', color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            <Menu size={20} />
          </a>
        </div>
      </div>

      {/* ── Search bar ── */}
      <div style={{ padding: '0 16px 12px' }}>
        <form onSubmit={handleSearch}>
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 3px 14px rgba(0,0,0,0.15)' }}>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder={`Explore Best Itineraries For ${searchPlaceholders[phIdx]}`}
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: '15px', color: '#374151', backgroundColor: 'transparent', padding: '14px 16px', minWidth: 0 }} />
            <button type="submit" style={{ width: '52px', height: '52px', flexShrink: 0, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
              <Search size={22} />
            </button>
          </div>
        </form>
      </div>

      {/* ── Trust badges — two white pills ── */}
      <div style={{ display: 'flex', gap: '12px', padding: '0 16px 14px' }}>
        {[
          { Icon: Star, title: '4.9 Star Rating', sub: 'Google Reviews' },
          { Icon: Car,  title: '10k+ Reviews',    sub: 'TripAdvisor' },
        ].map((b, i) => (
          <div key={i} style={{ flex: 1, backgroundColor: '#ffffff', borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.12)' }}>
            <b.Icon size={20} strokeWidth={1.8} color="#E8A33D" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#1f2937', lineHeight: 1 }}>{b.title}</div>
              <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{b.sub}</div>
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
            <button key={i} onClick={() => setActive(i)}
              style={{ width: i === active ? '24px' : '8px', height: '8px', borderRadius: '9999px', border: 'none', cursor: 'pointer', padding: 0, backgroundColor: i === active ? '#fff' : 'rgba(255,255,255,0.4)', transition: 'all 0.3s' }} />
          ))}
        </div>
      </div>
    </div>
  )
}
