'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Phone, Menu, X, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'

const navLinks = [
  { label: 'Packages',    href: '/packages' },
  { label: 'Bike Trips',  href: '/packages?type=bike' },
  { label: 'Group Tours', href: '/packages?isGroupTour=true' },
  { label: 'Our Bikes',   href: '/bikes' },
  { label: 'Custom Trip', href: '/custom-trip' },
  { label: 'About Us',    href: '/about' },
  { label: 'Contact',     href: '/contact' },
]

const searchPlaceholders = [
  'Leh Ladakh', 'Nubra Valley', 'Pangong Lake',
  'Zanskar Valley', 'Manali to Leh', 'Umling La',
]

export default function Header() {
  const [scrolled,   setScrolled]   = useState(false)
  const [menuOpen,   setMenuOpen]   = useState(false)
  const [isMobile,   setIsMobile]   = useState(false)
  const [phIdx,      setPhIdx]      = useState(0)
  const [query,      setQuery]      = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024)
    check()
    window.addEventListener('resize', check)
    // Compact header appears when scrolled past ~340px (past the big blue section)
    const onScroll = () => setScrolled(window.scrollY > 320)
    window.addEventListener('scroll', onScroll)
    const t = setInterval(() => setPhIdx(p => (p + 1) % searchPlaceholders.length), 2500)
    return () => {
      window.removeEventListener('resize', check)
      window.removeEventListener('scroll', onScroll)
      clearInterval(t)
    }
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/packages?search=${encodeURIComponent(query)}`)
      setQuery('')
      setShowSearch(false)
      setMenuOpen(false)
    }
  }

  // Desktop styles
  const deskBg   = scrolled ? '#ffffff' : 'transparent'
  const deskText = scrolled ? '#0A1628' : '#ffffff'
  const deskLogo = scrolled ? '#1B4FE4' : '#FF6B35'
  const deskSub  = scrolled ? '#9ca3af' : 'rgba(255,255,255,0.7)'

  return (
    <>
      {/* ════════════════════
          DESKTOP HEADER
      ════════════════════ */}
      {!isMobile && (
        <header style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          backgroundColor: deskBg,
          boxShadow: scrolled ? '0 2px 16px rgba(0,0,0,0.08)' : 'none',
          transition: 'all 0.3s', padding: '14px 0',
        }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', flexShrink: 0 }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#1B4FE4', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '18px' }}>W</div>
              <div>
                <div style={{ fontSize: '10px', color: deskSub }}>Welcome to</div>
                <div style={{ fontWeight: 900, fontSize: '18px', color: deskLogo }}>LADAKH</div>
              </div>
            </Link>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, justifyContent: 'center' }}>
              {navLinks.map(link => (
                <Link key={link.href} href={link.href} style={{ padding: '8px 14px', borderRadius: '9999px', fontSize: '14px', fontWeight: 500, textDecoration: 'none', color: deskText }}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
              <a href="tel:+919906000000" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 500, textDecoration: 'none', color: deskText, whiteSpace: 'nowrap' }}>
                <Phone size={14} /> +91-99060-00000
              </a>
              <Link href="/packages" style={{ backgroundColor: '#1B4FE4', color: 'white', fontWeight: 700, fontSize: '13px', padding: '10px 22px', borderRadius: '9999px', textDecoration: 'none' }}>
                Book a Trip
              </Link>
            </div>
          </div>
        </header>
      )}

      {/* ════════════════════════════════════════════════
          MOBILE — COMPACT FIXED HEADER
          Only appears after scrolling past big blue section
          Small logo + 3 blue circle buttons (like JustWravel scrolled state)
      ════════════════════════════════════════════════ */}
      {isMobile && scrolled && (
        <header style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          padding: '10px 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Small logo — just icon */}
          <Link href="/" style={{ textDecoration: 'none' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '50%',
              backgroundColor: '#22c55e',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 900, fontSize: '18px', color: 'white',
            }}>W</div>
          </Link>

          {/* 3 blue circle buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setShowSearch(s => !s)}
              style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: '#1B4FE4', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Search size={20} />
            </button>
            <a href="tel:+919906000000"
              style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: '#1B4FE4', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
              <Phone size={20} />
            </a>
            <button onClick={() => setMenuOpen(s => !s)}
              style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: '#1B4FE4', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Search dropdown */}
          {showSearch && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'white', padding: '12px 16px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', borderTop: '1px solid #f1f5f9' }}>
              <form onSubmit={handleSearch}>
                <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: '10px', padding: '10px 14px', border: '1px solid #e2e8f0' }}>
                  <input value={query} onChange={e => setQuery(e.target.value)}
                    placeholder={`Search: ${searchPlaceholders[phIdx]}...`}
                    autoFocus
                    style={{ flex: 1, border: 'none', outline: 'none', fontSize: '14px', backgroundColor: 'transparent', color: '#374151' }} />
                  <button type="submit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}><Search size={18} /></button>
                </div>
              </form>
            </div>
          )}

          {/* Nav dropdown */}
          {menuOpen && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', borderTop: '1px solid #f1f5f9' }}>
              <nav style={{ display: 'flex', flexDirection: 'column', padding: '8px 16px 16px' }}>
                {navLinks.map(link => (
                  <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
                    style={{ padding: '14px 12px', fontSize: '15px', fontWeight: 500, color: '#0A1628', textDecoration: 'none', borderBottom: '1px solid #f8fafc' }}>
                    {link.label}
                  </Link>
                ))}
                <Link href="/packages" onClick={() => setMenuOpen(false)}
                  style={{ marginTop: '12px', padding: '14px', borderRadius: '12px', backgroundColor: '#1B4FE4', color: 'white', fontWeight: 700, fontSize: '15px', textDecoration: 'none', textAlign: 'center' }}>
                  Book a Trip
                </Link>
              </nav>
            </div>
          )}
        </header>
      )}
    </>
  )
}
