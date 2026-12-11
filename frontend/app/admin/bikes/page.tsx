'use client'
import { useState, useEffect, useRef } from 'react'
import {
  Bike as BikeIcon, Plus, Trash2, Check, X, UploadCloud, ImageIcon, ExternalLink,
  ChevronDown, Star,
} from 'lucide-react'
import { getBikesAdmin, createBike, updateBike, deleteBike } from '@/lib/adminApi'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
// Uploads are served off the API origin, not /api — a bare /uploads path would
// resolve against the frontend origin and render broken.
const STATIC = API.replace(/\/api\/?$/, '')
const PANEL ={ background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const inp = 'w-full rounded-lg px-3 py-2 text-white text-xs focus:outline-none'
const inpS = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const

const CATS = ['adventure', 'premium', 'cruiser', 'lightweight']
const CAT_COL: Record<string, string> = {
  adventure: '#E8A33D', premium: '#a78bfa', cruiser: '#1BA8B5', lightweight: '#22c55e',
}
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const EMPTY = {
  name: '', slug: '', brand: '', category: 'adventure',
  engineCc: '', power: '', torque: '', weightKg: '', seatHeightMm: '',
  groundClearance: '', fuelTankL: '', mileage: '',
  pricePerDay: '', upgradePrice: 0, isIncluded: false,
  bestFor: '', description: '', features: [] as string[], image: '',
  rating: 4.7, isAvailable: true, sortOrder: 0,
}

// Numbers must go to Prisma as numbers, not form strings.
const NUM = ['engineCc', 'weightKg', 'seatHeightMm', 'groundClearance', 'pricePerDay', 'upgradePrice', 'sortOrder']
const FLOAT = ['fuelTankL', 'rating']
function normalise(b: any) {
  const out: any = { ...b }
  for (const k of NUM) out[k] = out[k] === '' || out[k] == null ? null : Number(out[k])
  for (const k of FLOAT) out[k] = out[k] === '' || out[k] == null ? null : parseFloat(out[k])
  out.upgradePrice = Number(out.upgradePrice) || 0
  out.sortOrder = Number(out.sortOrder) || 0
  out.features = Array.isArray(out.features) ? out.features.filter(Boolean) : []
  delete out.createdAt
  return out
}

export default function AdminBikes() {
  const [bikes, setBikes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const notify = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000) }
  const load = () => { setLoading(true); getBikesAdmin().then((d) => d && setBikes(d)).finally(() => setLoading(false)) }
  useEffect(load, [])

  const upload = async (file: File) => {
    const token = localStorage.getItem('admin_token') || ''
    const form = new FormData()
    form.append('file', file)
    setUploading(true)
    try {
      const res = await fetch(`${API}/upload/image`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const d = await res.json()
      setEditing((e: any) => ({ ...e, image: d.fullUrl || (d.url ? `${STATIC}${d.url}` : null) }))
      notify('Photo uploaded — remember to save')
    } catch (e: any) { notify(`Upload failed: ${e.message}`, false) }
    setUploading(false)
  }

  const save = async () => {
    if (!editing.name || !editing.brand) return notify('Name and brand are required', false)
    const payload = normalise({ ...editing, slug: editing.slug || slugify(`${editing.brand}-${editing.name}`) })
    setBusy(true)
    const r = editing.id ? await updateBike(editing.id, payload) : await createBike(payload)
    setBusy(false)
    if (!r) return notify('Save failed', false)
    setEditing(null); load(); notify(`${r.name} saved`)
  }

  const remove = async (b: any) => {
    if (!confirm(`Delete ${b.brand} ${b.name}? This removes it from the site.`)) return
    await deleteBike(b.id); load(); notify('Bike deleted')
  }

  const toggle = async (b: any) => {
    const r = await updateBike(b.id, normalise({ ...b, isAvailable: !b.isAvailable }))
    if (r) setBikes((bs) => bs.map((x) => (x.id === b.id ? r : x)))
  }

  const setF = (k: string, v: any) => setEditing((e: any) => ({ ...e, [k]: v }))

  const priceLabel = (b: any) =>
    b.isIncluded ? 'Included'
      : b.upgradePrice > 0 ? `+₹${b.upgradePrice.toLocaleString('en-IN')}/trip`
      : b.pricePerDay ? `₹${b.pricePerDay.toLocaleString('en-IN')}/day` : '—'

  return (
    <div className="space-y-5 max-w-5xl">
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-white text-sm px-5 py-3 rounded-xl shadow-xl flex items-center gap-2"
          style={{ background: toast.ok ? '#15803d' : '#b91c1c' }}>
          {toast.ok ? <Check size={16} /> : <X size={16} />} {toast.msg}
        </div>
      )}

      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-xl">Bikes</h2>
          <p className="text-slate-400 text-sm mt-0.5">The rental fleet shown on the public Our Bikes page.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/bikes" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-2 rounded-lg" style={{ background: '#1c2436' }}>
            View page <ExternalLink size={12} />
          </a>
          {!editing && (
            <button onClick={() => setEditing({ ...EMPTY })}
              className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
              <Plus size={16} /> Add bike
            </button>
          )}
        </div>
      </div>

      {/* ── EDITOR ── */}
      {editing && (
        <div className="rounded-2xl p-5 space-y-4" style={PANEL}>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = '' }} />

          <div className="flex items-center justify-between">
            <h3 className="text-white font-semibold">{editing.id ? `Edit ${editing.name}` : 'New bike'}</h3>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white text-sm">Cancel</button>
          </div>

          {/* Photo */}
          <div className="flex gap-4 items-start">
            <div className="w-44 h-28 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
              style={{ background: `linear-gradient(140deg, ${CAT_COL[editing.category]}22, #0A1628)` }}>
              {editing.image
                ? <img src={editing.image} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as any).style.display = 'none' }} />
                : <div className="text-slate-600 flex flex-col items-center"><ImageIcon size={20} /><span className="text-[10px] mt-1">No photo</span></div>}
            </div>
            <div className="flex-1 space-y-2">
              <button onClick={() => fileRef.current?.click()} disabled={uploading}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white px-3 py-2 rounded-lg disabled:opacity-50" style={{ background: '#1c2436' }}>
                <UploadCloud size={14} /> {uploading ? 'Uploading…' : editing.image ? 'Replace photo' : 'Upload photo'}
              </button>
              {editing.image && (
                <button onClick={() => setF('image', '')} className="text-xs text-red-400 hover:text-red-300 ml-2">Remove</button>
              )}
              <p className="text-[11px] text-slate-500">Landscape shot of the actual bike, roughly 1200×800.</p>
            </div>
          </div>

          {/* Identity */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block"><span className="text-[11px] font-semibold text-slate-400 mb-1 block">Brand *</span>
              <input className={inp} style={inpS} value={editing.brand} onChange={(e) => setF('brand', e.target.value)} placeholder="Royal Enfield" /></label>
            <label className="block"><span className="text-[11px] font-semibold text-slate-400 mb-1 block">Model *</span>
              <input className={inp} style={inpS} value={editing.name} onChange={(e) => setF('name', e.target.value)} placeholder="Himalayan 450" /></label>
            <label className="block"><span className="text-[11px] font-semibold text-slate-400 mb-1 block">Category</span>
              <select className={inp} style={inpS} value={editing.category} onChange={(e) => setF('category', e.target.value)}>
                {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select></label>
            <label className="block"><span className="text-[11px] font-semibold text-slate-400 mb-1 block">Sort order</span>
              <input type="number" className={inp} style={inpS} value={editing.sortOrder} onChange={(e) => setF('sortOrder', e.target.value)} /></label>
          </div>

          {/* Specs */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 mb-2">Specifications</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {([['engineCc', 'Engine (cc)'], ['power', 'Power'], ['torque', 'Torque'], ['weightKg', 'Weight (kg)'],
                 ['seatHeightMm', 'Seat height (mm)'], ['groundClearance', 'Clearance (mm)'], ['fuelTankL', 'Tank (L)'], ['mileage', 'Mileage']] as const).map(([k, l]) => (
                <label key={k} className="block">
                  <span className="text-[10px] text-slate-500 mb-1 block">{l}</span>
                  <input className={inp} style={inpS} value={(editing as any)[k] ?? ''} onChange={(e) => setF(k, e.target.value)} />
                </label>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 mb-2">Pricing</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
              <label className="block"><span className="text-[10px] text-slate-500 mb-1 block">Rate per day (₹)</span>
                <input type="number" className={inp} style={inpS} value={editing.pricePerDay ?? ''} onChange={(e) => setF('pricePerDay', e.target.value)} /></label>
              <label className="block"><span className="text-[10px] text-slate-500 mb-1 block">Upgrade on package (₹)</span>
                <input type="number" className={inp} style={inpS} value={editing.upgradePrice ?? 0} onChange={(e) => setF('upgradePrice', e.target.value)} /></label>
              <label className="block"><span className="text-[10px] text-slate-500 mb-1 block">Rating</span>
                <input type="number" step="0.1" className={inp} style={inpS} value={editing.rating ?? ''} onChange={(e) => setF('rating', e.target.value)} /></label>
              <label className="flex items-center gap-2 cursor-pointer pb-2" onClick={() => setF('isIncluded', !editing.isIncluded)}>
                <div className={`w-9 h-5 rounded-full relative transition-all ${editing.isIncluded ? 'bg-green-500' : 'bg-slate-700'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${editing.isIncluded ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-xs text-slate-300">Included free</span>
              </label>
            </div>
          </div>

          {/* Copy */}
          <label className="block"><span className="text-[11px] font-semibold text-slate-400 mb-1 block">Best for (one line)</span>
            <input className={inp} style={inpS} value={editing.bestFor || ''} onChange={(e) => setF('bestFor', e.target.value)} /></label>
          <label className="block"><span className="text-[11px] font-semibold text-slate-400 mb-1 block">Description</span>
            <textarea rows={4} className={inp} style={inpS} value={editing.description || ''} onChange={(e) => setF('description', e.target.value)} /></label>
          <label className="block"><span className="text-[11px] font-semibold text-slate-400 mb-1 block">Features (one per line)</span>
            <textarea rows={4} className={inp} style={inpS}
              value={(editing.features || []).join('\n')}
              onChange={(e) => setF('features', e.target.value.split('\n'))} /></label>

          <button onClick={save} disabled={busy}
            className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            <Check size={16} /> {busy ? 'Saving…' : 'Save bike'}
          </button>
        </div>
      )}

      {/* ── LIST ── */}
      {!editing && (
        loading ? <div className="text-slate-400 animate-pulse text-sm py-8">Loading fleet…</div>
        : bikes.length === 0 ? (
          <div className="rounded-2xl p-12 text-center" style={PANEL}>
            <BikeIcon size={34} className="mx-auto mb-3 text-slate-600" />
            <p className="text-white font-semibold mb-1">No bikes yet</p>
            <p className="text-slate-400 text-sm">Add your first bike to populate the public fleet page.</p>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden" style={PANEL}>
            {bikes.map((b) => (
              <div key={b.id} style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center"
                    style={{ background: `linear-gradient(140deg, ${CAT_COL[b.category]}22, #0A1628)` }}>
                    {b.image
                      ? <img src={b.image} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as any).style.display = 'none' }} />
                      : <ImageIcon size={16} className="text-slate-600" />}
                  </div>

                  <button onClick={() => setOpen(open === b.id ? null : b.id)} className="flex-1 min-w-0 text-left">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-white truncate">{b.brand} {b.name}</p>
                      {b.isIncluded && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-400">INCLUDED</span>}
                      {!b.isAvailable && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-700 text-slate-300">HIDDEN</span>}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {b.engineCc ? `${b.engineCc}cc` : '—'} · {b.power || '—'} · <span className="text-slate-400">{priceLabel(b)}</span>
                      {b.rating ? <span className="ml-2 inline-flex items-center gap-0.5"><Star size={9} className="fill-current" color="#E8A33D" />{b.rating}</span> : null}
                    </p>
                  </button>

                  <span className="text-[9px] font-bold px-2 py-1 rounded-full capitalize flex-shrink-0"
                    style={{ background: `${CAT_COL[b.category]}1f`, color: CAT_COL[b.category] }}>{b.category}</span>

                  <label className="flex items-center cursor-pointer flex-shrink-0" onClick={() => toggle(b)} title={b.isAvailable ? 'Visible on site' : 'Hidden from site'}>
                    <div className={`w-9 h-5 rounded-full relative transition-all ${b.isAvailable ? 'bg-green-500' : 'bg-slate-700'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${b.isAvailable ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </div>
                  </label>

                  <button onClick={() => setEditing({ ...b, features: b.features || [] })}
                    className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-white/5 flex-shrink-0">Edit</button>
                  <button onClick={() => remove(b)} className="text-red-400 hover:text-red-300 p-1.5 flex-shrink-0"><Trash2 size={14} /></button>
                  <ChevronDown size={15} className={`text-slate-600 transition-transform flex-shrink-0 ${open === b.id ? 'rotate-180' : ''}`} />
                </div>

                {open === b.id && (
                  <div className="px-4 pb-4 pl-28 space-y-2">
                    {b.bestFor && <p className="text-xs text-amber-400/80">{b.bestFor}</p>}
                    {b.description && <p className="text-xs text-slate-400 leading-relaxed">{b.description}</p>}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {([['Torque', b.torque], ['Weight', b.weightKg && `${b.weightKg} kg`], ['Seat', b.seatHeightMm && `${b.seatHeightMm} mm`],
                         ['Clearance', b.groundClearance && `${b.groundClearance} mm`], ['Tank', b.fuelTankL && `${b.fuelTankL} L`], ['Mileage', b.mileage]] as const)
                        .filter(([, v]) => v).map(([l, v]) => (
                        <div key={l} className="rounded-lg px-2.5 py-1.5" style={{ background: 'rgba(255,255,255,0.03)' }}>
                          <div className="text-[9px] text-slate-500">{l}</div>
                          <div className="text-[11px] text-slate-200">{v}</div>
                        </div>
                      ))}
                    </div>
                    {b.features?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {b.features.map((f: string, i: number) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-full text-slate-400" style={{ background: 'rgba(255,255,255,0.04)' }}>{f}</span>
                        ))}
                      </div>
                    )}
                    <a href={`/bikes/${b.slug}`} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline">
                      /bikes/{b.slug} <ExternalLink size={10} />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}
