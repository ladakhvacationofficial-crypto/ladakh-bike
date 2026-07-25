'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import PackageCard from '@/components/ui/PackageCard'
import { fetchPackages } from '@/lib/api'
import type { Package } from '@/types'
import Link from 'next/link'

const TABS = ['Group Tours', 'Customized']

export default function FeaturedPackages() {
  const [packages, setPackages] = useState<Package[]>([])
  const [tab, setTab] = useState('Group Tours')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchPackages({ isGroupTour: tab === 'Group Tours' })
      .then(setPackages).catch(console.error).finally(() => setLoading(false))
  }, [tab])

  return (
    <section style={{ backgroundColor: '#fff', paddingTop: '20px', paddingBottom: '48px' }}>
      <div className="section-pad" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px' }}>

        {/* Toggle */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'flex', backgroundColor: 'rgba(241,245,249,0.9)',
            backdropFilter: 'blur(8px)', borderRadius: '9999px',
            padding: '4px', gap: '4px', border: '1px solid #e2e8f0',
          }}>
            {TABS.map((t) => (
              <button key={t} onClick={() => { setTab(t); setLoading(true) }}
                style={{
                  padding: '10px 28px', borderRadius: '9999px',
                  fontSize: '14px', fontWeight: 600, border: 'none', cursor: 'pointer',
                  backgroundColor: tab === t ? '#1B4FE4' : 'transparent',
                  color: tab === t ? '#fff' : '#6b7280', transition: 'all 0.2s',
                }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Grid */}
        {loading ? (
          <div className="pkg-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '20px' }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ borderRadius: '16px', backgroundColor: '#f1f5f9', height: '360px' }} />
            ))}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="pkg-carousel">
            {packages.slice(0, 8).map((pkg, i) => (
              <motion.div key={pkg.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}>
                <PackageCard pkg={pkg} />
              </motion.div>
            ))}
          </motion.div>
        )}

        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <Link href="/packages" style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            backgroundColor: '#1B4FE4', color: '#fff',
            fontWeight: 700, fontSize: '14px',
            padding: '14px 40px', borderRadius: '9999px', textDecoration: 'none',
          }}>
            View All <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
