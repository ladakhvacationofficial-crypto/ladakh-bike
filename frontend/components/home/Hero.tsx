'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { ChevronDown, Phone } from 'lucide-react'

const destinations = [
  'Leh Ladakh', 'Nubra Valley', 'Pangong Lake', 'Zanskar Valley', 'Hanle & Umling-La',
]

export default function Hero() {
  const [idx, setIdx]         = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024)
    check()
    window.addEventListener('resize', check)
    const t = setInterval(() => setIdx(p => (p + 1) % destinations.length), 2800)
    return () => { window.removeEventListener('resize', check); clearInterval(t) }
  }, [])

  // On mobile — show nothing, header already has search+badges
  // content starts from StatsBar directly
  if (isMobile) return null

  return (
    <section style={{
      position: 'relative',
      minHeight: '92vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #0A1628 0%, #1B3A8C 60%, #1B4FE4 100%)',
    }}>
      {/* Radial glows */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.25,
        backgroundImage: 'radial-gradient(ellipse at 20% 60%, rgba(255,107,53,0.5) 0%, transparent 50%), radial-gradient(ellipse at 80% 30%, rgba(27,79,228,0.5) 0%, transparent 50%)',
        pointerEvents: 'none',
      }} />

      {/* Mountain silhouette */}
      <svg style={{ position: 'absolute', bottom: 0, left: 0, right: 0, width: '100%', opacity: 0.08 }}
        viewBox="0 0 1440 180" preserveAspectRatio="none" fill="white">
        <path d="M0,180 L0,100 L180,30 L300,90 L480,10 L600,70 L720,5 L840,60 L960,25 L1080,80 L1200,40 L1320,90 L1440,50 L1440,180 Z" />
      </svg>

      {/* Content — padded to sit below fixed header+search+badges */}
      <div style={{
        position: 'relative', zIndex: 10,
        maxWidth: '1280px', margin: '0 auto',
        padding: '100px 32px 60px',
        width: '100%', textAlign: 'center',
      }}>
        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            border: '1px solid rgba(255,255,255,0.2)',
            backgroundColor: 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(8px)', borderRadius: '9999px',
            padding: '8px 20px', color: 'white', fontSize: '13px', marginBottom: '24px',
          }}>
          <span style={{ width: '7px', height: '7px', backgroundColor: '#4ade80', borderRadius: '50%', display: 'inline-block' }} />
          2026 Season Now Open — Limited Seats!
        </motion.div>

        {/* Heading */}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{
            fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 900,
            color: 'white', lineHeight: 1.1, marginBottom: '8px',
            fontFamily: 'Poppins, system-ui, sans-serif',
          }}>
          Book Your Trip to
        </motion.h1>

        {/* Animated destination */}
        <div style={{ height: 'clamp(44px, 7vw, 88px)', marginBottom: '20px', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <AnimatePresence mode="wait">
            <motion.div key={idx}
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.4 }}
              style={{ fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 900, color: '#FF6B35', lineHeight: 1.1, fontFamily: 'Poppins, system-ui, sans-serif' }}>
              {destinations[idx]}
            </motion.div>
          </AnimatePresence>
        </div>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ fontSize: '17px', color: 'rgba(255,255,255,0.78)', maxWidth: '500px', margin: '0 auto 32px', lineHeight: 1.7 }}>
          Expert-guided group bike trips with weekly departures from Srinagar &amp; Manali.
        </motion.p>

        {/* CTAs */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center' }}>
          <Link href="/packages"
            style={{ backgroundColor: '#1B4FE4', color: 'white', fontWeight: 700, fontSize: '15px', padding: '14px 32px', borderRadius: '9999px', textDecoration: 'none', boxShadow: '0 8px 24px rgba(27,79,228,0.4)' }}>
            Explore Packages
          </Link>
          <a href="tel:+919419999876"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.35)', backdropFilter: 'blur(8px)', color: 'white', fontWeight: 700, fontSize: '15px', padding: '14px 32px', borderRadius: '9999px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Phone size={17} />
            Call an Expert
          </a>
        </motion.div>
      </div>

      {/* Scroll arrow */}
      <motion.div style={{ position: 'absolute', bottom: '28px', left: '50%', transform: 'translateX(-50%)' }}
        animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
        <ChevronDown style={{ color: 'rgba(255,255,255,0.4)' }} size={28} />
      </motion.div>
    </section>
  )
}
