'use client'
import Link from 'next/link'
import { MapPin, Clock, Users, Star } from 'lucide-react'
import { formatPrice, getDiscountPercent } from '@/lib/utils'
import type { Package } from '@/types'

interface Props { pkg: Package; className?: string }

const gradients = [
  'linear-gradient(160deg, #0f4c3a 0%, #1a6b4a 100%)',
  'linear-gradient(160deg, #1a1a4e 0%, #2d2d8e 100%)',
  'linear-gradient(160deg, #2d1b4e 0%, #4a2d7a 100%)',
  'linear-gradient(160deg, #1a3a5c 0%, #2d5a8e 100%)',
  'linear-gradient(160deg, #3a1a1a 0%, #6b2d2d 100%)',
]

export default function PackageCard({ pkg, className = '' }: Props) {
  const discount = getDiscountPercent(pkg.originalPrice, pkg.discountedPrice)
  const grad = gradients[pkg.id % gradients.length]

  return (
    <Link
      href={`/packages/${pkg.slug}`}
      style={{ textDecoration: 'none', display: 'block' }}
      className={className}
    >
      <div style={{
        borderRadius: '16px',
        overflow: 'hidden',
        backgroundColor: '#fff',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'transform 0.3s, box-shadow 0.3s',
        cursor: 'pointer',
      }}
        onMouseOver={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-6px)'
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 12px 32px rgba(0,0,0,0.14)'
        }}
        onMouseOut={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'
        }}
      >
        {/* ── Image area — title overlaid at bottom like JustWravel ── */}
        <div style={{ position: 'relative', height: '220px', background: grad, overflow: 'hidden' }}>

          {/* Real image if exists */}
          {pkg.coverImage && (
            <img src={pkg.coverImage} alt={pkg.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} />
          )}

          {/* Dark gradient overlay — stronger at bottom for text readability */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.75) 100%)',
          }} />

          {/* Top badges */}
          <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {pkg.isBestSeller && (
              <span style={{
                backgroundColor: '#FF6B35', color: '#fff',
                fontSize: '11px', fontWeight: 700,
                padding: '3px 10px', borderRadius: '20px',
                display: 'inline-flex', alignItems: 'center', gap: '4px',
              }}>
                <Star size={11} fill="currentColor" strokeWidth={0} /> Bestseller
              </span>
            )}
            {discount > 0 && (
              <span style={{
                backgroundColor: '#22c55e', color: '#fff',
                fontSize: '11px', fontWeight: 700,
                padding: '3px 10px', borderRadius: '20px',
              }}>
                {discount}% OFF
              </span>
            )}
          </div>

          {/* Bottom — title + route ON the image */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px' }}>
            {/* Title on image */}
            <h3 style={{
              color: '#fff', fontWeight: 700,
              fontSize: '15px', lineHeight: '1.3',
              marginBottom: '8px',
              textShadow: '0 1px 4px rgba(0,0,0,0.5)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {pkg.title}
            </h3>

            {/* Route pill */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              backdropFilter: 'blur(4px)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '20px',
              padding: '3px 10px',
              color: '#fff', fontSize: '11px',
            }}>
              <MapPin size={10} /> {pkg.route}
            </div>
          </div>
        </div>

        {/* ── Card bottom info ── */}
        <div style={{ padding: '12px 14px' }}>

          {/* Duration + Group size row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '12px' }}>
              <Clock size={12} color="#1B4FE4" /> {pkg.duration}
            </div>
            {pkg.maxGroupSize && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '12px' }}>
                <Users size={12} color="#1B4FE4" /> Max {pkg.maxGroupSize}
              </div>
            )}
            {/* Stars */}
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '3px' }}>
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={11} fill="#f59e0b" color="#f59e0b" />
              ))}
              <span style={{ fontSize: '11px', color: '#9ca3af', marginLeft: '2px' }}>(10k+)</span>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#f1f5f9', marginBottom: '10px' }} />

          {/* Price row */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              {pkg.originalPrice !== pkg.discountedPrice && (
                <div style={{ fontSize: '12px', color: '#9ca3af', textDecoration: 'line-through', lineHeight: 1 }}>
                  {formatPrice(pkg.originalPrice)}
                </div>
              )}
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#1B4FE4', lineHeight: 1.1 }}>
                {formatPrice(pkg.discountedPrice)}
              </div>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>per person</div>
            </div>
            {pkg.originalPrice !== pkg.discountedPrice && (
              <div style={{
                backgroundColor: '#f0fdf4', color: '#16a34a',
                fontSize: '11px', fontWeight: 600,
                padding: '4px 8px', borderRadius: '8px',
              }}>
                Upto {formatPrice(pkg.originalPrice - pkg.discountedPrice)} OFF
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
