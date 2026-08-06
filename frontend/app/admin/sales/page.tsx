'use client'
import { useEffect, useState } from 'react'
import {
  FileText, Wallet, Plus, Trash2, Check, X, Send, IndianRupee, ChevronDown, AlertCircle,
} from 'lucide-react'
import {
  getQuotes, createQuote, updateQuote, deleteQuote,
  getPayments, addPayment, deletePayment, getFinance, getPackages, getBookings,
} from '@/lib/adminApi'

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const inp = 'w-full rounded-lg px-3 py-2 text-white text-xs focus:outline-none'
const inpS = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const
const money = (n: number) => '₹' + (n || 0).toLocaleString('en-IN')
const compact = (n: number) => (n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : money(n))

const STATUS_COL: Record<string, string> = {
  draft: '#94a3b8', sent: '#38bdf8', accepted: '#22c55e', rejected: '#ef4444', expired: '#f97316',
}
const METHODS = ['upi', 'bank', 'cash', 'card', 'razorpay', 'other']

const EMPTY_QUOTE = {
  customerName: '', customerEmail: '', customerPhone: '', pax: 2,
  packageId: '', travelDate: '', validUntil: '', discount: 0, taxPercent: 5,
  items: [{ description: '', qty: 1, unitPrice: 0 }], notes: '',
  terms: 'Booking confirmed on receipt of advance. Balance due before departure.',
}

