'use client'
import { useState, useEffect } from 'react'
import { CreditCard, BarChart3, Share2, MessageSquare, Check, X, Eye, EyeOff, Lock } from 'lucide-react'
import { getIntegrations, saveIntegrations } from '@/lib/adminApi'

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const inputStyle = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const

// [key, label, secret?]
type F = [string, string, boolean?]
const GROUPS: { title: string; Icon: any; note: string; fields: F[] }[] = [
  { title: 'Payments', Icon: CreditCard, note: 'Used to accept booking deposits online.', fields: [
    ['razorpay_key_id', 'Razorpay Key ID'],
    ['razorpay_key_secret', 'Razorpay Key Secret', true],
    ['stripe_publishable_key', 'Stripe Publishable Key'],
    ['stripe_secret_key', 'Stripe Secret Key', true],
  ]},
  { title: 'Analytics', Icon: BarChart3, note: 'Track visitors and conversions.', fields: [
    ['ga_measurement_id', 'Google Analytics ID (G-XXXX)'],
    ['gtm_id', 'Google Tag Manager ID (GTM-XXXX)'],
    ['meta_pixel_id', 'Meta Pixel ID'],
  ]},
  { title: 'Social', Icon: Share2, note: 'Links shown in the footer & share cards.', fields: [
    ['instagram_url', 'Instagram URL'],
    ['facebook_url', 'Facebook URL'],
    ['youtube_url', 'YouTube URL'],
    ['whatsapp_number', 'WhatsApp Number (e.g. 919419999876)'],
  ]},
  { title: 'Messaging', Icon: MessageSquare, note: 'Automated SMS / email to leads.', fields: [
    ['twilio_account_sid', 'Twilio Account SID'],
    ['twilio_auth_token', 'Twilio Auth Token', true],
    ['sendgrid_api_key', 'SendGrid API Key', true],
  ]},
]

export default function AdminIntegrations() {
  const [vals, setVals] = useState<Record<string, string>>({})
  const [show, setShow] = useState<Record<string, boolean>>({})
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { getIntegrations().then(d => { if (d) setVals(d) }) }, [])
  const notify = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000) }

  const save = async () => {
    setSaving(true)
    const r = await saveIntegrations(vals)
    setSaving(false)
    notify(r ? 'Integrations saved' : 'Save failed', !!r)
  }

  return (
    <div className="max-w-3xl space-y-5">
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-white text-sm px-5 py-3 rounded-xl shadow-xl flex items-center gap-2" style={{ background: toast.ok ? '#15803d' : '#b91c1c' }}>
          {toast.ok ? <Check size={16}/> : <X size={16}/>} {toast.msg}
        </div>
      )}
      <div>
        <h2 className="text-white font-bold text-xl">Integrations &amp; API Keys</h2>
        <p className="text-slate-400 text-sm mt-1">Connect payment gateways, analytics, social and messaging services.</p>
      </div>

      <div className="rounded-xl px-4 py-3 text-xs text-amber-300 flex items-start gap-2" style={{ background: 'rgba(232,163,61,0.08)', border: '1px solid rgba(232,163,61,0.2)' }}>
        <Lock size={14} className="mt-0.5 flex-shrink-0" />
        Secret keys are stored server-side. Only ever paste keys you own; treat this page like a password vault.
      </div>

      {GROUPS.map(g => (
        <div key={g.title} className="rounded-2xl p-5 space-y-4" style={PANEL}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(232,163,61,0.12)' }}>
              <g.Icon size={18} color="#E8A33D" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">{g.title}</p>
              <p className="text-[11px] text-slate-500">{g.note}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {g.fields.map(([key, label, secret]) => (
              <label key={key} className="block">
                <span className="text-xs font-semibold text-slate-400 mb-1 block">{label}</span>
                <div className="relative">
                  <input
                    type={secret && !show[key] ? 'password' : 'text'}
                    value={vals[key] || ''}
                    onChange={e => setVals(v => ({ ...v, [key]: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 pr-10 text-white text-sm placeholder-slate-500 focus:outline-none"
                    style={inputStyle} placeholder="—" />
                  {secret && (
                    <button type="button" onClick={() => setShow(s => ({ ...s, [key]: !s[key] }))}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                      {show[key] ? <EyeOff size={15}/> : <Eye size={15}/>}
                    </button>
                  )}
                </div>
              </label>
            ))}
          </div>
        </div>
      ))}

      <button onClick={save} disabled={saving}
        className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
        <Check size={16}/> {saving ? 'Saving…' : 'Save Integrations'}
      </button>
    </div>
  )
}
