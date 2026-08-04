'use client'
import { useState, useEffect } from 'react'
import { Globe, FileText, Plus, Pencil, Trash2, Check, X, Activity, Files, Gauge, Link2 } from 'lucide-react'
import { getSettings, updateSettings, getBlogsAdmin, createBlog, updateBlog, deleteBlog } from '@/lib/adminApi'
import SeoHealth from '@/components/admin/SeoHealth'
import PagesSeo from '@/components/admin/PagesSeo'
import SeoCommandCenter from '@/components/admin/SeoCommandCenter'
import OffPageManager from '@/components/admin/OffPageManager'

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const inputCls = 'w-full rounded-xl px-3.5 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none'
const inputStyle = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function Field({ label, hint, children }: any) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-xs font-semibold text-slate-400">{label}</span>
        {hint && <span className="text-[10px] text-slate-500">{hint}</span>}
      </div>
      {children}
    </label>
  )
}

const EMPTY_BLOG = { id: null, title: '', slug: '', excerpt: '', content: '', coverImage: '', author: 'Team Ladakh', metaTitle: '', metaDescription: '', keywords: '', isPublished: false }

export default function AdminSeo() {
  const [tab, setTab]       = useState<'score'|'offpage'|'health'|'meta'|'pages'|'blog'>('score')
  const [settings, setSettings] = useState<any>({ metaTitle: '', metaDescription: '', metaKeywords: '', ogImage: '' })
  const [blogs, setBlogs]   = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [toast, setToast]   = useState<{msg:string;ok:boolean}|null>(null)
  const [saving, setSaving] = useState(false)

  const notify = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000) }

  useEffect(() => {
    getSettings().then(s => s && setSettings(s))
    getBlogsAdmin().then(b => b && setBlogs(b))
  }, [])

  const saveSettings = async () => {
    setSaving(true)
    const r = await updateSettings(settings)
    setSaving(false)
    notify(r ? 'SEO settings saved' : 'Save failed', !!r)
  }

  const saveBlog = async () => {
    if (!editing.title) return notify('Title required', false)
    const payload = { ...editing, slug: editing.slug || slugify(editing.title) }
    setSaving(true)
    const r = editing.id ? await updateBlog(editing.id, payload) : await createBlog(payload)
    setSaving(false)
    if (!r) return notify('Save failed', false)
    setBlogs(bs => editing.id ? bs.map(b => b.id === r.id ? r : b) : [r, ...bs])
    setEditing(null)
    notify('Post saved')
  }

  const removeBlog = async (b: any) => {
    if (!confirm(`Delete "${b.title}"?`)) return
    await deleteBlog(b.id)
    setBlogs(bs => bs.filter(x => x.id !== b.id))
    notify('Post deleted')
  }

  const togglePublish = async (b: any) => {
    const r = await updateBlog(b.id, { isPublished: !b.isPublished })
    if (r) setBlogs(bs => bs.map(x => x.id === b.id ? r : x))
  }

  return (
    <div className="max-w-3xl space-y-5">
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-white text-sm px-5 py-3 rounded-xl shadow-xl flex items-center gap-2"
          style={{ background: toast.ok ? '#15803d' : '#b91c1c' }}>
          {toast.ok ? <Check size={16}/> : <X size={16}/>} {toast.msg}
        </div>
      )}

      <div>
        <h2 className="text-white font-bold text-xl">SEO &amp; Blog</h2>
        <p className="text-slate-400 text-sm mt-1">Site metadata for search engines, plus blog posts for organic traffic.</p>
      </div>

      <div className="flex gap-1 rounded-xl p-1 max-w-2xl overflow-x-auto" style={{ background: '#131A2A' }}>
        {([['score','Score Engine',Gauge],['offpage','Off-Page',Link2],['health','Checklist',Activity],['meta','Site Metadata',Globe],['pages','Pages',Files],['blog','Blog Posts',FileText]] as const).map(([id,label,Icon]) => (
          <button key={id} onClick={() => { setTab(id as any); setEditing(null) }}
            className="flex-1 py-2.5 px-3 text-sm font-semibold rounded-lg transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            style={tab === id ? { background: '#E8A33D', color: '#0A0E1A' } : { color: '#94a3b8' }}>
            <Icon size={14}/> {label}
          </button>
        ))}
      </div>

      {tab === 'score' && <SeoCommandCenter />}
      {tab === 'offpage' && <OffPageManager notify={notify} />}
      {tab === 'health' && <SeoHealth />}
      {tab === 'pages' && <PagesSeo notify={notify} />}

      {/* ── SITE METADATA ── */}
      {tab === 'meta' && (
        <div className="rounded-2xl p-5 space-y-4" style={PANEL}>
          <Field label="Meta Title" hint={`${(settings.metaTitle||'').length}/60`}>
            <input className={inputCls} style={inputStyle} value={settings.metaTitle || ''}
              onChange={e => setSettings({ ...settings, metaTitle: e.target.value })}
              placeholder="Welcome to Ladakh | Bike Trips & Tours"/>
          </Field>
          <Field label="Meta Description" hint={`${(settings.metaDescription||'').length}/160`}>
            <textarea rows={3} className={inputCls} style={inputStyle} value={settings.metaDescription || ''}
              onChange={e => setSettings({ ...settings, metaDescription: e.target.value })}
              placeholder="Guided Ladakh motorcycle expeditions from Srinagar & Manali…"/>
          </Field>
          <Field label="Keywords" hint="comma separated">
            <input className={inputCls} style={inputStyle} value={settings.metaKeywords || ''}
              onChange={e => setSettings({ ...settings, metaKeywords: e.target.value })}
              placeholder="ladakh bike trip, leh manali, pangong tour"/>
          </Field>
          <Field label="Social Share Image URL (og:image)">
            <input className={inputCls} style={inputStyle} value={settings.ogImage || ''}
              onChange={e => setSettings({ ...settings, ogImage: e.target.value })}
              placeholder="http://localhost:3001/uploads/…"/>
          </Field>
          <button onClick={saveSettings} disabled={saving}
            className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            <Check size={16}/> {saving ? 'Saving…' : 'Save Metadata'}
          </button>
        </div>
      )}

      {/* ── BLOG ── */}
      {tab === 'blog' && !editing && (
        <div className="space-y-3">
          <button onClick={() => setEditing({ ...EMPTY_BLOG })}
            className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            <Plus size={16}/> New Post
          </button>
          <div className="rounded-2xl overflow-hidden" style={PANEL}>
            {blogs.length === 0 && <div className="px-4 py-8 text-center text-slate-500 text-sm">No posts yet</div>}
            {blogs.map(b => (
              <div key={b.id} className="flex items-center gap-3 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{b.title}</p>
                  <p className="text-[11px] text-slate-500">/{b.slug}</p>
                </div>
                <button onClick={() => togglePublish(b)}
                  className={`text-[11px] px-2 py-1 rounded-full font-medium ${b.isPublished ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-300'}`}>
                  {b.isPublished ? 'Published' : 'Draft'}
                </button>
                <button onClick={() => setEditing(b)} className="text-slate-300 hover:text-white p-1.5"><Pencil size={15}/></button>
                <button onClick={() => removeBlog(b)} className="text-red-400 hover:text-red-300 p-1.5"><Trash2 size={15}/></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'blog' && editing && (
        <div className="rounded-2xl p-5 space-y-4" style={PANEL}>
          <div className="flex items-center justify-between">
            <h3 className="text-white font-semibold">{editing.id ? 'Edit Post' : 'New Post'}</h3>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white text-sm">Cancel</button>
          </div>
          <Field label="Title">
            <input className={inputCls} style={inputStyle} value={editing.title}
              onChange={e => setEditing({ ...editing, title: e.target.value, slug: editing.slug || slugify(e.target.value) })}/>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Slug"><input className={inputCls} style={inputStyle} value={editing.slug} onChange={e => setEditing({ ...editing, slug: e.target.value })}/></Field>
            <Field label="Author"><input className={inputCls} style={inputStyle} value={editing.author || ''} onChange={e => setEditing({ ...editing, author: e.target.value })}/></Field>
          </div>
          <Field label="Excerpt"><textarea rows={2} className={inputCls} style={inputStyle} value={editing.excerpt || ''} onChange={e => setEditing({ ...editing, excerpt: e.target.value })}/></Field>
          <Field label="Content"><textarea rows={7} className={inputCls} style={inputStyle} value={editing.content || ''} onChange={e => setEditing({ ...editing, content: e.target.value })}/></Field>
          <Field label="Cover Image URL"><input className={inputCls} style={inputStyle} value={editing.coverImage || ''} onChange={e => setEditing({ ...editing, coverImage: e.target.value })}/></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Meta Title"><input className={inputCls} style={inputStyle} value={editing.metaTitle || ''} onChange={e => setEditing({ ...editing, metaTitle: e.target.value })}/></Field>
            <Field label="Keywords"><input className={inputCls} style={inputStyle} value={editing.keywords || ''} onChange={e => setEditing({ ...editing, keywords: e.target.value })}/></Field>
          </div>
          <Field label="Meta Description"><textarea rows={2} className={inputCls} style={inputStyle} value={editing.metaDescription || ''} onChange={e => setEditing({ ...editing, metaDescription: e.target.value })}/></Field>
          <label className="flex items-center gap-2 cursor-pointer" onClick={() => setEditing({ ...editing, isPublished: !editing.isPublished })}>
            <div className={`w-11 h-6 rounded-full relative transition-all ${editing.isPublished ? 'bg-green-500' : 'bg-slate-700'}`}>
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${editing.isPublished ? 'translate-x-5' : 'translate-x-0.5'}`}/>
            </div>
            <span className="text-sm text-slate-300">{editing.isPublished ? 'Published' : 'Draft'}</span>
          </label>
          <button onClick={saveBlog} disabled={saving}
            className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            <Check size={16}/> {saving ? 'Saving…' : 'Save Post'}
          </button>
        </div>
      )}
    </div>
  )
}
