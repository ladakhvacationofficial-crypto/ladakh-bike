'use client'
import { useEffect, useState } from 'react'
import { fetchBestSellers } from '@/lib/api'
import PackageCard from '@/components/ui/PackageCard'
import type { Package } from '@/types'
import Link from 'next/link'

const TABS = ['Bike Trips', 'Group Tours', 'All']

export default function BestSellers() {
  const [packages, setPackages] = useState<Package[]>([])
  const [tab, setTab] = useState('Bike Trips')

  useEffect(() => {
    fetchBestSellers().then(setPackages).catch(console.error)
  }, [])

  return (
    <section style={{ backgroundColor: '#fff', padding: '48px 0' }}>
      <div className="section-pad" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1B4FE4', marginBottom: '4px' }}>MOST POPULAR</p>
            <h2 className="section-title">Best Sellers</h2>
          </div>
          <div style={{ display: 'flex', gap: '6px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '9999px' }}>
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)}
                style={{
                  padding: '8px 16px', borderRadius: '9999px', fontSize: '13px',
                  fontWeight: 600, border: 'none', cursor: 'pointer',
                  backgroundColor: tab === t ? '#1B4FE4' : 'transparent',
                  color: tab === t ? '#fff' : '#6b7280', transition: 'all 0.2s',
                }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="bs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px' }}>
          {packages.slice(0, 3).map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}
        </div>

        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <Link href="/packages?isBestSeller=true" style={{
            display: 'inline-block', border: '2px solid #1B4FE4', color: '#1B4FE4',
            fontWeight: 700, fontSize: '14px', padding: '12px 36px',
            borderRadius: '9999px', textDecoration: 'none',
          }}>
            View All Best Sellers →
          </Link>
        </div>
      </div>
    </section>
  )
}
