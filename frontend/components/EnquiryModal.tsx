'use client'
import { useState } from 'react'
import { SITE } from '@/lib/siteData'

const BLUE = '#1469FF'
const API  = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

interface Props {
  open: boolean
  onClose: () => void
  packageTitle?: string
  packageId?: string | number
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const nextMonths = Array.from({ length: 6 }, (_, i) => {
  const d = new Date()
  d.setMonth(d.getMonth() + i + 1)
  return { value: d.toISOString().slice(0,7), label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}` }
})

export default function EnquiryModal({ open, onClose, packageTitle, packageId }: Props) {
  const [form, setForm] = useState({ name: '', phone: '', travelMonth: '', groupSize: '2', message: '' })
  const [step, setStep] = useState<'form'|'success'>('form')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.name || !form.phone) return
    setLoading(true)
    try {
      await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          travelDate: form.travelMonth,
          groupSize: parseInt(form.groupSize),
          message: form.message,
          packageId: packageId || null,
          source: 'website',
          status: 'pending',
        }),
      })
    } catch {}

    const waText = encodeURIComponent(
      `Hi! I'm interested in ${packageTitle || 'a Ladakh bike trip'}.\n` +
      `Name: ${form.name}\nPhone: ${form.phone}\n` +
      `Travel: ${form.travelMonth || 'Flexible'}\nGroup size: ${form.groupSize}\n` +
      (form.message ? `Note: ${form.message}` : '')
    )
    window.open(`https://wa.me/${SITE.whatsapp}?text=${waText}`, '_blank')
    setStep('success')
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center p-0 lg:p-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative bg-white w-full lg:max-w-md rounded-t-3xl lg:rounded-3xl shadow-2xl z-10 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: '#25D366' }}>
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Quick Enquiry</p>
              <p className="text-xs text-gray-500">Reply within 15 mins</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {step === 'form' ? (
          <div className="px-5 py-5 space-y-4">
            {packageTitle && (
              <div className="bg-blue-50 rounded-xl px-4 py-3 text-sm">
                <span className="text-gray-500">Enquiring about: </span>
                <span className="font-semibold text-blue-700">{packageTitle}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Your Name *</label>
                <input value={form.name} onChange={e => update('name', e.target.value)}
                  placeholder="Rahul Kumar"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400"/>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Phone Number *</label>
                <input value={form.phone} onChange={e => update('phone', e.target.value)}
                  placeholder="+91 98765 43210" type="tel"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400"/>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Travel Month</label>
                <select value={form.travelMonth} onChange={e => update('travelMonth', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-blue-400 bg-white">
                  <option value="">Flexible</option>
                  {nextMonths.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Group Size</label>
                <select value={form.groupSize} onChange={e => update('groupSize', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {['1','2','3','4','5','6','7','8+'].map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Message (optional)</label>
                <textarea value={form.message} onChange={e => update('message', e.target.value)}
                  placeholder="Any specific requirements, experience level, bike preference..."
                  rows={2}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 resize-none"/>
              </div>
            </div>
            <button onClick={submit} disabled={loading || !form.name || !form.phone}
              className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity hover:opacity-90"
              style={{ background: '#25D366' }}>
              {loading ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              )}
              Send Enquiry on WhatsApp
            </button>
            <p className="text-[11px] text-center text-gray-400">Your info is only used to contact you · No spam</p>
          </div>
        ) : (
          <div className="px-5 py-8 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: '#25D366' }}>
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Enquiry Sent!</h3>
            <p className="text-sm text-gray-500 mb-5">WhatsApp opened with your details. Our team will reply within 15 minutes.</p>
            <button onClick={onClose}
              className="text-sm font-semibold text-white px-6 py-3 rounded-xl"
              style={{ background: BLUE }}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
