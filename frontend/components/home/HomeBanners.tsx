'use client'
import { useEffect, useState } from 'react'
import PromoBanner from './PromoBanner'
import { fetchPackages } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
import type { Package } from '@/types'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
const ZANSKAR_SLUG = 'zanskar-valley-bike-expedition'

type Slide = NonNullable<React.ComponentProps<typeof PromoBanner>['slides']>[number]

interface Banner {
  title: string
  subtitle?: string
  price?: string
  ctaText?: string
  ctaHref?: string
  gradient?: string
  image?: string
  tag?: string
}

// Package banners follow the active catalog, including banners saved before
// the seed started deriving URLs and prices from package records.
export default function HomeBanners() {
  const [slides, setSlides] = useState<Slide[]>([])

  useEffect(() => {
    let cancelled = false
    async function loadBanners() {
      const response = await fetch(`${API}/banners`)
      if (!response.ok) return
      const banners: Banner[] = await response.json()
      if (!Array.isArray(banners) || !banners.length) return
      const packages: Package[] = await fetchPackages().catch(() => [])
      const bySlug = new Map((Array.isArray(packages) ? packages : []).map(pkg => [pkg.slug, pkg]))

      const nextSlides = banners.flatMap((banner): Slide[] => {
        const slug = /^\/packages\/([^/?#]+)\/?$/.exec(banner.ctaHref ?? '')?.[1]
        const pkg = slug ? bySlug.get(slug) : undefined
        const background = {
          bgGradient: banner.gradient || 'var(--expedition-dusk)',
          bgImage: banner.image || undefined,
        }
        if (slug && !pkg) {
          return slug === ZANSKAR_SLUG ? [{
            ...background,
            title: 'Zanskar Valley motorcycle trips',
            ctaText: 'Explore Zanskar trips',
            ctaHref: '/packages?category=zanskar',
          }] : []
        }
        return [{
          ...background,
          title: banner.title,
          subtitle: banner.subtitle || undefined,
          price: pkg ? formatPrice(pkg.discountedPrice) : banner.price || undefined,
          ctaText: banner.ctaText || 'Explore Packages',
          ctaHref: banner.ctaHref || '/packages',
          tag: banner.tag || undefined,
        }]
      })
      if (!cancelled) setSlides(nextSlides)
    }
    loadBanners().catch(() => {})
    return () => { cancelled = true }
  }, [])

  return slides.length ? <PromoBanner slides={slides} /> : null
}
