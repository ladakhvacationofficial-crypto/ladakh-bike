'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check } from 'lucide-react'
import { createPkg, getCategories } from '@/lib/adminApi'

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const inputCls = 'w-full rounded-xl px-3.5 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none'
const inputStyle = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const

// [key, label, type, required]
const FIELDS: [string, string, string, boolean?][] = [
  ['tagline', 'Tagline', 'text'],
  ['route', 'Route', 'text', true],
  ['duration', 'Duration (e.g. 6N/7D)', 'text', true],
  ['nights', 'Nights', 'number'],
  ['difficulty', 'Difficulty', 'text'],
  ['maxAltitude', 'Max Altitude', 'text'],
  ['startPoint', 'Start Point', 'text'],
  ['endPoint', 'End Point', 'text'],
  ['originalPrice', 'Original Price (₹)', 'number', true],
  ['discountedPrice', 'Discounted Price (₹)', 'number', true],
  ['bookingAmount', 'Booking Amount (₹)', 'number'],
  ['maxGroupSize', 'Max Group Size', 'number'],
  ['minAge', 'Min Age', 'number'],
]
const NUM_KEYS = new Set(['nights', 'originalPrice', 'discountedPrice', 'bookingAmount', 'maxGroupSize', 'minAge'])

export default function NewPackage() {
  const router = useRouter()
  const [cats, setCats] = useState<any[]>([])
  const [form, setForm] = useState<any>({
    title: '', slug: '', categoryId: '', isGroupTour: true, isBestSeller: false, isFeatured: false,
  })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => { getCategories().then(d => { if (d) setCats(d) }) }, [])

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  const save = async () => {
    setErr('')
    if (!form.title || !form.route || !form.duration || !form.categoryId || !form.originalPrice || !form.discountedPrice) {
      return setErr('Title, category, route, duration and both prices are required.')
    }
    const payload: any = { ...form, slug: form.slug || slugify(form.title), categoryId: Number(form.categoryId) }
    for (const k of NUM_KEYS) if (payload[k] !== undefined && payload[k] !== '') payload[k] = Number(payload[k])
    setSaving(true)
    const created = await createPkg(payload)
    setSaving(false)
    if (created?.id) router.push(`/admin/packages/${created.id}/edit`)
    else setErr('Could not create package. Check the fields and try again.')
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/admin/packages" className="text-slate-400 hover:text-white"><ArrowLeft size={18}/></Link>
        <div>
          <h2 className="text-white font-bold text-xl">New Package</h2>
          <p className="text-slate-400 text-sm">Create the trip, then add itinerary & photos on the next screen.</p>
        </div>
      </div>

      {err && <p className="text-red-400 text-sm bg-red-400/10 px-4 py-2.5 rounded-xl">{err}</p>}

      <div className="rounded-2xl p-5 space-y-4" style={{ background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' }}>
        <label className="block">
          <span className="text-xs font-semibold text-slate-400 mb-1 block">Title *</span>
          <input className={inputCls} style={inputStyle} value={form.title}
            onChange={e => setForm((p: any) => ({ ...p, title: e.target.value, slug: p.slug || slugify(e.target.value) }))}
            placeholder="Leh Ladakh Bike Trip from Srinagar"/>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-400 mb-1 block">Slug</span>
            <input className={inputCls} style={inputStyle} value={form.slug} onChange={e => set('slug', e.target.value)}/>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-400 mb-1 block">Category *</span>
            <select className={inputCls} style={inputStyle} value={form.categoryId} onChange={e => set('categoryId', e.target.value)}>
              <option value="">Select…</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map(([key, label, type, req]) => (
            <label key={key} className="block">
              <span className="text-xs font-semibold text-slate-400 mb-1 block">{label}{req ? ' *' : ''}</span>
              <input type={type} className={inputCls} style={inputStyle} value={form[key] ?? ''} onChange={e => set(key, e.target.value)}/>
            </label>
          ))}
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-slate-400 mb-1 block">Description</span>
          <textarea rows={4} className={inputCls} style={inputStyle} value={form.description ?? ''} onChange={e => set('description', e.target.value)}/>
        </label>

        <div className="flex flex-wrap gap-4">
          {[['isGroupTour','Group Tour'],['isBestSeller','Best Seller'],['isFeatured','Featured']].map(([k,l]) => (
            <label key={k} className="flex items-center gap-2 cursor-pointer" onClick={() => set(k, !form[k])}>
              <div className={`w-11 h-6 rounded-full relative transition-all ${form[k] ? 'bg-amber-400' : 'bg-slate-700'}`}>
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${form[k] ? 'translate-x-5' : 'translate-x-0.5'}`}/>
              </div>
              <span className="text-sm text-slate-300">{l}</span>
            </label>
          ))}
        </div>

        <button onClick={save} disabled={saving}
          className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50"
          style={{ background: '#E8A33D', color: '#0A0E1A' }}>
          <Check size={16}/> {saving ? 'Creating…' : 'Create Package'}
        </button>
      </div>
    </div>
  )
}
