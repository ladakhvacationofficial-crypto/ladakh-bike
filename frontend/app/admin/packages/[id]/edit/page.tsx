'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Trash2, ClipboardList, CalendarDays, Flag } from 'lucide-react'
import { updatePkg } from '@/lib/adminApi'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

const FIELDS = [
  { key: 'title',           label: 'Title',               type: 'text'     },
  { key: 'tagline',         label: 'Tagline',             type: 'text'     },
  { key: 'route',           label: 'Route',               type: 'text'     },
  { key: 'duration',        label: 'Duration (e.g. 6N/7D)', type: 'text'   },
  { key: 'difficulty',      label: 'Difficulty',          type: 'text'     },
  { key: 'maxAltitude',     label: 'Max Altitude',        type: 'text'     },
  { key: 'startPoint',      label: 'Start Point',         type: 'text'     },
  { key: 'endPoint',        label: 'End Point',           type: 'text'     },
  { key: 'originalPrice',   label: 'Original Price (₹)',  type: 'number'   },
  { key: 'discountedPrice', label: 'Discounted Price (₹)',type: 'number'   },
  { key: 'bookingAmount',   label: 'Booking Amount (₹)',  type: 'number'   },
  { key: 'maxGroupSize',    label: 'Max Group Size',      type: 'number'   },
  { key: 'minAge',          label: 'Min Age',             type: 'number'   },
  { key: 'nights',          label: 'Nights',              type: 'number'   },
  { key: 'rating',          label: 'Rating (e.g. 4.9)',   type: 'number'   },
  { key: 'reviewCount',     label: 'Review Count',        type: 'number'   },
  { key: 'description',     label: 'Description',         type: 'textarea' },
]

