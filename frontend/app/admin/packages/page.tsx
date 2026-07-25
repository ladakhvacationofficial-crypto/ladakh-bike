'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Star, Bookmark, CalendarDays, Wallet, Users, Camera, Pencil, Eye, Trash2, Search, Plus } from 'lucide-react'
import { getPackages, deletePkg, uploadImage, updatePkg } from '@/lib/adminApi'

const STATIC = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace(/\/api\/?$/, '')

export default function AdminPackages() {
  const [packages,  setPackages]  = useState<any[]>([])
  const [loading,   setLoading]   = useState(true)
  const [uploading, setUploading] = useState<any>(null)
  const [search,    setSearch]    = useState('')

  useEffect(() => {
    getPackages().then(d => { if (d) setPackages(d); setLoading(false) })
  }, [])

  const remove = async (id: any, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    await deletePkg(id)
    setPackages(p => p.filter(x => x.id !== id))
  }

  const handleCover = async (id: any, file: File) => {
    setUploading(id)
    try {
      const res = await uploadImage(file)
      // Persist an absolute URL — a relative /uploads path resolves against the
      // frontend origin (3000) and renders broken.
      const url = res?.fullUrl || (res?.url ? `${STATIC}${res.url}` : null)
      if (url) {
        await updatePkg(id, { coverImage: url })
        setPackages(p => p.map(x => x.id === id ? { ...x, coverImage: url } : x))
      }
    } finally { setUploading(null) }
  }

  const toggleFlag = async (id: any, field: string, val: boolean) => {
    await updatePkg(id, { [field]: val })
    setPackages(p => p.map(x => x.id === id ? { ...x, [field]: val } : x))
  }

  const filtered = packages.filter(p =>
    !search || p.title.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="text-slate-400 animate-pulse p-6">Loading…</div>

  const card = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' }

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-white font-bold text-xl">{packages.length} Packages</h2>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search…"
              className="text-white text-sm rounded-xl pl-9 pr-3 py-2 focus:outline-none placeholder-slate-500 w-44"
              style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}
              onFocus={e => e.currentTarget.style.borderColor = '#E8A33D'}
              onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
          </div>
          <Link href="/admin/packages/new"
            className="inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-xl transition-colors whitespace-nowrap"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            <Plus size={16} strokeWidth={2.4} /> New Package
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(pkg => (
          <div key={pkg.id} className="rounded-2xl overflow-hidden transition-colors" style={card}
            onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}>
            <div className="flex items-center gap-4 p-4">
              <label className="relative w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer group" style={{ background: 'linear-gradient(160deg,#0d1b2a,#1e3a5f)' }}>
                {pkg.coverImage && <img src={pkg.coverImage} alt="" className="w-full h-full object-cover"/>}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-0.5 text-white">
                  <Camera size={16} />
                  <span className="text-[10px]">{uploading === pkg.id ? '…' : 'Upload'}</span>
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleCover(pkg.id, e.target.files[0])}/>
              </label>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <h3 className="text-white font-semibold text-sm">{pkg.title}</h3>
                  {pkg.isBestSeller && <span className="inline-flex items-center gap-1 text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full"><Star size={9} fill="currentColor" strokeWidth={0}/> Best Seller</span>}
                  {pkg.isFeatured  && <span className="inline-flex items-center gap-1 text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full"><Bookmark size={9} fill="currentColor" strokeWidth={0}/> Featured</span>}
                </div>
                <div className="flex items-center gap-3.5 text-xs text-slate-400 flex-wrap">
                  <span className="inline-flex items-center gap-1"><CalendarDays size={12}/> {pkg.duration}</span>
                  <span className="inline-flex items-center gap-1"><Wallet size={12}/> ₹{pkg.discountedPrice?.toLocaleString('en-IN')}</span>
                  <span className="inline-flex items-center gap-1"><Star size={12}/> {pkg.rating}</span>
                  <span className="inline-flex items-center gap-1"><Users size={12}/> Max {pkg.maxGroupSize}</span>
                </div>
                <div className="flex items-center gap-2 mt-2.5">
                  <button onClick={() => toggleFlag(pkg.id, 'isBestSeller', !pkg.isBestSeller)}
                    className={`text-[10px] px-2 py-0.5 rounded-full border transition-colors ${pkg.isBestSeller ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'border-slate-700 text-slate-500 hover:text-amber-400'}`}>
                    Best Seller
                  </button>
                  <button onClick={() => toggleFlag(pkg.id, 'isFeatured', !pkg.isFeatured)}
                    className={`text-[10px] px-2 py-0.5 rounded-full border transition-colors ${pkg.isFeatured ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'border-slate-700 text-slate-500 hover:text-blue-400'}`}>
                    Featured
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2 flex-shrink-0">
                <Link href={`/admin/packages/${pkg.id}/edit`} className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 px-3 py-1.5 rounded-lg border border-amber-500/30 hover:border-amber-500/60 transition-colors">
                  <Pencil size={13}/> Edit
                </Link>
                <Link href={`/packages/${pkg.slug}`} target="_blank" className="inline-flex items-center justify-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 px-3 py-1.5 rounded-lg border border-blue-500/25 hover:border-blue-500/50 transition-colors">
                  <Eye size={13}/> View
                </Link>
                <button onClick={() => remove(pkg.id, pkg.title)} className="inline-flex items-center justify-center gap-1.5 text-xs text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg border border-red-500/25 hover:border-red-500/50 transition-colors">
                  <Trash2 size={13}/> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
