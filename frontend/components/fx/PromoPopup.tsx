'use client'
import { useState, useEffect } from 'react'
import { X, ArrowRight, Clock, Tag } from 'lucide-react'
import { submitBooking } from '@/lib/api'

const SEEN_KEY = 'ltx-promo-seen'
const DELAY_MS = 6000

const DESTS = ['Leh Ladakh (Srinagar to Leh)', 'Nubra–Turtuk–Hanle Circuit', 'Manali to Leh Highway', 'Zanskar Valley', 'Umling La', 'Custom / Not sure yet']

export default function PromoPopup() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ firstName: '', phone: '', destination: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (sessionStorage.getItem(SEEN_KEY)) return
    const t = setTimeout(() => setOpen(true), DELAY_MS)
    return () => clearTimeout(t)
  }, [])

  const close = () => {
    setOpen(false)
    try { sessionStorage.setItem(SEEN_KEY, '1') } catch {}
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.firstName || !form.phone) return
    setStatus('loading')
    try {
      await submitBooking({ ...form, tripType: 'popup', message: 'Requested via ₹5,000-off popup' })
      setStatus('success')
      try { sessionStorage.setItem(SEEN_KEY, '1') } catch {}
    } catch { setStatus('error') }
  }

  if (!open) return null

  return (
    <div role="dialog" aria-modal="true"
      onClick={close}
      style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(10,14,26,0.65)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', animation: 'ltxFadeIn .3s var(--ease, ease)' }}>
      <div onClick={e => e.stopPropagation()}
        style={{ width: '100%', maxWidth: '760px', background: '#fff', borderRadius: '22px', overflow: 'hidden', display: 'flex', boxShadow: '0 40px 90px -20px rgba(0,0,0,0.6)', position: 'relative' }}>

        <button onClick={close} aria-label="Close"
          style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 3, width: '34px', height: '34px', borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'rgba(255,255,255,0.85)', color: '#0A0E1A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <X size={18} />
        </button>

        {/* Left — offer panel (hidden on small screens) */}
        <div className="promo-left" style={{ flex: '0 0 42%', position: 'relative', background: 'linear-gradient(150deg, #0A1628 0%, #1B4FE4 100%)', color: '#fff', padding: '34px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' }}>
          <svg aria-hidden viewBox="0 0 300 400" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.14 }} fill="none" stroke="#fff" strokeWidth="1.4">
            <path d="M-20 320 C 60 270 120 350 190 300 S 320 240 360 290" />
            <path d="M-20 270 C 60 220 120 300 190 250 S 320 190 360 240" />
            <path d="M-20 220 C 60 170 120 250 190 200 S 320 140 360 190" />
          </svg>
          <div style={{ position: 'relative' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', background: 'rgba(232,163,61,0.2)', color: '#F5C173', padding: '5px 12px', borderRadius: '9999px' }}>
              <Tag size={12} /> Limited Season Offer
            </span>
            <h3 style={{ fontSize: '30px', fontWeight: 900, lineHeight: 1.1, margin: '16px 0 10px', fontFamily: 'Poppins, system-ui, sans-serif' }}>
              Save up to <span style={{ color: '#E8A33D' }}>₹5,000</span> on your Ladakh ride
            </h3>
            <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6 }}>
              Drop your number and our trip expert calls you back within 2 hours with the best 2026 departure dates.
            </p>
            <p style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', marginTop: '18px' }}>
              <Clock size={13} /> No spam · Just your itinerary
            </p>
          </div>
        </div>

        {/* Right — form */}
        <div style={{ flex: 1, padding: '30px 28px' }}>
          <h3 style={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 700, fontSize: '22px', color: '#0A1628', marginBottom: '4px' }}>Plan Your Next Trip</h3>
          <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '18px' }}>Unlock your discount in 30 seconds.</p>

          {status === 'success' ? (
            <div style={{ padding: '24px 0', textAlign: 'center' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <ArrowRight size={24} />
              </div>
              <h4 style={{ fontWeight: 800, color: '#0A1628', fontSize: '17px', marginBottom: '6px' }}>You're on the list!</h4>
              <p style={{ fontSize: '13px', color: '#6b7280' }}>Our expert will call you within 2 hours with your ₹5,000-off options.</p>
              <button onClick={close} style={{ marginTop: '18px', background: '#1B4FE4', color: '#fff', border: 'none', fontWeight: 700, fontSize: '14px', padding: '11px 26px', borderRadius: '12px', cursor: 'pointer' }}>Done</button>
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input required placeholder="Your Name *" value={form.firstName}
                onChange={e => setForm({ ...form, firstName: e.target.value })}
                style={{ width: '100%', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '12px 14px', fontSize: '14px', background: '#f9fafb', outline: 'none' }} />
              <input required type="tel" placeholder="Phone Number *" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                style={{ width: '100%', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '12px 14px', fontSize: '14px', background: '#f9fafb', outline: 'none' }} />
              <select value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })}
                style={{ width: '100%', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '12px 14px', fontSize: '14px', background: '#f9fafb', outline: 'none', color: form.destination ? '#0A1628' : '#9ca3af' }}>
                <option value="">Where do you want to go?</option>
                {DESTS.map(d => <option key={d} value={d} style={{ color: '#0A1628' }}>{d}</option>)}
              </select>
              <button type="submit" disabled={status === 'loading'}
                style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'linear-gradient(135deg, #E8A33D, #d1892a)', color: '#0A0E1A', border: 'none', fontWeight: 800, fontSize: '15px', padding: '13px', borderRadius: '12px', cursor: 'pointer', opacity: status === 'loading' ? 0.6 : 1 }}>
                {status === 'loading' ? 'Sending…' : <>Claim ₹5,000 Off <ArrowRight size={17} /></>}
              </button>
              {status === 'error' && <p style={{ color: '#ef4444', fontSize: '12.5px', textAlign: 'center' }}>Something went wrong. Please try again.</p>}
              <button type="button" onClick={close} style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: '12px', cursor: 'pointer', marginTop: '2px' }}>No thanks, maybe later</button>
            </form>
          )}
        </div>
      </div>

      <style>{`
        @keyframes ltxFadeIn { from { opacity: 0 } to { opacity: 1 } }
        @media (max-width: 640px) { .promo-left { display: none !important } }
      `}</style>
    </div>
  )
}