function DayEditor({ day, index, onChange, onDelete }: {
  day: any; index: number;
  onChange: (i: number, updated: any) => void;
  onDelete: (i: number) => void;
}) {
  const [open, setOpen] = useState(false)

  const upd = (key: string, val: any) => onChange(index, { ...day, [key]: val })

  return (
    <div className="border border-gray-700 rounded-xl overflow-hidden">
      {/* Day header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-gray-800 cursor-pointer"
        onClick={() => setOpen(o => !o)}>
        <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-xs font-bold bg-amber-500">
          D{day.day}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{day.title || 'Untitled Day'}</p>
          <p className="text-gray-400 text-xs mt-0.5">
            {[day.altitude, day.distance].filter(Boolean).join(' · ') || 'No details'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={e => { e.stopPropagation(); onDelete(index) }}
            className="text-red-500 hover:text-red-400 px-2 py-1 rounded-lg hover:bg-red-500/10 transition-colors">
            <Trash2 size={14}/>
          </button>
          <svg className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
      </div>

      {/* Day fields */}
      {open && (
        <div className="px-4 pb-4 pt-3 bg-gray-900 space-y-3 border-t border-gray-700">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-gray-500 mb-1 block">Day #</label>
              <input type="number" value={day.day || index + 1}
                onChange={e => upd('day', Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400"/>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-500 mb-1 block">Meals</label>
              <input value={day.meals || ''}
                onChange={e => upd('meals', e.target.value)}
                placeholder="Breakfast + Dinner"
                className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400"/>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-gray-500 mb-1 block">Day Title</label>
            <input value={day.title || ''}
              onChange={e => upd('title', e.target.value)}
              placeholder="Leh to Nubra via Khardung La"
              className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400"/>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-gray-500 mb-1 block">Altitude</label>
              <input value={day.altitude || ''}
                onChange={e => upd('altitude', e.target.value)}
                placeholder="5602m"
                className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400"/>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-500 mb-1 block">Distance</label>
              <input value={day.distance || ''}
                onChange={e => upd('distance', e.target.value)}
                placeholder="125 km"
                className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400"/>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-gray-500 mb-1 block">Accommodation</label>
            <input value={day.accommodation || ''}
              onChange={e => upd('accommodation', e.target.value)}
              placeholder="Camp Nubra / Hotel Leh"
              className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400"/>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-gray-500 mb-1 block">
              Activities <span className="text-gray-600 font-normal">(one per line)</span>
            </label>
            <textarea
              value={Array.isArray(day.activities) ? day.activities.join('\n') : (day.activities || '')}
              rows={4}
              onChange={e => upd('activities', e.target.value.split('\n').filter((l: string) => l.trim()))}
              placeholder={"Khardung La 5602m summit\nNubra Valley descent\nHunder sand dunes"}
              className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400 resize-none font-mono"/>
          </div>
        </div>
      )}
    </div>
  )
}

export default function EditPackage({ params }: any) {
  const [form,       setForm]       = useState<any>(null)
  const [itinerary,  setItinerary]  = useState<any[]>([])
  const [saving,     setSaving]     = useState(false)
  const [saved,      setSaved]      = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [pkgId,      setPkgId]      = useState<string>('')
  const [activeTab,  setActiveTab]  = useState<'details'|'itinerary'|'flags'>('details')
  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      const resolvedParams = await Promise.resolve(params)
      const id = resolvedParams.id
      setPkgId(id)
      try {
        const res  = await fetch(`${API}/packages`)
        const pkgs = await res.json()
        const pkg  = pkgs.find((p: any) => String(p.id) === String(id))
        if (pkg) {
          setForm(pkg)
          setItinerary(Array.isArray(pkg.itinerary) ? pkg.itinerary : [])
        }
      } catch (e) { console.error(e) }
      setLoading(false)
    }
    load()
  }, [])

  const updDay = (i: number, updated: any) =>
    setItinerary(prev => prev.map((d, idx) => idx === i ? updated : d))

  const deleteDay = (i: number) => {
    if (!confirm('Remove this day?')) return
    setItinerary(prev => prev.filter((_, idx) => idx !== i))
  }

  const addDay = () => {
    const nextDay = itinerary.length + 1
    setItinerary(prev => [...prev, {
      day: nextDay, title: `Day ${nextDay}`, altitude: '', distance: '',
      meals: 'Breakfast + Dinner', accommodation: '', activities: [],
    }])
  }

  const save = async () => {
    setSaving(true)
    try {
      await updatePkg(pkgId, { ...form, itinerary })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch { alert('Save failed — check console') }
    setSaving(false)
  }

  if (loading) return (
    <div className="flex items-center gap-3 p-6 text-gray-400 animate-pulse">
      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
      </svg>
      Loading package...
    </div>
  )

  if (!form) return (
    <div className="p-6 text-center">
      <p className="text-gray-400">Package not found (ID: {pkgId})</p>
      <button onClick={() => router.back()} className="mt-4 text-amber-400 text-sm">← Go back</button>
    </div>
  )

  return (
    <div className="max-w-2xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
        <Link href="/admin/packages" className="hover:text-gray-300 transition-colors">Packages</Link>
        <span>›</span>
        <span className="text-amber-400 font-medium truncate max-w-xs">{form.title}</span>
        <span>›</span>
        <span>Edit</span>
      </div>

      <div className="flex items-start justify-between mb-5 gap-3">
        <div>
          <h2 className="text-white font-bold text-xl">Edit Package</h2>
          <p className="text-gray-400 text-sm mt-1 flex items-center gap-2">
            <span className="text-gray-600 text-xs">ID: {pkgId}</span>
            <span>·</span>
            <Link href={`/packages/${form.slug}`} target="_blank"
              className="text-blue-400 hover:text-blue-300 transition-colors text-xs">
              {form.slug} ↗
            </Link>
          </p>
        </div>
        <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-white transition-colors flex-shrink-0">
          ← Back
        </button>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 bg-gray-800 rounded-xl p-1 mb-5">
        {[
          { id: 'details',   Icon: ClipboardList, label: 'Details'   },
          { id: 'itinerary', Icon: CalendarDays,  label: `Itinerary (${itinerary.length} days)` },
          { id: 'flags',     Icon: Flag,          label: 'Flags'     },
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id as any)}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap inline-flex items-center justify-center gap-1.5
              ${activeTab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-white'}`}>
            <t.Icon size={13}/> {t.label}
          </button>
        ))}
      </div>

      {/* DETAILS TAB */}
      {activeTab === 'details' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label className="text-xs font-semibold text-gray-400 mb-1.5 block">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea value={form[f.key] || ''} rows={4}
                  onChange={e => setForm((p: any) => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-400 resize-none"/>
              ) : (
                <input value={form[f.key] ?? ''} type={f.type}
                  onChange={e => setForm((p: any) => ({
                    ...p, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value
                  }))}
                  className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-400"/>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ITINERARY TAB */}
      {activeTab === 'itinerary' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">{itinerary.length} days · Click a day to expand and edit</p>
            <button onClick={addDay}
              className="text-xs font-bold text-black px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 transition-colors">
              + Add Day
            </button>
          </div>
          {itinerary.length === 0 && (
            <div className="text-center py-10 border border-dashed border-gray-700 rounded-xl">
              <p className="text-gray-500 text-sm mb-3">No itinerary days yet</p>
              <button onClick={addDay} className="text-xs font-bold text-amber-400 hover:text-amber-300">
                + Add first day
              </button>
            </div>
          )}
          {itinerary.map((day, i) => (
            <DayEditor key={i} day={day} index={i} onChange={updDay} onDelete={deleteDay}/>
          ))}
          {itinerary.length > 0 && (
            <button onClick={addDay}
              className="w-full py-3 border border-dashed border-gray-700 rounded-xl text-xs text-gray-500 hover:text-amber-400 hover:border-amber-500/50 transition-colors">
              + Add Day {itinerary.length + 1}
            </button>
          )}
        </div>
      )}

      {/* FLAGS TAB */}
      {activeTab === 'flags' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <div className="grid grid-cols-2 gap-5">
            {[
              { key: 'isBestSeller', label: 'Best Seller'      },
              { key: 'isFeatured',   label: 'Featured'         },
              { key: 'isGroupTour',  label: 'Group Tour'       },
              { key: 'isActive',     label: 'Active (visible)' },
            ].map(flag => (
              <label key={flag.key}
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => setForm((p: any) => ({ ...p, [flag.key]: !p[flag.key] }))}>
                <div className={`w-11 h-6 rounded-full transition-all duration-200 relative flex-shrink-0
                  ${form[flag.key] ? 'bg-amber-400' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-transform duration-200
                    ${form[flag.key] ? 'translate-x-5' : 'translate-x-0.5'}`}/>
                </div>
                <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{flag.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Save bar — always visible */}
      <div className="mt-5 flex items-center gap-3 flex-wrap bg-gray-900 border border-gray-800 rounded-2xl px-5 py-4">
        <button onClick={save} disabled={saving}
          className="px-6 py-2.5 rounded-xl font-bold text-sm text-black bg-amber-400 hover:bg-amber-300 disabled:opacity-50 transition-colors flex items-center gap-2">
          {saving && (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
          )}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        {saved && (
          <span className="text-green-400 text-sm font-medium flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            Saved successfully!
          </span>
        )}
        <Link href={`/packages/${form.slug}`} target="_blank"
          className="ml-auto text-sm text-blue-400 hover:text-blue-300 transition-colors">
          Preview live page →
        </Link>
      </div>
    </div>
  )
}