export default function AdminSales() {
  const [tab, setTab] = useState<'quotes' | 'payments'>('quotes')
  const [quotes, setQuotes] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [fin, setFin] = useState<any>(null)
  const [packages, setPackages] = useState<any[]>([])
  const [leads, setLeads] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [payFor, setPayFor] = useState<any>(null)
  const [payForm, setPayForm] = useState<any>({ amount: '', type: 'advance', method: 'upi', reference: '' })
  const [open, setOpen] = useState<number | null>(null)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  const notify = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000) }

  const reload = () => {
    getQuotes().then((d) => d && setQuotes(d))
    getPayments().then((d) => d && setPayments(d))
    getFinance().then((d) => d && setFin(d))
  }
  useEffect(() => {
    reload()
    getPackages().then((d) => d && setPackages(d))
    getBookings().then((d) => d && setLeads(d))
  }, [])

  // ── quote form helpers ──
  const setItem = (i: number, k: string, v: any) =>
    setEditing((e: any) => ({ ...e, items: e.items.map((it: any, j: number) => (j === i ? { ...it, [k]: v } : it)) }))
  const addItem = () => setEditing((e: any) => ({ ...e, items: [...e.items, { description: '', qty: 1, unitPrice: 0 }] }))
  const delItem = (i: number) => setEditing((e: any) => ({ ...e, items: e.items.filter((_: any, j: number) => j !== i) }))

  const preview = (() => {
    if (!editing) return null
    const sub = (editing.items || []).reduce((s: number, i: any) => s + (Number(i.qty) || 1) * (Number(i.unitPrice) || 0), 0)
    const disc = Number(editing.discount) || 0
    const taxable = Math.max(0, sub - disc)
    const tax = Math.round((taxable * (Number(editing.taxPercent) || 0)) / 100)
    return { sub, disc, tax, total: taxable + tax }
  })()

  const saveQuote = async () => {
    if (!editing.customerName) return notify('Customer name required', false)
    setBusy(true)
    const r = editing.id ? await updateQuote(editing.id, editing) : await createQuote(editing)
    setBusy(false)
    if (!r) return notify('Save failed', false)
    setEditing(null); reload(); notify(`Quotation ${r.quoteNumber} saved`)
  }

  const setStatus = async (q: any, status: string) => {
    const r = await updateQuote(q.id, { ...q, status })
    if (r) { reload(); notify(`Marked ${status}`) }
  }

  const removeQuote = async (q: any) => {
    if (!confirm(`Delete ${q.quoteNumber}? Its payments will be removed too.`)) return
    await deleteQuote(q.id); reload(); notify('Deleted')
  }

  const savePayment = async () => {
    if (!payForm.amount) return notify('Amount required', false)
    setBusy(true)
    const r = await addPayment({ ...payForm, quotationId: payFor?.id, bookingId: payFor?.bookingId })
    setBusy(false)
    if (!r) return notify('Save failed', false)
    setPayFor(null); setPayForm({ amount: '', type: 'advance', method: 'upi', reference: '' })
    reload(); notify('Payment recorded')
  }

  const removePayment = async (p: any) => {
    if (!confirm(`Delete payment of ${money(p.amount)}?`)) return
    await deletePayment(p.id); reload(); notify('Deleted')
  }

  return (
    <div className="space-y-5 max-w-6xl">
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-white text-sm px-5 py-3 rounded-xl shadow-xl flex items-center gap-2"
          style={{ background: toast.ok ? '#15803d' : '#b91c1c' }}>
          {toast.ok ? <Check size={16} /> : <X size={16} />} {toast.msg}
        </div>
      )}

      <div>
        <h2 className="text-white font-bold text-xl">Quotations &amp; Payments</h2>
        <p className="text-slate-400 text-sm mt-0.5">Send priced offers, then track the money against them.</p>
      </div>

      {/* Finance KPIs */}
      {fin && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            ['Quotes sent', fin.quotesSent, '#38bdf8'],
            ['Win rate', `${fin.quoteWinRate}%`, '#a78bfa'],
            ['Accepted value', compact(fin.acceptedValue), '#22c55e'],
            ['Received', compact(fin.received), '#E8A33D'],
            ['Outstanding', compact(fin.outstanding), '#ef4444'],
          ].map(([l, v, c]: any) => (
            <div key={l} className="rounded-2xl p-4" style={PANEL}>
              <div className="text-xl font-bold" style={{ color: c }}>{v}</div>
              <div className="text-[11px] text-slate-400 mt-1">{l}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1 rounded-xl p-1 max-w-sm" style={{ background: '#131A2A' }}>
        {([['quotes', 'Quotations', FileText], ['payments', 'Payments', Wallet]] as const).map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id as any)}
            className="flex-1 py-2.5 text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
            style={tab === id ? { background: '#E8A33D', color: '#0A0E1A' } : { color: '#94a3b8' }}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* ══ QUOTATIONS ══ */}
      {tab === 'quotes' && !editing && (
        <>
          <button onClick={() => setEditing({ ...EMPTY_QUOTE })}
            className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            <Plus size={16} /> New quotation
          </button>

          <div className="rounded-2xl overflow-hidden" style={PANEL}>
            {quotes.length === 0 ? (
              <div className="px-4 py-12 text-center text-slate-500 text-sm">
                <FileText size={28} className="mx-auto mb-2 text-slate-700" />
                No quotations yet. Create one from a lead to start tracking value.
              </div>
            ) : quotes.map((q) => (
              <div key={q.id} style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="flex items-center gap-3 px-4 py-3">
                  <button onClick={() => setOpen(open === q.id ? null : q.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-white truncate">
                        <span className="text-slate-500 font-mono text-xs mr-2">{q.quoteNumber}</span>
                        {q.customerName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {q.package?.title || 'Custom'} · {q.pax} pax
                        {q.balance > 0 && q.status === 'accepted' && (
                          <span className="text-red-400"> · {money(q.balance)} due</span>
                        )}
                      </p>
                    </div>
                    <ChevronDown size={15} className={`text-slate-500 transition-transform ${open === q.id ? 'rotate-180' : ''}`} />
                  </button>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold text-white">{money(q.total)}</div>
                    {q.paid > 0 && <div className="text-[10px] text-green-400">{money(q.paid)} paid</div>}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full capitalize flex-shrink-0"
                    style={{ background: `${STATUS_COL[q.status]}1f`, color: STATUS_COL[q.status] }}>{q.status}</span>
                </div>

                {open === q.id && (
                  <div className="px-4 pb-4 space-y-3">
                    <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)' }}>
                      {(q.items || []).map((it: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 px-3 py-2 text-xs" style={{ borderTop: i ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                          <span className="flex-1 text-slate-300">{it.description || '—'}</span>
                          <span className="text-slate-500">{it.qty} × {money(it.unitPrice)}</span>
                          <span className="text-white font-medium w-20 text-right">{money(it.total)}</span>
                        </div>
                      ))}
                      <div className="px-3 py-2 text-xs space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <div className="flex justify-between text-slate-400"><span>Subtotal</span><span>{money(q.subtotal)}</span></div>
                        {q.discount > 0 && <div className="flex justify-between text-slate-400"><span>Discount</span><span>−{money(q.discount)}</span></div>}
                        <div className="flex justify-between text-slate-400"><span>GST {q.taxPercent}%</span><span>{money(q.taxAmount)}</span></div>
                        <div className="flex justify-between text-white font-bold pt-1"><span>Total</span><span>{money(q.total)}</span></div>
                        {q.paid > 0 && (
                          <>
                            <div className="flex justify-between text-green-400"><span>Received</span><span>{money(q.paid)}</span></div>
                            <div className="flex justify-between font-bold" style={{ color: q.balance > 0 ? '#f87171' : '#22c55e' }}>
                              <span>Balance</span><span>{money(q.balance)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {q.status === 'draft' && <button onClick={() => setStatus(q, 'sent')} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-sky-700 text-sky-400 hover:bg-sky-900/20"><Send size={12} /> Mark sent</button>}
                      {q.status !== 'accepted' && <button onClick={() => setStatus(q, 'accepted')} className="text-xs px-3 py-1.5 rounded-lg border border-green-700 text-green-400 hover:bg-green-900/20">Accepted</button>}
                      {q.status !== 'rejected' && <button onClick={() => setStatus(q, 'rejected')} className="text-xs px-3 py-1.5 rounded-lg border border-red-800 text-red-400 hover:bg-red-900/20">Rejected</button>}
                      <button onClick={() => { setPayFor(q); setPayForm({ amount: String(Math.max(0, q.balance || q.total)), type: q.paid ? 'balance' : 'advance', method: 'upi', reference: '' }) }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
                        <IndianRupee size={12} /> Record payment
                      </button>
                      <button onClick={() => setEditing({ ...q, packageId: q.packageId || '', travelDate: q.travelDate?.slice(0, 10) || '', validUntil: q.validUntil?.slice(0, 10) || '' })}
                        className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-white/5">Edit</button>
                      <button onClick={() => removeQuote(q)} className="text-xs text-red-400 hover:text-red-300 px-2 py-1.5 ml-auto inline-flex items-center gap-1"><Trash2 size={12} /> Delete</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Quote editor */}
      {tab === 'quotes' && editing && (
        <div className="rounded-2xl p-5 space-y-4" style={PANEL}>
          <div className="flex items-center justify-between">
            <h3 className="text-white font-semibold">{editing.id ? `Edit ${editing.quoteNumber}` : 'New quotation'}</h3>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white text-sm">Cancel</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Customer *</span>
              <input className={inp} style={inpS} value={editing.customerName} onChange={(e) => setEditing({ ...editing, customerName: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Pax</span>
              <input type="number" className={inp} style={inpS} value={editing.pax} onChange={(e) => setEditing({ ...editing, pax: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Phone</span>
              <input className={inp} style={inpS} value={editing.customerPhone || ''} onChange={(e) => setEditing({ ...editing, customerPhone: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Email</span>
              <input className={inp} style={inpS} value={editing.customerEmail || ''} onChange={(e) => setEditing({ ...editing, customerEmail: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Trip</span>
              <select className={inp} style={inpS} value={editing.packageId || ''}
                onChange={(e) => {
                  const p = packages.find((x) => String(x.id) === e.target.value)
                  setEditing((ed: any) => ({
                    ...ed, packageId: e.target.value,
                    items: p && ed.items.length === 1 && !ed.items[0].description
                      ? [{ description: p.title, qty: ed.pax || 1, unitPrice: p.discountedPrice }]
                      : ed.items,
                  }))
                }}>
                <option value="">Custom / none</option>
                {packages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Travel date</span>
              <input type="date" className={inp} style={inpS} value={editing.travelDate || ''} onChange={(e) => setEditing({ ...editing, travelDate: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Valid until</span>
              <input type="date" className={inp} style={inpS} value={editing.validUntil || ''} onChange={(e) => setEditing({ ...editing, validUntil: e.target.value })} />
            </label>
          </div>

          {/* Line items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-slate-400">Line items</span>
              <button onClick={addItem} className="text-[11px] text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"><Plus size={12} /> Add row</button>
            </div>
            <div className="space-y-2">
              {(editing.items || []).map((it: any, i: number) => (
                <div key={i} className="flex gap-2">
                  <input className={inp} style={inpS} placeholder="Description" value={it.description} onChange={(e) => setItem(i, 'description', e.target.value)} />
                  <input type="number" className={`${inp} w-20`} style={inpS} placeholder="Qty" value={it.qty} onChange={(e) => setItem(i, 'qty', e.target.value)} />
                  <input type="number" className={`${inp} w-32`} style={inpS} placeholder="Unit ₹" value={it.unitPrice} onChange={(e) => setItem(i, 'unitPrice', e.target.value)} />
                  <button onClick={() => delItem(i)} className="text-red-400 hover:text-red-300 px-2 flex-shrink-0"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Discount ₹</span>
              <input type="number" className={inp} style={inpS} value={editing.discount} onChange={(e) => setEditing({ ...editing, discount: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">GST %</span>
              <input type="number" className={inp} style={inpS} value={editing.taxPercent} onChange={(e) => setEditing({ ...editing, taxPercent: e.target.value })} />
            </label>
            {preview && (
              <div className="sm:col-span-2 text-right text-xs space-y-0.5">
                <div className="text-slate-400">Subtotal {money(preview.sub)} · GST {money(preview.tax)}</div>
                <div className="text-lg font-bold text-white">{money(preview.total)}</div>
              </div>
            )}
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Terms</span>
            <textarea rows={2} className={inp} style={inpS} value={editing.terms || ''} onChange={(e) => setEditing({ ...editing, terms: e.target.value })} />
          </label>

          <button onClick={saveQuote} disabled={busy}
            className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            <Check size={16} /> {busy ? 'Saving…' : 'Save quotation'}
          </button>
        </div>
      )}

      {/* ══ PAYMENTS ══ */}
      {tab === 'payments' && (
        <div className="rounded-2xl overflow-hidden" style={PANEL}>
          <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-sm font-semibold text-white">All payments</p>
            <p className="text-[11px] text-slate-500">Record payments against a quotation from the Quotations tab.</p>
          </div>
          {payments.length === 0 ? (
            <div className="px-4 py-12 text-center text-slate-500 text-sm">
              <Wallet size={28} className="mx-auto mb-2 text-slate-700" /> No payments recorded yet.
            </div>
          ) : payments.map((p) => (
            <div key={p.id} className="flex items-center gap-3 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">
                  {p.quotation?.customerName || 'Direct'} <span className="text-slate-500 font-mono text-[11px] ml-1">{p.quotation?.quoteNumber || ''}</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  {p.method.toUpperCase()} · {p.type}{p.reference ? ` · ${p.reference}` : ''} · {new Date(p.paidAt).toLocaleDateString('en-IN')}
                </p>
              </div>
              <span className="text-sm font-bold flex-shrink-0" style={{ color: p.type === 'refund' ? '#f87171' : '#22c55e' }}>
                {p.type === 'refund' ? '−' : '+'}{money(p.amount)}
              </span>
              <button onClick={() => removePayment(p)} className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}

      {/* Payment modal */}
      {payFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)' }} onClick={() => setPayFor(null)}>
          <div className="w-full max-w-md rounded-2xl p-5 space-y-3" style={PANEL} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold text-sm">Record payment · {payFor.quoteNumber}</h3>
              <button onClick={() => setPayFor(null)} className="text-slate-400 hover:text-white"><X size={16} /></button>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <AlertCircle size={13} /> Total {money(payFor.total)} · already paid {money(payFor.paid || 0)}
            </div>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Amount ₹ *</span>
              <input type="number" className={inp} style={inpS} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Type</span>
                <select className={inp} style={inpS} value={payForm.type} onChange={(e) => setPayForm({ ...payForm, type: e.target.value })}>
                  <option value="advance">Advance</option><option value="balance">Balance</option><option value="refund">Refund</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Method</span>
                <select className={inp} style={inpS} value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                  {METHODS.map((m) => <option key={m} value={m}>{m.toUpperCase()}</option>)}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-400 mb-1 block">Reference / UTR</span>
              <input className={inp} style={inpS} value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} />
            </label>
            <button onClick={savePayment} disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl disabled:opacity-50" style={{ background: '#E8A33D', color: '#0A0E1A' }}>
              <Check size={16} /> {busy ? 'Saving…' : 'Record payment'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
