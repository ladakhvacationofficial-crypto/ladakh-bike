'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { Camera, PanelTop, Images, UploadCloud, Trash2, ExternalLink, X, Check, ImageIcon, Plus, Pencil, GalleryHorizontalEnd } from 'lucide-react'
import { getPackages, updatePkg, getCategories, updateCategory, getBanners, createBanner, updateBanner, deleteBanner, getGallery, createGallery, updateGallery, deleteGallery, getBikesAdmin, updateBike } from '@/lib/adminApi'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
const STATIC = API.replace(/\/api\/?$/, '')

// Names rendered as circles on the homepage (CategoryCircles.tsx matches by name)
const HOMEPAGE_CIRCLES = ['Umling La', 'Ladakh', 'Zanskar', 'Spiti', 'Treks', 'Nubra', 'Pangong', 'Biking', 'All Girls']

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' }
const IMG_FALLBACK = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><rect fill="%23131A2A" width="200" height="120"/><text fill="%236B7280" font-size="12" x="50%" y="50%" text-anchor="middle" dy=".3em">Image not loading</text></svg>'

type Tab = 'cover' | 'banner' | 'gallery'

const EMPTY_BANNER = { id: null, title: '', subtitle: '', tag: '', price: '', ctaText: 'Explore Packages', ctaHref: '/packages', image: '', gradient: 'linear-gradient(135deg, #0A1628 0%, #1B3A8C 100%)', sortOrder: 0, isActive: true }

