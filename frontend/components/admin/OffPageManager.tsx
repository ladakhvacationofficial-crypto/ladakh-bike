'use client'
import { useEffect, useState } from 'react'
import { Plus, Trash2, Link2, Info, Check, Target } from 'lucide-react'
import { getBacklinks, addBacklink, deleteBacklink, getKeywords, saveKeyword, getPages } from '@/lib/adminApi'

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const input = 'w-full rounded-lg px-3 py-2 text-white text-xs focus:outline-none'
const inputStyle = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const

const TYPES = [
  { v: 'backlink',   l: 'Backlink' },
  { v: 'pr',         l: 'PR / Press' },
  { v: 'guest_post', l: 'Guest post' },
  { v: 'directory',  l: 'Directory' },
  { v: 'social',     l: 'Social' },
]
const TYPE_COL: Record<string, string> = {
  pr: '#a78bfa', guest_post: '#38bdf8', backlink: '#22c55e', directory: '#94a3b8', social: '#f472b6',
}
const EMPTY = { sourceUrl: '', targetPath: '/', anchorText: '', type: 'backlink', authority: '', isDofollow: true, status: 'live', notes: '' }

export default function OffPageManager({ notify }: { notify: (m: string, ok?: boolean) => void }) {
  const [links, setLinks] = useState<any[]>([])
  const [keywords, setKeywords] = useState<any[]>([])
  const [pages, setPages] = useState<any[]>([])
  const [form, setForm] = useState<any>({ ...EMPTY })
  const [adding, setAdding] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getBacklinks().then((d) => d && setLinks(d))
    getKeywords().then((d) => d && setKeywords(d))
    getPages().then((d) => d && setPages(d))
  }, [])

  const save = async () => {
    if (!form.sourceUrl) return notify('Source URL required', false)
    setBusy(true)
    const r = await addBacklink(form)
    setBusy(false)
    if (!r) return notify('Save failed', false)
    setLinks((l) => [r, ...l])
    setForm({ ...EMPTY }); setAdding(false)
    notify('Link recorded')
  }

  const remove = async (l: any) => {
    if (!confirm(`Delete link from ${l.sourceDomain}?`)) return
    await deleteBacklink(l.id)
    setLinks((ls) => ls.filter((x) => x.id !== l.id))
    notify('Deleted')
  }

  const setKw = async (path: string, keyword: string) => {
    const r = await saveKeyword({ path, keyword })
    if (r) {
      setKeywords((k) => (k.find((x) => x.path === path) ? k.map((x) => (x.path === path ? r : x)) : [...k, r]))
      notify('Keyword saved — re-scan to rescore')
    }
  }

  const domains = new Set(links.filter((l) => l.status === 'live').map((l) => l.sourceDomain)).size
  const prCount = links.filter((l) => l.type === 'pr' || l.type === 'guest_post').length

  return (
    <div className="space-y-5">
      <div className="rounded-xl px-4 py-3 text-xs text-blue-300 flex items-start gap-2" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
        <Info size={14} className="mt-0.5 flex-shrink-0" />
        <span>
          Backlinks and PR can&apos;t be detected from your own site — they live on other people&apos;s domains.
          Record each placement here as you earn it and it feeds the <strong>Authority</strong> pillar of every page score.
          (A Semrush/Ahrefs key can automate this later via Integrations.)
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[['Referring domains', domains], ['Total links', links.length], ['PR / guest posts', prCount]].map(([l, v]: any) => (
          <div key={l} className="rounded-2xl p-4" style={PANEL}>
            <div className="text-2xl font-bold text-white">{v}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{l}</div>
          </div>
        ))}
      </div>

      {/* Add link */}
      {!adding ? (
        <button onClick={() => setAdding(true)}
          className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
          <Plus size={16} /> Record a link
        </button>
      ) : (
        <div className="rounded-2xl p-5 space-y-3" style={PANEL}>
          <div className="flex items-center justify-between">
            <h3 className="text-white font-semibold text-sm">New link / mention</h3>
            <button onClick={() => { setAdding(false); setForm({ ...EMPTY }) }} className="text-slate-400 hover:text-white text-xs">Cancel</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Source URL *</span>
              <input className={input} style={inputStyle} placeholder="https://travelblog.com/best-ladakh-tours"
                value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Links to (your page)</span>
              <select className={input} style={inputStyle} value={form.targetPath} onChange={(e) => setForm({ ...form, targetPath: e.target.value })}>
                {(pages.length ? pages.map((p: any) => p.path) : ['/']).map((p: string) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Type</span>
              <select className={input} style={inputStyle} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Anchor text</span>
              <input className={input} style={inputStyle} value={form.anchorText} onChange={(e) => setForm({ ...form, anchorText: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Domain authority (0–100)</span>
              <input type="number" className={input} style={inputStyle} placeholder="e.g. 45"
                value={form.authority} onChange={(e) => setForm({ ...form, authority: e.target.value })} />
            </label>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer" onClick={() => setForm({ ...form, isDofollow: !form.isDofollow })}>
              <div className={`w-9 h-5 rounded-full relative transition-all ${form.isDofollow ? 'bg-green-500' : 'bg-slate-700'}`}>
                <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${form.isDofollow ? 'translate-x-4' : 'translate-x-0.5'}`} />
              </div>
              <span className="text-xs text-slate-300">{form.isDofollow ? 'Dofollow' : 'Nofollow'}</span>
            </label>
            <button onClick={save} disabled={busy}
              className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl disabled:opacity-50 ml-auto" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
              <Check size={15} /> {busy ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}

      {/* Link list */}
      <div className="rounded-2xl overflow-hidden" style={PANEL}>
        <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-white">Recorded links &amp; mentions</p>
        </div>
        {links.length === 0 ? (
          <div className="px-4 py-10 text-center text-slate-500 text-sm">
            <Link2 size={28} className="mx-auto mb-2 text-slate-700" />
            Nothing recorded yet — every page currently scores 0 on Authority.
          </div>
        ) : links.map((l) => (
          <div key={l.id} className="flex items-center gap-3 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <span className="text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0"
              style={{ background: `${TYPE_COL[l.type]}1f`, color: TYPE_COL[l.type] }}>
              {TYPES.find((t) => t.v === l.type)?.l || l.type}
            </span>
            <div className="flex-1 min-w-0">
              <a href={l.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-white hover:text-blue-400 truncate block">{l.sourceDomain}</a>
              <p className="text-[11px] text-slate-500 truncate">→ {l.targetPath}{l.anchorText ? ` · "${l.anchorText}"` : ''}</p>
            </div>
            {l.authority ? <span className="text-[11px] text-slate-300 flex-shrink-0">DA {l.authority}</span> : null}
            <span className={`text-[10px] flex-shrink-0 ${l.isDofollow ? 'text-green-400' : 'text-slate-500'}`}>{l.isDofollow ? 'dofollow' : 'nofollow'}</span>
            <button onClick={() => remove(l)} className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>

      {/* Keyword targets */}
      <div className="rounded-2xl overflow-hidden" style={PANEL}>
        <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-white flex items-center gap-2"><Target size={15} /> Target keyword per page</p>
          <p className="text-[11px] text-slate-500">Drives the keyword-placement checks in the Content pillar.</p>
        </div>
        {pages.map((p: any) => {
          const kw = keywords.find((k) => k.path === p.path)
          return (
            <div key={p.path} className="flex items-center gap-3 px-4 py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <span className="text-xs text-slate-400 w-40 flex-shrink-0 truncate">{p.path}</span>
              <input className={input} style={inputStyle} defaultValue={kw?.keyword || ''} placeholder="target keyword"
                onBlur={(e) => e.target.value !== (kw?.keyword || '') && setKw(p.path, e.target.value)} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
