'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { ArrowRight } from 'lucide-react'

interface PromoBannerProps {
  title?: string
  subtitle?: string
  price?: string
  ctaText?: string
  ctaHref?: string
  bgGradient?: string
  bgColor?: string
  bgImage?: string
  align?: 'left' | 'center'
  tag?: string
  // For carousel — pass multiple slides
  slides?: Array<{
    title: string
    subtitle?: string
    price?: string
    ctaText?: string
    ctaHref?: string
    bgGradient: string
    bgImage?: string
    tag?: string
  }>
}

function SingleBanner({
  title, subtitle, price, ctaText = 'Explore Packages',
  ctaHref = '/packages', bgGradient = '#0A1628', bgImage,
  tag,
}: PromoBannerProps) {
  return (
    <div className="ltx-promo"
      onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 30px 60px -28px rgba(10,14,26,0.6)' }}
      onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 14px 40px -26px rgba(10,14,26,0.5)' }}
      style={{
      background: bgGradient,
      borderRadius: '20px',
      overflow: 'hidden',
      position: 'relative',
      minHeight: '260px',
      display: 'flex',
      alignItems: 'center',
      width: '100%',
      boxShadow: '0 14px 40px -26px rgba(10,14,26,0.5)',
      transition: 'transform .35s cubic-bezier(.16,1,.3,1), box-shadow .35s cubic-bezier(.16,1,.3,1)',
    }}>
      {/* Real photo layer (optional) */}
      {bgImage && (
        <>
          <img src={bgImage} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,14,26,0.86) 0%, rgba(10,14,26,0.5) 60%, rgba(10,14,26,0.2) 100%)' }} />
        </>
      )}
      {/* Topographic contour texture — gives the placeholder depth without a photo */}
      <svg aria-hidden viewBox="0 0 600 260" preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.12, pointerEvents: 'none' }}
        fill="none" stroke="#fff" strokeWidth="1">
        <path d="M-20 210 C 120 170 220 250 360 200 S 560 150 640 190" />
        <path d="M-20 170 C 120 130 220 210 360 160 S 560 110 640 150" />
        <path d="M-20 130 C 120 90 220 170 360 120 S 560 70 640 110" />
        <path d="M-20 90 C 120 50 220 130 360 80 S 560 30 640 70" />
      </svg>
      {/* Soft highlight */}
      <div style={{
        position: 'absolute', top: '-60px', right: '-60px',
        width: '280px', height: '280px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(232,163,61,0.18), transparent 70%)', pointerEvents: 'none',
      }} />

      {/* Inner content */}
      <div style={{
        width: '100%', padding: '40px 48px',
        display: 'flex', alignItems: 'flex-end',
        justifyContent: 'space-between', gap: '24px',
        position: 'relative', zIndex: 1,
      }}>
        {/* Left */}
        <div style={{ flex: 1 }}>
          {tag && (
            <div style={{
              fontSize: '11px', fontWeight: 700,
              color: 'rgba(255,255,255,0.65)',
              letterSpacing: '2px', textTransform: 'uppercase',
              marginBottom: '10px',
            }}>
              {tag}
            </div>
          )}
          <h2 style={{
            fontSize: 'clamp(24px, 3.5vw, 44px)',
            fontWeight: 900, color: '#fff',
            lineHeight: 1.1, marginBottom: '12px',
            maxWidth: '580px',
            fontFamily: 'Poppins, system-ui, sans-serif',
          }}>
            {title}
          </h2>
          {subtitle && (
            <p style={{
              fontSize: '15px', color: 'rgba(255,255,255,0.72)',
              maxWidth: '480px', lineHeight: 1.6, marginBottom: '24px',
            }}>
              {subtitle}
            </p>
          )}
          {/* White outlined pill button — exactly like JustWravel */}
          <Link href={ctaHref}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              border: '2px solid rgba(255,255,255,0.7)',
              color: '#fff', fontWeight: 600, fontSize: '14px',
              padding: '11px 28px', borderRadius: '9999px',
              textDecoration: 'none',
              backgroundColor: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(4px)',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}>
            {ctaText} <ArrowRight size={16} />
          </Link>
        </div>

        {/* Right — price */}
        {price && (
          <div style={{ textAlign: 'right', flexShrink: 0, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(6px)', borderRadius: '16px', padding: '16px 22px' }}>
            <div style={{
              fontSize: '11px', fontWeight: 600,
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '1px', marginBottom: '6px',
            }}>
              STARTING FROM
            </div>
            <div style={{
              fontSize: 'clamp(32px, 4vw, 56px)',
              fontWeight: 900, color: '#fff',
              lineHeight: 1,
              fontFamily: 'Poppins, system-ui, sans-serif',
            }}>
              {price}
            </div>
            <div style={{
              fontSize: '11px', fontWeight: 600,
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '1px', marginTop: '6px',
            }}>
              PER PERSON
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PromoBanner(props: PromoBannerProps) {
  const { slides } = props
  const [active, setActive] = useState(0)

  // Auto-rotate if multiple slides
  useEffect(() => {
    if (!slides || slides.length <= 1) return
    const t = setInterval(() => setActive((p) => (p + 1) % slides.length), 4000)
    return () => clearInterval(t)
  }, [slides])

  return (
    // Contained with side padding — like JustWravel, NOT full bleed
    <section style={{ backgroundColor: '#fff', padding: '4px 0 20px 0' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 40px' }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {slides && slides.length > 1 ? (
            <>
              <SingleBanner {...slides[active]} />
              {/* Carousel dots */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '14px' }}>
                {slides.map((_, i) => (
                  <button key={i} onClick={() => setActive(i)}
                    style={{
                      width: i === active ? '24px' : '8px',
                      height: '8px',
                      borderRadius: '9999px', border: 'none', cursor: 'pointer',
                      backgroundColor: i === active ? '#1B4FE4' : '#d1d5db',
                      transition: 'all 0.3s', padding: 0,
                    }} />
                ))}
              </div>
            </>
          ) : (
            <SingleBanner {...props} />
          )}
        </motion.div>
      </div>
    </section>
  )
}
