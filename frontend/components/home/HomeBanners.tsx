'use client'
import { useEffect, useState } from 'react'
import PromoBanner from './PromoBanner'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

// Homepage promo carousel — content & images are managed in Admin → Photos → Banners.
export default function HomeBanners() {
  const [banners, setBanners] = useState<any[]>([])

  useEffect(() => {
    fetch(`${API}/banners`)
      .then(r => r.json())
      .then(d => { if (Array.isArray(d)) setBanners(d) })
      .catch(() => {})
  }, [])

  if (!banners.length) return null

  const slides = banners.map(b => ({
    title: b.title,
    subtitle: b.subtitle || undefined,
    price: b.price || undefined,
    ctaText: b.ctaText || 'Explore Packages',
    ctaHref: b.ctaHref || '/packages',
    bgGradient: b.gradient || 'linear-gradient(135deg, #0A1628 0%, #1B3A8C 100%)',
    bgImage: b.image || undefined,
    tag: b.tag || undefined,
  }))

  return <PromoBanner slides={slides} />
}
