'use client'
import { useEffect, useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { getPages, updatePage } from '@/lib/adminApi'

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const inputCls = 'w-full rounded-xl px-3.5 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none'
const inputStyle = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const

export default function PagesSeo({ notify }: { notify: (m: string, ok?: boolean) => void }) {
  const [pages, setPages] = useState<any[]>([])
  const [open, setOpen] = useState<number | null>(null)
  const [saving, setSaving] = useState<number | null>(null)

  useEffect(() => { getPages().then(d => { if (d) setPages(d) }) }, [])

  const setField = (id: number, k: string, v: any) =>
    setPages(ps => ps.map(p => p.id === id ? { ...p, [k]: v } : p))

  const save = async (p: any) => {
    setSaving(p.id)
    const r = await updatePage(p.id, p)
    setSaving(null)
    if (r) { setPages(ps => ps.map(x => x.id === r.id ? r : x)); notify('Page SEO saved') }
    else notify('Save failed', false)
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        On-page meta for each route — title, description, keywords, social image. Image alt-text comes from
        the caption/title you set where each photo is uploaded (Packages, Gallery).
      </p>
      <div className="rounded-2xl overflow-hidden" style={PANEL}>
        {pages.map(p => {
          const filled = !!(p.title && p.description)
          return (
            <div key={p.id} style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <button onClick={() => setOpen(open === p.id ? null : p.id)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.02]">
                <Globe size={16} className="text-slate-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{p.label || p.path}</p>
                  <p className="text-[11px] text-slate-500">{p.path}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${filled ? 'bg-green-500/15 text-green-400' : 'bg-slate-700 text-slate-300'}`}>
                  {filled ? 'Optimised' : 'Incomplete'}
                </span>
                <ChevronDown size={16} className={`text-slate-500 transition-transform ${open === p.id ? 'rotate-180' : ''}`} />
              </button>
              {open === p.id && (
                <div className="px-4 pb-4 pt-1 space-y-3">
                  <div>
                    <div className="flex justify-between mb-1"><span className="text-xs font-semibold text-slate-400">Title</span><span className="text-[10px] text-slate-500">{(p.title || '').length}/60</span></div>
                    <input className={inputCls} style={inputStyle} value={p.title || ''} onChange={e => setField(p.id, 'title', e.target.value)} placeholder="Page title for search results" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1"><span className="text-xs font-semibold text-slate-400">Description</span><span className="text-[10px] text-slate-500">{(p.description || '').length}/160</span></div>
                    <textarea rows={2} className={inputCls} style={inputStyle} value={p.description || ''} onChange={e => setField(p.id, 'description', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-xs font-semibold text-slate-400 mb-1 block">Keywords</span>
                      <input className={inputCls} style={inputStyle} value={p.keywords || ''} onChange={e => setField(p.id, 'keywords', e.target.value)} placeholder="comma, separated" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400 mb-1 block">Social Image URL</span>
                      <input className={inputCls} style={inputStyle} value={p.ogImage || ''} onChange={e => setField(p.id, 'ogImage', e.target.value)} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer" onClick={() => setField(p.id, 'noindex', !p.noindex)}>
                      <div className={`w-9 h-5 rounded-full relative transition-all ${p.noindex ? 'bg-red-500' : 'bg-slate-700'}`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${p.noindex ? 'translate-x-4' : 'translate-x-0.5'}`} />
                      </div>
                      <span className="text-xs text-slate-300">Hide from search (noindex)</span>
                    </label>
                    <button onClick={() => save(p)} disabled={saving === p.id}
                      className="inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-xl disabled:opacity-50" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
                      <Check size={15} /> {saving === p.id ? 'Saving…' : 'Save'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
        {pages.length === 0 && <div className="px-4 py-8 text-center text-slate-500 text-sm">Loading pages…</div>}
      </div>
    </div>
  )
}
