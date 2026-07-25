'use client'
import { useState, useEffect, useMemo } from 'react'
import { Inbox, CalendarDays, Package, MessageCircle, Trash2, Phone, Mail, StickyNote, ArrowRight } from 'lucide-react'
import { getBookings, updateBooking, deleteBooking } from '@/lib/adminApi'

// Lead pipeline stages
const STAGES = ['new', 'contacted', 'qualified', 'converted', 'lost'] as const
type Stage = typeof STAGES[number]
const STAGE_COLORS: Record<string, string> = {
  new:       'bg-amber-500/20 text-amber-400 border-amber-500/30',
  contacted: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  qualified: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  converted: 'bg-green-500/20 text-green-400 border-green-500/30',
  lost:      'bg-red-500/20 text-red-400 border-red-500/30',
}
const NEXT: Record<string, string> = { new: 'contacted', contacted: 'qualified', qualified: 'converted' }

export default function AdminLeads() {
  const [leads, setLeads]   = useState<any[]>([])
  const [filter, setFilter] = useState<'all' | Stage>('all')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const d = await getBookings()
    if (d) setLeads(d)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const fullName = (b: any) => [b.firstName, b.lastName].filter(Boolean).join(' ') || b.name || 'Guest'

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: leads.length }
    for (const s of STAGES) c[s] = leads.filter(l => (l.status || 'new') === s).length
    return c
  }, [leads])

  const filtered = filter === 'all' ? leads : leads.filter(l => (l.status || 'new') === filter)

  const setStage = async (id: number, status: string) => {
    await updateBooking(id, status)
    setLeads(ls => ls.map(l => l.id === id ? { ...l, status } : l))
  }
  const saveNotes = async (id: number, notes: string) => {
    await updateBooking(id, undefined as any, notes)
    setLeads(ls => ls.map(l => l.id === id ? { ...l, notes } : l))
  }
  const remove = async (id: number, name: string) => {
    if (!confirm(`Delete lead ${name}?`)) return
    await deleteBooking(id)
    setLeads(ls => ls.filter(l => l.id !== id))
  }

  const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-xl">Leads · CRM</h2>
          <p className="text-slate-400 text-sm mt-0.5">Every enquiry from the site lands here — move it down the pipeline.</p>
        </div>
        <span className="text-xs text-slate-400">{leads.length} total</span>
      </div>

      {/* Pipeline summary */}
      <div className="grid grid-cols-5 gap-3">
        {STAGES.map(s => (
          <button key={s} onClick={() => setFilter(filter === s ? 'all' : s)}
            className="rounded-2xl p-3 text-left transition-all"
            style={{ ...PANEL, borderColor: filter === s ? '#E8A33D' : 'rgba(255,255,255,0.06)' }}>
            <div className="text-2xl font-bold text-white">{counts[s] ?? 0}</div>
            <div className="text-[11px] capitalize text-slate-400 mt-0.5">{s}</div>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => setFilter('all')}
          className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all border"
          style={filter === 'all' ? { background: '#E8A33D', color: '#0A0E1A', borderColor: 'transparent' } : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }}>
          All ({counts.all})
        </button>
        <span className="text-xs text-slate-500">Tap a stage card above to filter</span>
      </div>

      {loading ? (
        <div className="text-slate-400 animate-pulse text-sm">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500" style={{ ...PANEL, borderRadius: 16 }}>
          <Inbox size={40} strokeWidth={1.5} className="mx-auto mb-3 text-slate-600" />
          <p>No {filter === 'all' ? '' : filter} leads yet</p>
          <p className="text-xs text-slate-600 mt-1">New enquiries from the homepage form & popup appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b: any) => {
            const stage = (b.status || 'new') as string
            const next = NEXT[stage]
            return (
              <div key={b.id} className="rounded-2xl p-4 space-y-3" style={PANEL}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-white font-semibold">{fullName(b)}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                      <a href={`tel:${b.phone}`} className="inline-flex items-center gap-1 text-blue-400 hover:underline"><Phone size={12}/> {b.phone}</a>
                      {b.email && <a href={`mailto:${b.email}`} className="inline-flex items-center gap-1 text-blue-400 hover:underline"><Mail size={12}/> {b.email}</a>}
                      <span className="text-slate-500 inline-flex items-center gap-1"><CalendarDays size={12}/> {new Date(b.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    {(b.package || b.destination) && <p className="inline-flex items-center gap-1.5 text-xs text-amber-400 mt-1.5"><Package size={12}/> {b.package?.title || b.destination}</p>}
                    {b.message && <p className="text-xs text-slate-300 mt-1 italic">"{b.message}"</p>}
                  </div>
                  <span className={`flex-shrink-0 text-xs px-2.5 py-1 rounded-full border font-medium capitalize ${STAGE_COLORS[stage] || 'bg-slate-700 text-slate-300'}`}>{stage}</span>
                </div>

                {/* Notes */}
                <div className="flex items-start gap-2">
                  <StickyNote size={14} className="text-slate-500 mt-2.5 flex-shrink-0" />
                  <textarea rows={1} defaultValue={b.notes || ''} placeholder="Add a private note (call outcome, budget, dates)…"
                    onBlur={e => saveNotes(b.id, e.target.value)}
                    className="flex-1 rounded-lg px-3 py-2 text-white text-xs focus:outline-none resize-y"
                    style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }} />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-wrap pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <a href={`https://wa.me/${(b.phone||'').replace(/\D/g,'')}?text=Hi ${fullName(b)}, thanks for your interest in our Ladakh bike trip!`}
                    target="_blank" className="inline-flex items-center gap-1.5 text-xs font-semibold text-white px-3 py-1.5 rounded-lg" style={{ background: '#25D366' }}>
                    <MessageCircle size={13}/> WhatsApp
                  </a>
                  {next && (
                    <button onClick={() => setStage(b.id, next)}
                      className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 capitalize">
                      Move to {next} <ArrowRight size={13}/>
                    </button>
                  )}
                  {stage !== 'converted' && <button onClick={() => setStage(b.id, 'converted')} className="text-xs px-3 py-1.5 rounded-lg border border-green-700 text-green-400 hover:bg-green-900/30">Won</button>}
                  {stage !== 'lost' && <button onClick={() => setStage(b.id, 'lost')} className="text-xs px-3 py-1.5 rounded-lg border border-red-800 text-red-400 hover:bg-red-900/30">Lost</button>}
                  <button onClick={() => remove(b.id, fullName(b))} className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-400 ml-auto"><Trash2 size={13}/> Delete</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
