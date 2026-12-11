'use client'
import { motion } from 'framer-motion'
import { SITE } from '@/lib/siteData'

export default function WhatsAppFAB() {
  // Deliberately NOT process.env.NEXT_PUBLIC_WHATSAPP. A stale value in Vercel
  // (" 919622955386" — wrong number, leading space) shadowed the correct one and
  // shipped a broken WhatsApp link on every page of production. SITE is the single
  // source of truth for contact details; see the note in lib/siteData.tsx.
  const wa = SITE.whatsapp
  return (
    <motion.a
      href={`https://wa.me/${wa}?text=Hi! I want to know more about Ladakh bike trips.`}
      target="_blank" rel="noopener noreferrer"
      initial={{ scale: 0 }} animate={{ scale: 1 }}
      transition={{ delay: 2, type: 'spring' }}
      whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
      className="whatsapp-fab"
      style={{
        position: 'fixed', bottom: '24px', right: '24px', zIndex: 50,
        width: '56px', height: '56px', backgroundColor: '#22c55e',
        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(34,197,94,0.4)',
        textDecoration: 'none',
      }}
    >
      <svg viewBox="0 0 24 24" style={{ width: '28px', height: '28px', fill: 'white' }}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.124.558 4.122 1.528 5.855L.057 23.155a.75.75 0 00.918.918l5.3-1.471A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.91 0-3.7-.502-5.24-1.378l-.375-.217-3.887 1.08 1.08-3.888-.217-.374A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
      </svg>
    </motion.a>
  )
}