export default function AdminUploads() {
  const [section,   setSection]   = useState<'packages'|'categories'|'banners'|'gallery'|'bikes'>('packages')
  const [bikes,     setBikes]     = useState<any[]>([])
  const [bikeBusy,  setBikeBusy]  = useState<number|null>(null)
  const bikeRef = useRef<HTMLInputElement>(null)
  const bikeTarget = useRef<any>(null)
  const [packages,  setPackages]  = useState<any[]>([])
  const [cats,      setCats]      = useState<any[]>([])
  const [banners,   setBanners]   = useState<any[]>([])
  const [bnEdit,    setBnEdit]    = useState<any>(null)
  const [bnBusy,    setBnBusy]    = useState(false)
  const bnImgRef = useRef<HTMLInputElement>(null)
  const [gallery,  setGallery]    = useState<any[]>([])
  const [gBusy,    setGBusy]      = useState(false)
  const galRef = useRef<HTMLInputElement>(null)
  const [selPkg,    setSelPkg]    = useState<any>(null)
  const [tab,       setTab]       = useState<Tab>('cover')
  const [uploading, setUploading] = useState(false)
  const [catBusy,   setCatBusy]   = useState<number|null>(null)
  const [dragOver,  setDragOver]  = useState(false)
  const [toast,     setToast]     = useState<{msg:string;ok:boolean}|null>(null)
  const coverRef  = useRef<HTMLInputElement>(null)
  const bannerRef = useRef<HTMLInputElement>(null)
  const gallRef   = useRef<HTMLInputElement>(null)
  const catRef    = useRef<HTMLInputElement>(null)
  const catTarget = useRef<any>(null)

  useEffect(() => {
    getPackages().then(d => { if (d) setPackages(d) })
    getCategories().then(d => { if (d) setCats(d) })
    getBanners().then(d => { if (d) setBanners(d) })
    getGallery().then(d => { if (d) setGallery(d) })
    getBikesAdmin().then(d => { if (d) setBikes(d) })
  }, [])

  const notify = (msg: string, ok = true) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  const doUpload = async (file: File): Promise<string | null> => {
    const token = localStorage.getItem('admin_token') || ''
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await fetch(`${API}/upload/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      return data.fullUrl || `${STATIC}${data.url}`
    } catch (e: any) {
      notify(`Upload failed: ${e.message}`, false)
      return null
    }
  }

  const patchSelected = (patch: any) => {
    const updated = { ...selPkg, ...patch }
    setSelPkg(updated)
    setPackages(p => p.map(x => x.id === selPkg.id ? updated : x))
  }

  const handleCatUpload = async (cat: any, file: File) => {
    setCatBusy(cat.id)
    const url = await doUpload(file)
    if (url) {
      await updateCategory(cat.id, { image: url })
      setCats(c => c.map(x => x.id === cat.id ? { ...x, image: url } : x))
      notify('Category photo saved')
    }
    setCatBusy(null)
  }

  const removeCatImage = async (cat: any) => {
    setCatBusy(cat.id)
    await updateCategory(cat.id, { image: null })
    setCats(c => c.map(x => x.id === cat.id ? { ...x, image: null } : x))
    notify('Category photo removed')
    setCatBusy(null)
  }

  const uploadBannerImg = async (file: File) => {
    setBnBusy(true)
    const url = await doUpload(file)
    if (url) setBnEdit((b: any) => ({ ...b, image: url }))
    setBnBusy(false)
  }

  const saveBanner = async () => {
    if (!bnEdit.title) return notify('Banner title required', false)
    setBnBusy(true)
    const payload = { ...bnEdit, sortOrder: Number(bnEdit.sortOrder) || 0 }
    const r = bnEdit.id ? await updateBanner(bnEdit.id, payload) : await createBanner(payload)
    setBnBusy(false)
    if (!r) return notify('Save failed', false)
    setBanners(bs => bnEdit.id ? bs.map(x => x.id === r.id ? r : x) : [...bs, r])
    setBnEdit(null)
    notify('Banner saved')
  }

  const removeBanner = async (b: any) => {
    if (!confirm(`Delete banner "${b.title}"?`)) return
    await deleteBanner(b.id)
    setBanners(bs => bs.filter(x => x.id !== b.id))
    notify('Banner deleted')
  }

  const uploadBikeImg = async (bike: any, file: File) => {
    setBikeBusy(bike.id)
    const url = await doUpload(file)
    if (url) {
      const r = await updateBike(bike.id, { ...bike, image: url })
      if (r) { setBikes(bs => bs.map(b => b.id === bike.id ? r : b)); notify(`${bike.name} photo saved`) }
    }
    setBikeBusy(null)
  }

  const clearBikeImg = async (bike: any) => {
    setBikeBusy(bike.id)
    const r = await updateBike(bike.id, { ...bike, image: null })
    if (r) { setBikes(bs => bs.map(b => b.id === bike.id ? r : b)); notify('Photo removed') }
    setBikeBusy(null)
  }

  const toggleBike = async (bike: any) => {
    const r = await updateBike(bike.id, { ...bike, isAvailable: !bike.isAvailable })
    if (r) setBikes(bs => bs.map(b => b.id === bike.id ? r : b))
  }

  const uploadGalleryImg = async (file: File) => {
    setGBusy(true)
    const url = await doUpload(file)
    if (url) {
      const created = await createGallery({ url, caption: '', location: '', sortOrder: gallery.length })
      if (created) { setGallery(g => [...g, created]); notify('Photo added to gallery') }
    }
    setGBusy(false)
  }

  const patchGallery = async (item: any, patch: any) => {
    setGallery(g => g.map(x => x.id === item.id ? { ...x, ...patch } : x))
    await updateGallery(item.id, { ...item, ...patch })
  }

  const removeGalleryItem = async (item: any) => {
    if (!confirm('Delete this photo from the gallery?')) return
    await deleteGallery(item.id)
    setGallery(g => g.filter(x => x.id !== item.id))
    notify('Photo removed')
  }

  const handleField = async (field: 'coverImage'|'bannerImage', file: File, niceName: string) => {
    if (!selPkg) return notify('Select a package first', false)
    setUploading(true)
    const url = await doUpload(file)
    if (url) {
      await updatePkg(selPkg.id, { [field]: url })
      patchSelected({ [field]: url })
      notify(`${niceName} saved`)
    }
    setUploading(false)
  }

  const removeField = async (field: 'coverImage'|'bannerImage', niceName: string) => {
    if (!selPkg) return
    await updatePkg(selPkg.id, { [field]: null })
    patchSelected({ [field]: null })
    notify(`${niceName} removed`)
  }

  const handleGallery = async (files: FileList) => {
    if (!selPkg) return notify('Select a package first', false)
    setUploading(true)
    const urls: string[] = []
    for (const file of Array.from(files)) {
      const url = await doUpload(file)
      if (url) urls.push(url)
    }
    if (urls.length) {
      const newImages = [...(selPkg.images || []), ...urls]
      await updatePkg(selPkg.id, { images: newImages })
      patchSelected({ images: newImages })
      notify(`${urls.length} photo(s) added to gallery`)
    }
    setUploading(false)
  }

  const removeGalleryImg = async (url: string) => {
    if (!selPkg) return
    const newImages = (selPkg.images || []).filter((u: string) => u !== url)
    await updatePkg(selPkg.id, { images: newImages })
    patchSelected({ images: newImages })
    notify('Photo removed')
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const files = e.dataTransfer.files
    if (!files.length) return
    if (tab === 'cover')       handleField('coverImage', files[0], 'Cover photo')
    else if (tab === 'banner') handleField('bannerImage', files[0], 'Banner photo')
    else                       handleGallery(files)
  }, [tab, selPkg])

  const DropZone = ({ inputRef, onFiles, multiple, title, hint }:
    { inputRef: React.RefObject<HTMLInputElement | null>; onFiles: (f: FileList) => void; multiple?: boolean; title: string; hint: string }) => (
    <div
      onDragOver={e => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className="border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all select-none"
      style={dragOver
        ? { borderColor: '#E8A33D', background: 'rgba(232,163,61,0.06)' }
        : { borderColor: 'rgba(255,255,255,0.12)', background: '#0D1220' }}>
      <input ref={inputRef} type="file" accept="image/*"
        multiple={multiple} className="hidden"
        onChange={e => e.target.files && onFiles(e.target.files)}/>
      {uploading ? (
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 animate-spin" style={{ color: '#E8A33D' }} fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
          <p className="text-slate-300 text-sm font-medium">Uploading & saving…</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: '#131A2A' }}>
            <UploadCloud size={26} strokeWidth={1.7} className="text-slate-300" />
          </div>
          <div>
            <p className="text-white font-semibold mb-1">{title}</p>
            <p className="text-slate-400 text-sm">{hint}</p>
          </div>
        </div>
      )}
    </div>
  )

  const TABS: { id: Tab; label: string; Icon: any }[] = [
    { id: 'cover',   label: 'Cover',   Icon: Camera },
    { id: 'banner',  label: 'Banner',  Icon: PanelTop },
    { id: 'gallery', label: 'Gallery', Icon: Images },
  ]

  return (
    <div className="max-w-6xl space-y-5">

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-white text-sm px-5 py-3 rounded-xl shadow-xl flex items-center gap-2"
          style={{ background: toast.ok ? '#15803d' : '#b91c1c' }}>
          {toast.ok ? <Check size={16}/> : <X size={16}/>} {toast.msg}
        </div>
      )}

      <div>
        <h2 className="text-white font-bold text-xl">Photo Management</h2>
        <p className="text-slate-400 text-sm mt-1">
          Cover thumbnail, wide detail-page banner, gallery, and homepage category photos. Everything auto-saves.
        </p>
      </div>

      {/* Section switch */}
      <div className="flex gap-1 rounded-xl p-1 max-w-xl" style={{ background: '#131A2A' }}>
        {(['packages','categories','banners','gallery','bikes'] as const).map(s => (
          <button key={s} onClick={() => setSection(s)}
            className="flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all capitalize"
            style={section === s ? { background: '#E8A33D', color: '#0A0E1A' } : { color: '#94a3b8', background: 'transparent' }}>
            {s}
          </button>
        ))}
      </div>

      {/* ── BIKES SECTION (fleet photos for /bikes) ─────────────────────────── */}
      {section === 'bikes' && (
        <div className="space-y-4">
          <input ref={bikeRef} type="file" accept="image/*" className="hidden"
            onChange={e => {
              const f = e.target.files?.[0]
              if (f && bikeTarget.current) uploadBikeImg(bikeTarget.current, f)
              e.target.value = ''
            }}/>
          <p className="text-xs text-slate-500">
            Photos for the public <a href="/bikes" target="_blank" className="text-blue-400 hover:underline">Our Bikes</a> page.
            Landscape shots of the actual bike work best (roughly 1200×800). Without a photo the card shows a styled gradient.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bikes.map(b => (
              <div key={b.id} className="rounded-2xl overflow-hidden" style={PANEL}>
                <div className="relative" style={{ height: '150px', background: 'linear-gradient(140deg,#1c2436,#0A1628)' }}>
                  {b.image ? (
                    <img src={b.image} alt={b.name} className="w-full h-full object-cover"
                      onError={e => { (e.target as any).style.display = 'none' }}/>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-600">
                      <ImageIcon size={22}/>
                      <span className="text-[11px] mt-1">No photo yet</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    <span className="text-[9px] font-bold px-2 py-1 rounded-full bg-black/60 text-white capitalize">{b.category}</span>
                    {b.isIncluded && <span className="text-[9px] font-bold px-2 py-1 rounded-full bg-green-500 text-white">INCLUDED</span>}
                  </div>
                  {!b.isAvailable && (
                    <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(10,14,26,0.7)' }}>
                      <span className="text-[11px] font-bold text-slate-300">HIDDEN FROM SITE</span>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">{b.brand}</p>
                      <p className="text-sm font-semibold text-white truncate">{b.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {b.engineCc}cc · {b.power}
                        {b.isIncluded ? ' · included' : b.upgradePrice > 0 ? ` · +₹${b.upgradePrice.toLocaleString('en-IN')}` : ` · ₹${(b.pricePerDay||0).toLocaleString('en-IN')}/day`}
                      </p>
                    </div>
                    <label className="flex items-center gap-1.5 cursor-pointer flex-shrink-0" onClick={() => toggleBike(b)}>
                      <div className={`w-9 h-5 rounded-full relative transition-all ${b.isAvailable ? 'bg-green-500' : 'bg-slate-700'}`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${b.isAvailable ? 'translate-x-4' : 'translate-x-0.5'}`}/>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button onClick={() => { bikeTarget.current = b; bikeRef.current?.click() }}
                      disabled={bikeBusy === b.id}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white px-3 py-2 rounded-lg disabled:opacity-50"
                      style={{ background: '#1c2436' }}>
                      <UploadCloud size={14}/> {bikeBusy === b.id ? 'Uploading…' : b.image ? 'Replace photo' : 'Upload photo'}
                    </button>
                    {b.image && (
                      <button onClick={() => clearBikeImg(b)} disabled={bikeBusy === b.id}
                        className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50 px-2 py-2">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {bikes.length === 0 && (
              <div className="rounded-2xl p-8 text-center text-slate-500 text-sm md:col-span-2" style={PANEL}>
                No bikes found. Run the fleet seed script to populate them.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── GALLERY SECTION ("Stories from the Road") ───────────────────────── */}
      {section === 'gallery' && (
        <div className="space-y-4">
          <input ref={galRef} type="file" accept="image/*" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) uploadGalleryImg(f); e.target.value = '' }}/>
          <div className="flex items-center gap-3">
            <button onClick={() => galRef.current?.click()} disabled={gBusy}
              className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl disabled:opacity-50" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
              <Plus size={16}/> {gBusy ? 'Uploading…' : 'Add Photo'}
            </button>
            <p className="text-xs text-slate-500">Photos appear in the homepage “Stories from the Road” grid. Landscape shots work best.</p>
          </div>
          {gallery.length === 0 ? (
            <div className="rounded-2xl p-8 text-center text-slate-500 text-sm" style={PANEL}>
              No gallery photos yet — the homepage shows styled placeholders until you add some.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {gallery.map(g => (
                <div key={g.id} className="rounded-2xl overflow-hidden" style={PANEL}>
                  <div className="relative aspect-video" style={{ background: '#131A2A' }}>
                    <img src={g.url} alt="" className="w-full h-full object-cover" onError={e => { (e.target as any).style.display = 'none' }}/>
                    <button onClick={() => removeGalleryItem(g)}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/85 hover:bg-red-500 text-white flex items-center justify-center">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                  <div className="p-3 space-y-2">
                    <input placeholder="Caption (e.g. Pangong Lake)" defaultValue={g.caption || ''}
                      onBlur={e => e.target.value !== (g.caption || '') && patchGallery(g, { caption: e.target.value })}
                      className="w-full rounded-lg px-3 py-2 text-white text-xs focus:outline-none"
                      style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}/>
                    <input placeholder="Location (e.g. Ladakh)" defaultValue={g.location || ''}
                      onBlur={e => e.target.value !== (g.location || '') && patchGallery(g, { location: e.target.value })}
                      className="w-full rounded-lg px-3 py-2 text-white text-xs focus:outline-none"
                      style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}/>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── BANNERS SECTION ─────────────────────────────────────────────────── */}
      {section === 'banners' && (
        <div className="space-y-4">
          <input ref={bnImgRef} type="file" accept="image/*" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) uploadBannerImg(f); e.target.value = '' }}/>

          {!bnEdit && (
            <>
              <button onClick={() => setBnEdit({ ...EMPTY_BANNER })}
                className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
                <Plus size={16}/> New Banner
              </button>
              <p className="text-xs text-slate-500">These are the rotating promo banners on the homepage. Add a wide image (≈1600×520) for a photographic banner, or leave it for a styled gradient.</p>
              <div className="rounded-2xl overflow-hidden" style={PANEL}>
                {banners.length === 0 && <div className="px-4 py-8 text-center text-slate-500 text-sm">No banners yet</div>}
                {banners.map(b => (
                  <div key={b.id} className="flex items-center gap-3 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                    <div className="w-20 h-12 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center" style={{ background: b.gradient || '#131A2A' }}>
                      {b.image
                        ? <img src={b.image} alt="" className="w-full h-full object-cover" onError={e => { (e.target as any).style.display = 'none' }}/>
                        : <ImageIcon size={14} className="text-white/40"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{b.title}</p>
                      <p className="text-[11px] text-slate-500">{b.image ? 'photo' : 'gradient'} · order {b.sortOrder}</p>
                    </div>
                    <span className={`text-[11px] px-2 py-1 rounded-full font-medium ${b.isActive ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-300'}`}>{b.isActive ? 'Active' : 'Hidden'}</span>
                    <button onClick={() => setBnEdit(b)} className="text-slate-300 hover:text-white p-1.5"><Pencil size={15}/></button>
                    <button onClick={() => removeBanner(b)} className="text-red-400 hover:text-red-300 p-1.5"><Trash2 size={15}/></button>
                  </div>
                ))}
              </div>
            </>
          )}

          {bnEdit && (
            <div className="rounded-2xl p-5 space-y-4" style={PANEL}>
              <div className="flex items-center justify-between">
                <h3 className="text-white font-semibold">{bnEdit.id ? 'Edit Banner' : 'New Banner'}</h3>
                <button onClick={() => setBnEdit(null)} className="text-slate-400 hover:text-white text-sm">Cancel</button>
              </div>

              {/* Live preview */}
              <div className="rounded-xl overflow-hidden relative flex items-center px-6" style={{ height: '120px', background: bnEdit.gradient || '#0A1628' }}>
                {bnEdit.image && <img src={bnEdit.image} alt="" className="absolute inset-0 w-full h-full object-cover" onError={e => { (e.target as any).style.display = 'none' }}/>}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(10,14,26,0.85), rgba(10,14,26,0.2))' }}/>
                <div className="relative">
                  {bnEdit.tag && <div className="text-[10px] font-bold tracking-widest text-white/70 uppercase">{bnEdit.tag}</div>}
                  <div className="text-white font-bold text-lg leading-tight">{bnEdit.title || 'Banner title'}</div>
                  {bnEdit.subtitle && <div className="text-white/70 text-xs mt-0.5">{bnEdit.subtitle}</div>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => bnImgRef.current?.click()} disabled={bnBusy}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white px-3 py-2 rounded-lg disabled:opacity-50" style={{ background: '#1c2436' }}>
                  <UploadCloud size={14}/> {bnBusy ? 'Uploading…' : bnEdit.image ? 'Replace Image' : 'Upload Image'}
                </button>
                {bnEdit.image && <button onClick={() => setBnEdit({ ...bnEdit, image: '' })} className="text-xs text-red-400 hover:text-red-300">Remove image</button>}
              </div>

              {([['title','Title'],['tag','Tag (small caps)'],['subtitle','Subtitle'],['price','Price (e.g. ₹34,000)'],['ctaText','Button Text'],['ctaHref','Button Link'],['gradient','Gradient CSS (fallback)']] as const).map(([k,l]) => (
                <label key={k} className="block">
                  <span className="text-xs font-semibold text-slate-400 mb-1 block">{l}</span>
                  <input className="w-full rounded-xl px-3.5 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none"
                    style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}
                    value={bnEdit[k] || ''} onChange={e => setBnEdit({ ...bnEdit, [k]: e.target.value })}/>
                </label>
              ))}
              <div className="grid grid-cols-2 gap-3 items-end">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-400 mb-1 block">Sort Order</span>
                  <input type="number" className="w-full rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none"
                    style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}
                    value={bnEdit.sortOrder} onChange={e => setBnEdit({ ...bnEdit, sortOrder: e.target.value })}/>
                </label>
                <label className="flex items-center gap-2 cursor-pointer py-2.5" onClick={() => setBnEdit({ ...bnEdit, isActive: !bnEdit.isActive })}>
                  <div className={`w-11 h-6 rounded-full relative transition-all ${bnEdit.isActive ? 'bg-green-500' : 'bg-slate-700'}`}>
                    <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${bnEdit.isActive ? 'translate-x-5' : 'translate-x-0.5'}`}/>
                  </div>
                  <span className="text-sm text-slate-300">{bnEdit.isActive ? 'Active' : 'Hidden'}</span>
                </label>
              </div>
              <button onClick={saveBanner} disabled={bnBusy}
                className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
                <Check size={16}/> {bnBusy ? 'Saving…' : 'Save Banner'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── CATEGORIES SECTION ─────────────────────────────────────────────── */}
      {section === 'categories' && (
        <div className="space-y-4">
          <input ref={catRef} type="file" accept="image/*" className="hidden"
            onChange={e => {
              const f = e.target.files?.[0]
              if (f && catTarget.current) handleCatUpload(catTarget.current, f)
              e.target.value = ''
            }}/>
          <div className="rounded-2xl overflow-hidden" style={PANEL}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Category Photos</p>
              <p className="text-xs text-slate-500 mt-1">
                Categories marked <span style={{ color: '#E8A33D' }}>Homepage</span> appear as circles on the homepage.
                Square photos work best — they are shown cropped inside a circle.
              </p>
            </div>
            <div>
              {cats.map(cat => (
                <div key={cat.id} className="flex items-center gap-4 px-4 py-3.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                  <div className="w-14 h-14 rounded-full flex-shrink-0 overflow-hidden flex items-center justify-center" style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {cat.image
                      ? <img src={cat.image} alt="" className="w-full h-full object-cover" onError={e => { (e.target as any).style.display = 'none' }}/>
                      : <ImageIcon size={16} className="text-slate-600" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-white truncate">{cat.name}</p>
                      {HOMEPAGE_CIRCLES.includes(cat.name) && (
                        <span className="text-[10px] font-bold rounded px-1.5 py-0.5 uppercase tracking-wide" style={{ color: '#E8A33D', border: '1px solid rgba(232,163,61,0.4)' }}>Homepage</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {cat._count?.packages ?? 0} package(s)
                      {cat.image ? <span className="text-green-400"> · photo set</span> : <span> · no photo</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button disabled={catBusy === cat.id}
                      onClick={() => { catTarget.current = cat; catRef.current?.click() }}
                      className="text-xs font-semibold disabled:opacity-50 text-white px-3 py-2 rounded-lg transition-colors"
                      style={{ background: '#1c2436' }}>
                      {catBusy === cat.id ? 'Uploading…' : cat.image ? 'Replace' : 'Upload'}
                    </button>
                    {cat.image && (
                      <button disabled={catBusy === cat.id}
                        onClick={() => removeCatImage(cat)}
                        className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50 px-2 py-2 transition-colors">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {cats.length === 0 && (
                <div className="px-4 py-8 text-center text-slate-500 text-sm">No categories found</div>
              )}
            </div>
          </div>
        </div>
      )}

      {section === 'packages' && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

        {/* ── Package list ──────────────────────────────────────────────── */}
        <div className="rounded-2xl overflow-hidden" style={PANEL}>
          <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Package</p>
          </div>
          <div className="max-h-[480px] overflow-y-auto">
            {packages.map(pkg => (
              <button key={pkg.id} onClick={() => { setSelPkg(pkg); setTab('cover') }}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all"
                style={{
                  borderTop: '1px solid rgba(255,255,255,0.04)',
                  borderLeft: selPkg?.id === pkg.id ? '2px solid #E8A33D' : '2px solid transparent',
                  background: selPkg?.id === pkg.id ? 'rgba(255,255,255,0.03)' : 'transparent',
                }}>
                <div className="w-12 h-9 rounded-lg flex-shrink-0 overflow-hidden relative flex items-center justify-center" style={{ background: '#131A2A' }}>
                  {pkg.coverImage
                    ? <img src={pkg.coverImage} alt="" className="w-full h-full object-cover" onError={e => { (e.target as any).style.display = 'none' }}/>
                    : <ImageIcon size={14} className="text-slate-600" />
                  }
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">{pkg.title}</p>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                    <span className={pkg.coverImage ? 'text-green-400' : 'text-slate-500'}>{pkg.coverImage ? 'Cover' : 'No cover'}</span>
                    <span className="text-slate-600">·</span>
                    <span className={pkg.bannerImage ? 'text-green-400' : 'text-slate-500'}>{pkg.bannerImage ? 'Banner' : 'No banner'}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-500">{pkg.images?.length || 0} gallery</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Upload panel ──────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          {!selPkg ? (
            <div className="rounded-2xl p-16 text-center" style={PANEL}>
              <ImageIcon size={40} strokeWidth={1.5} className="mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400">Select a package from the left</p>
            </div>
          ) : (
            <>
              {/* Selected package header */}
              <div className="rounded-2xl p-4 flex items-center gap-4" style={PANEL}>
                <div className="w-16 h-12 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center" style={{ background: '#131A2A' }}>
                  {selPkg.coverImage
                    ? <img src={selPkg.coverImage} alt="" className="w-full h-full object-cover" onError={e => { (e.target as any).style.display = 'none' }}/>
                    : <ImageIcon size={18} className="text-slate-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold truncate">{selPkg.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{selPkg.duration} · {selPkg.route}</p>
                </div>
                <a href={`/packages/${selPkg.slug}`} target="_blank"
                   className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 flex-shrink-0">
                  Preview <ExternalLink size={12}/>
                </a>
              </div>

              {/* Tab switch */}
              <div className="flex gap-1 rounded-xl p-1" style={{ background: '#131A2A' }}>
                {TABS.map(t => {
                  const has = t.id === 'cover' ? selPkg.coverImage : t.id === 'banner' ? selPkg.bannerImage : (selPkg.images?.length || 0)
                  return (
                    <button key={t.id} onClick={() => setTab(t.id)}
                      className="flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all inline-flex items-center justify-center gap-1.5"
                      style={tab === t.id ? { background: '#E8A33D', color: '#0A0E1A' } : { color: '#94a3b8', background: 'transparent' }}>
                      <t.Icon size={15} />
                      {t.label}{t.id === 'gallery' ? ` (${selPkg.images?.length || 0})` : ''}
                      {t.id !== 'gallery' && has && <Check size={13} className={tab === t.id ? '' : 'text-green-400'} />}
                    </button>
                  )
                })}
              </div>

              {/* COVER TAB */}
              {tab === 'cover' && (
                <div className="space-y-4">
                  {selPkg.coverImage && (
                    <div className="rounded-2xl overflow-hidden" style={PANEL}>
                      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Current Cover</p>
                        <button onClick={() => removeField('coverImage', 'Cover photo')}
                          className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors">
                          <Trash2 size={12}/> Remove
                        </button>
                      </div>
                      <img src={selPkg.coverImage} alt="Cover" className="w-full object-cover" style={{ maxHeight: '280px' }}
                           onError={e => { (e.target as HTMLImageElement).src = IMG_FALLBACK }}/>
                    </div>
                  )}
                  <DropZone inputRef={coverRef} title="Drop cover photo or click to browse"
                    hint="Card thumbnail · Recommended 1200×800 landscape · Max 5MB"
                    onFiles={files => files[0] && handleField('coverImage', files[0], 'Cover photo')}/>
                </div>
              )}

              {/* BANNER TAB */}
              {tab === 'banner' && (
                <div className="space-y-4">
                  <div className="rounded-xl px-4 py-3 text-xs text-slate-300" style={{ background: 'rgba(59,111,245,0.08)', border: '1px solid rgba(59,111,245,0.2)' }}>
                    The banner is the wide hero image at the top of the package detail page. Set a dedicated wide shot
                    here so it isn't the same crop as the card thumbnail. If left empty, the cover photo is used.
                  </div>
                  {selPkg.bannerImage && (
                    <div className="rounded-2xl overflow-hidden" style={PANEL}>
                      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Current Banner</p>
                        <button onClick={() => removeField('bannerImage', 'Banner photo')}
                          className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors">
                          <Trash2 size={12}/> Remove
                        </button>
                      </div>
                      <img src={selPkg.bannerImage} alt="Banner" className="w-full object-cover" style={{ maxHeight: '220px' }}
                           onError={e => { (e.target as HTMLImageElement).src = IMG_FALLBACK }}/>
                    </div>
                  )}
                  <DropZone inputRef={bannerRef} title="Drop banner photo or click to browse"
                    hint="Wide detail-page hero · Recommended 1600×600 · Max 5MB"
                    onFiles={files => files[0] && handleField('bannerImage', files[0], 'Banner photo')}/>
                </div>
              )}

              {/* GALLERY TAB */}
              {tab === 'gallery' && (
                <div className="space-y-4">
                  <DropZone inputRef={gallRef} multiple title="Drop photos or click to browse"
                    hint="Select multiple · JPG, PNG, WebP · Max 5MB each"
                    onFiles={handleGallery}/>

                  {selPkg.images?.length > 0 ? (
                    <div className="rounded-2xl overflow-hidden" style={PANEL}>
                      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Gallery · {selPkg.images.length} photos</p>
                        <p className="text-xs text-slate-500">Hover to delete</p>
                      </div>
                      <div className="p-4 grid grid-cols-3 gap-3">
                        {selPkg.images.map((url: string, i: number) => (
                          <div key={i} className="relative group aspect-video rounded-xl overflow-hidden" style={{ background: '#131A2A' }}>
                            <img src={url} alt={`${i+1}`} className="w-full h-full object-cover"
                                 onError={e => { (e.target as HTMLImageElement).src = IMG_FALLBACK }}/>
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <a href={url} target="_blank"
                                 className="w-8 h-8 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white transition-colors">
                                <ExternalLink size={14}/>
                              </a>
                              <button onClick={() => removeGalleryImg(url)}
                                className="w-8 h-8 bg-red-500/80 hover:bg-red-500 rounded-full flex items-center justify-center text-white transition-colors">
                                <X size={14}/>
                              </button>
                            </div>
                            <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">{i + 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl p-8 text-center" style={PANEL}>
                      <p className="text-slate-500 text-sm">No gallery photos yet</p>
                    </div>
                  )}
                  <p className="text-xs text-slate-500 text-center">First 4 appear on the package detail page.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      )}
    </div>
  )
}
