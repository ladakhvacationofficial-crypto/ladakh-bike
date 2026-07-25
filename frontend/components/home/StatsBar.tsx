'use client'
import { motion } from 'framer-motion'
import { Users, Bike, Map, Award, Star } from 'lucide-react'

const stats = [
  { Icon: Users, value: '500+',  label: 'Happy Riders' },
  { Icon: Bike,  value: '5000+', label: 'Trips Done' },
  { Icon: Map,   value: '15+',   label: 'Destinations' },
  { Icon: Award, value: '10+',   label: 'Years Experience' },
  { Icon: Star,  value: '3300+', label: 'Google Reviews' },
]

export default function StatsBar() {
  return (
    <>
      {/* Hidden on mobile — only shown on desktop */}
      <style>{`
        .stats-section { display: none; }
        @media (min-width: 1024px) { .stats-section { display: block; } }
      `}</style>
      <section className="stats-section" style={{
        // Transparent gradient — hero photo shows through; a touch darker at the
        // baseline keeps the numbers legible. Light blur softens the photo behind.
        background: 'linear-gradient(180deg, rgba(10,14,26,0.12) 0%, rgba(10,14,26,0.46) 100%)',
        backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)',
        borderTop: '1px solid rgba(255,255,255,0.12)',
        padding: '22px 0',
        // Pull up so the strip floats over the visible part of the hero image.
        marginTop: '-82px', position: 'relative', zIndex: 20,
      }}>
        <div style={{
          maxWidth: '1280px', margin: '0 auto', padding: '0 32px',
          display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
        }}>
          {stats.map((s, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '13px',
                padding: '8px 18px',
                borderRight: i < 4 ? '1px solid rgba(255,255,255,0.1)' : 'none',
              }}>
              <s.Icon size={25} strokeWidth={1.8} color="#ffffff" style={{ flexShrink: 0, filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.6))' }} />
              <div>
                <div style={{ fontSize: '23px', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: '0 1px 8px rgba(0,0,0,0.65)' }}>{s.value}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.8)', marginTop: '3px', textShadow: '0 1px 6px rgba(0,0,0,0.6)' }}>{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  )
}
