'use client'
import { useState } from 'react'
import { submitBooking } from '@/lib/api'
import { Phone, Mail, CheckCircle2, User, MapPin, MessageSquare, ArrowRight, Clock } from 'lucide-react'

// Traditional Lung ta order: sky · air · fire · water · earth
const FLAG_COLORS = ['#2f6fed', '#f1f5f9', '#dc2626', '#16a34a', '#eab308']

// Prayer-flag bunting strung across the top of the section.
function PrayerFlags() {
  const n = 26
  return (
    <div aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '58px', overflow: 'hidden', pointerEvents: 'none', zIndex: 3 }}>
      <svg viewBox="0 0 1200 58" preserveAspectRatio="none" width="100%" height="58">
        <path d="M-10 10 Q 300 26 600 14 T 1210 16" stroke="rgba(255,255,255,0.45)" fill="none" strokeWidth="1.4" />
        {Array.from({ length: n }).map((_, i) => {
          const x = 12 + (i * 1176) / (n - 1)
          const y = 10 + Math.sin((i / (n - 1)) * Math.PI * 2) * 4 + 4
          return (
            <g key={i} className="ltx-flag-sway" style={{ transformOrigin: `${x}px ${y}px` }}>
              <line x1={x} y1={y} x2={x} y2={y + 4} stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
              <rect x={x - 12} y={y + 4} width="24" height="30" rx="1.5" fill={FLAG_COLORS[i % 5]} opacity="0.94" />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default function LeadCTA() {
  const [form, setForm] = useState({ firstName: '', phone: '', email: '', destination: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      await submitBooking({ ...form, tripType: 'inquiry' })
      setStatus('success')
      setForm({ firstName: '', phone: '', email: '', destination: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="py-20 relative overflow-hidden" style={{ background: '#0A1628' }}>
      {/* Photo background (swap /images/hero.jpg for a dedicated shot or a <video> later) */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/images/hero.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(10,14,26,0.9) 0%, rgba(15,61,222,0.72) 100%)' }} />
      <PrayerFlags />
      <div className="max-w-7xl mx-auto px-4 relative" style={{ zIndex: 4 }}>
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div>
            <p className="text-white/60 font-semibold text-sm mb-2">PLAN YOUR TRIP</p>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Ready to Ride the Roof of the World?
            </h2>
            <p className="text-white/70 mb-8 leading-relaxed">
              Fill in your details and our trip experts will call you within 2 hours to plan your perfect Ladakh adventure.
            </p>
            <div className="flex flex-col gap-4">
              <a href="tel:+919906000000" className="flex items-center gap-3 text-white/80 hover:text-white transition-colors">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                  <Phone size={18} />
                </div>
                +91-99060-00000
              </a>
              <a href="mailto:info@welcometoladakh.com" className="flex items-center gap-3 text-white/80 hover:text-white transition-colors">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                  <Mail size={18} />
                </div>
                info@welcometoladakh.com
              </a>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-3xl shadow-2xl overflow-hidden bg-white">
            {/* Gradient header */}
            <div className="px-8 pt-7 pb-6 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0A1628 0%, #1B4FE4 100%)' }}>
              <svg aria-hidden viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" style={{ opacity: 0.14 }} fill="none" stroke="#fff" strokeWidth="1">
                <path d="M-10 60 C 90 40 150 74 240 52 S 380 26 420 48"/>
                <path d="M-10 44 C 90 24 150 58 240 36 S 380 10 420 32"/>
              </svg>
              <div className="relative">
                <h3 className="font-display font-bold text-white text-xl">Plan Your Next Trip</h3>
                <p className="inline-flex items-center gap-1.5 text-white/70 text-xs mt-1">
                  <Clock size={13} /> We call back within 2 hours
                </p>
              </div>
            </div>

            <div className="p-8 pt-6">
            {status === 'success' ? (
              <div className="text-center py-8">
                <CheckCircle2 size={48} strokeWidth={1.6} className="mx-auto mb-4 text-green-500" />
                <h4 className="font-bold text-ladakh-deep text-lg mb-2">We'll call you soon!</h4>
                <p className="text-gray-400 text-sm">Our trip expert will reach out within 2 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input required placeholder="Your Name *" value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 transition-all"/>
                </div>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input required type="tel" placeholder="Phone Number *" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 transition-all"/>
                </div>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" placeholder="Email Address" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 transition-all"/>
                </div>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 transition-all text-gray-500">
                    <option value="">Where do you want to go?</option>
                    <option>Leh Ladakh (Srinagar to Leh)</option>
                    <option>Nubra–Turtuk–Hanle Circuit</option>
                    <option>Manali to Leh Highway</option>
                    <option>Zanskar Valley</option>
                    <option>Umling La (19,024 ft)</option>
                    <option>Custom / Not sure yet</option>
                  </select>
                </div>
                <div className="relative">
                  <MessageSquare size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
                  <textarea rows={3} placeholder="Any special requirements?" value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 transition-all resize-none"/>
                </div>
                <button type="submit" disabled={status === 'loading'}
                  className="mt-1 inline-flex items-center justify-center gap-2 py-3.5 text-base font-bold text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-transform hover:-translate-y-0.5"
                  style={{ background: 'linear-gradient(135deg, #1B4FE4, #0A1628)', boxShadow: '0 10px 24px -8px rgba(27,79,228,0.6)' }}>
                  {status === 'loading' ? 'Sending…' : <>Let&apos;s Plan Your Trip <ArrowRight size={17} /></>}
                </button>
                {status === 'error' && (
                  <p className="text-red-500 text-sm text-center">Something went wrong. Please try again.</p>
                )}
              </form>
            )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
