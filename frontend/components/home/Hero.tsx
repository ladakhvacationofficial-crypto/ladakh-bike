import Link from 'next/link'
import { ArrowRight, Phone } from 'lucide-react'
import { SITE } from '@/lib/siteData'

export default function Hero() {
  return (
    <section className="expedition-hero expedition-hero--desktop text-white">
      <div className="expedition-hero__content">
        <p className="expedition-hero__eyebrow">Motorcycle expeditions from Leh</p>
        <h1>Ride the high roads of Ladakh</h1>
        <p className="expedition-hero__description">
          Expert-guided motorcycle trips through Himalayan passes, river valleys and high-altitude deserts.
        </p>
        <div className="expedition-hero__actions">
          <Link href="/packages" className="expedition-action">
            Explore Packages <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <a href={`tel:${SITE.phoneHref}`} className="expedition-action expedition-action--secondary">
            <Phone size={17} aria-hidden="true" /> Call an Expert
          </a>
        </div>
      </div>
    </section>
  )
}
