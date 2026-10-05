'use client'
import { useEffect, useState, useCallback } from 'react'
import {
  CalendarDays, Users, Check, X, Loader2, ShieldCheck, Timer, ArrowRight, Phone,
} from 'lucide-react'
import { SITE } from '@/lib/siteData'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
const money = (n: number) => '₹' + (n || 0).toLocaleString('en-IN')
const dateFmt = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

type Dep = {
  id: number; packageTitle: string; slug: string; duration: string
  startDate: string; endDate: string; startLocation?: string; endLocation?: string
  price: number; depositPerSeat: number; depositPct: number
  totalSeats: number; bookedSeats: number; heldSeats: number
  available: number; fill: number; daysOut: number
  isFillingFast: boolean; isAlmostFull: boolean; isSoldOut: boolean; holdMinutes: number
  tag?: string | null
}

/** Fill bar — the "progress counter". Colour is derived from real occupancy. */
function FillBar({ fill, available, total }: { fill: number; available: number; total: number }) {
  const colour = fill >= 80 ? '#dc2626' : fill >= 55 ? '#E8A33D' : '#16a34a'
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-semibold text-gray-600">
          {total - available} of {total} seats booked
        </span>
        <span className="text-[11px] font-bold tnum" style={{ color: colour }}>{fill}% full</span>
      </div>
      <div
        className="h-2 rounded-full overflow-hidden"
        style={{ background: 'rgba(10,22,40,.08)' }}
        role="progressbar" aria-valuenow={fill} aria-valuemin={0} aria-valuemax={100}
        aria-label={`${fill} percent of seats booked`}
      >
        <div
          style={{
            width: `${fill}%`, height: '100%', background: colour,
            borderRadius: 'inherit',
            transition: 'width 900ms cubic-bezier(.16,1,.3,1), background-color 300ms',
          }}
        />
      </div>
    </div>
  )
}

function Countdown({ until, onExpire }: { until: string; onExpire: () => void }) {
  const [left, setLeft] = useState(() => new Date(until).getTime() - Date.now())
  useEffect(() => {
    const t = setInterval(() => {
      const ms = new Date(until).getTime() - Date.now()
      setLeft(ms)
      if (ms <= 0) { clearInterval(t); onExpire() }
    }, 1000)
    return () => clearInterval(t)
  }, [until, onExpire])
  if (left <= 0) return <span>expired</span>
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000)
  return <span className="tnum font-bold">{m}:{String(s).padStart(2, '0')}</span>
}

export default function SeatReservation({ slug }: { slug?: string }) {
  const [deps, setDeps] = useState<Dep[]>([])
  const [loading, setLoading] = useState(true)
  const [picked, setPicked] = useState<Dep | null>(null)
  const [seats, setSeats] = useState(1)
  const [form, setForm] = useState({ name: '', phone: '', email: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<any>(null)

  const load = useCallback(() => {
    fetch(`${API}/departures${slug ? `?slug=${encodeURIComponent(slug)}` : ''}`)
      .then(r => r.ok ? r.json() : [])
      .then(d => setDeps(Array.isArray(d) ? d : []))
      .catch(() => setDeps([]))
      .finally(() => setLoading(false))
  }, [slug])

  // Poll so availability stays genuinely live while the page is open.
  useEffect(() => {
    load()
    const t = setInterval(load, 45000)
    return () => clearInterval(t)
  }, [load])

  const submit = async () => {
    if (!picked) return
    if (!form.name.trim() || !form.phone.trim()) { setError('Name and phone are required'); return }
    setBusy(true); setError(null)
    try {
      const res = await fetch(`${API}/reservations`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ departureId: picked.id, seats, ...form }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Could not reserve those seats')
      setDone(data); setPicked(null); load()
    } catch (e: any) {
      setError(e.message); load()   // refresh — the seat may have just gone
    }
    setBusy(false)
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map(i => <div key={i} className="skeleton" style={{ height: 92 }} />)}
      </div>
    )
  }

  if (!deps.length) {
    return (
      <div className="rounded-2xl border border-gray-200 p-8 text-center">
        <CalendarDays size={26} className="mx-auto mb-2 text-gray-300" />
        <p className="text-gray-700 font-semibold text-sm">No scheduled departures right now</p>
        <p className="text-gray-500 text-xs mt-1">Tell us your dates and we&apos;ll open a batch around them.</p>
        <a href={`https://wa.me/${SITE.whatsapp}?text=Hi, I want to plan a Ladakh trip`}
          target="_blank" rel="noopener noreferrer"
          className="btn-primary text-sm mt-4">Ask for a date</a>
      </div>
    )
  }

  // ── Confirmation ───────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="rounded-2xl p-6 text-center" style={{ background: 'rgba(22,163,74,.06)', border: '1px solid rgba(22,163,74,.25)' }}>
        <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ background: '#16a34a' }}>
          <Check size={22} color="#fff" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg">Seat held</h3>
        <p className="text-sm text-gray-600 mt-1">
          {done.seats} seat{done.seats > 1 ? 's' : ''} on <strong>{done.packageTitle}</strong>
        </p>
        <p className="font-mono text-xs text-gray-500 mt-2">Reference {done.reference}</p>

        <div className="rounded-xl bg-white border border-gray-200 p-4 mt-4 text-left text-sm">
          <div className="flex justify-between py-1"><span className="text-gray-500">Departs</span><span className="font-medium">{dateFmt(done.startDate)}</span></div>
          <div className="flex justify-between py-1"><span className="text-gray-500">Total</span><span className="font-bold tnum">{money(done.totalAmount)}</span></div>
          <div className="flex justify-between py-1" style={{ color: '#1B4FE4' }}>
            <span>Deposit to confirm</span><span className="font-bold tnum">{money(done.depositDue)}</span>
          </div>
        </div>

        <p className="text-xs text-gray-600 mt-3 inline-flex items-center gap-1.5">
          <Timer size={13} /> Held for {done.holdMinutes} minutes —{' '}
          <Countdown until={done.holdExpiresAt} onExpire={() => { setDone(null); load() }} /> left
        </p>
        <p className="text-xs text-gray-500 mt-2">
          We&apos;ll call you to confirm. The seat releases automatically if we can&apos;t reach you.
        </p>
        <div className="flex gap-2 justify-center mt-4">
          <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi, I reserved ${done.seats} seat(s) — ref ${done.reference}`)}`}
            target="_blank" rel="noopener noreferrer"
            className="text-xs font-bold text-white px-4 py-2.5 rounded-xl" style={{ background: '#25D366' }}>
            Confirm on WhatsApp
          </a>
          <a href={`tel:${SITE.phoneHref}`}
            className="text-xs font-bold px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 inline-flex items-center gap-1.5">
            <Phone size={13} /> Call us
          </a>
        </div>
      </div>
    )
  }

  // ── Departure list ─────────────────────────────────────────────────────
  return (
    <div className="space-y-3">
      {deps.map(d => {
        const isOpen = picked?.id === d.id
        return (
          <div key={d.id}
            className={`rounded-2xl border transition-all ${isOpen ? 'border-blue-400' : 'border-gray-200'}`}
            style={{ boxShadow: isOpen ? 'var(--shadow-lg)' : 'var(--shadow-xs)' }}>

            <div className="p-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0 flex-1" style={{ minWidth: 200 }}>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-bold text-gray-900">{dateFmt(d.startDate)}</span>
                    <span className="text-gray-400 text-xs">→ {dateFmt(d.endDate)}</span>
                    {d.tag === 'women-only' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(219,39,119,.12)', color: '#be185d' }}>
                        WOMEN-ONLY BATCH
                      </span>
                    )}
                    {d.isSoldOut && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">SOLD OUT</span>
                    )}
                    {!d.isSoldOut && d.isAlmostFull && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(220,38,38,.1)', color: '#dc2626' }}>
                        ONLY {d.available} LEFT
                      </span>
                    )}
                    {!d.isSoldOut && !d.isAlmostFull && d.isFillingFast && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(232,163,61,.14)', color: '#b45309' }}>
                        FILLING FAST
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {d.duration}
                    {d.startLocation ? ` · ${d.startLocation} to ${d.endLocation || d.startLocation}` : ''}
                    {d.daysOut > 0 ? ` · in ${d.daysOut} days` : ''}
                  </p>
                  {d.heldSeats > 0 && !d.isSoldOut && (
                    <p className="text-[11px] mt-1 inline-flex items-center gap-1.5" style={{ color: '#b45309' }}>
                      <span className="pulse-dot" style={{ background: '#E8A33D' }} />
                      {d.heldSeats} seat{d.heldSeats > 1 ? 's' : ''} being held right now
                    </p>
                  )}
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-bold text-gray-900 tnum">{money(d.price)}</div>
                  <div className="text-[10px] text-gray-400">per rider</div>
                  <div className="text-[11px] mt-0.5" style={{ color: '#1B4FE4' }}>
                    {money(d.depositPerSeat)} to hold
                  </div>
                </div>
              </div>

              <div className="mt-3"><FillBar fill={d.fill} available={d.available} total={d.totalSeats} /></div>

              {!isOpen && (
                <button
                  onClick={() => { setPicked(d); setSeats(1); setError(null) }}
                  disabled={d.isSoldOut}
                  className="btn-primary w-full text-sm mt-3 disabled:opacity-40"
                  style={d.isSoldOut ? { background: '#cbd0da', boxShadow: 'none' } : undefined}>
                  {d.isSoldOut ? 'Sold out' : 'Reserve my seat'}
                </button>
              )}
            </div>

            {/* Reservation form */}
            {isOpen && (
              <div className="px-4 pb-4 pt-1 border-t border-gray-100">
                <div className="flex items-center justify-between mb-3 mt-3">
                  <span className="text-xs font-semibold text-gray-600">How many seats?</span>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setSeats(s => Math.max(1, s - 1))}
                      className="w-8 h-8 rounded-lg border border-gray-200 font-bold text-gray-600 press">−</button>
                    <span className="w-6 text-center font-bold tnum">{seats}</span>
                    <button onClick={() => setSeats(s => Math.min(d.available, s + 1))}
                      className="w-8 h-8 rounded-lg border border-gray-200 font-bold text-gray-600 press">+</button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-2 mb-3">
                  <input placeholder="Your name *" value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400" />
                  <input placeholder="Phone *" type="tel" value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400" />
                  <input placeholder="Email (optional)" type="email" value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400" />
                </div>

                <div className="rounded-xl bg-gray-50 border border-gray-100 p-3 text-sm mb-3">
                  <div className="flex justify-between py-0.5">
                    <span className="text-gray-500">{seats} × {money(d.price)}</span>
                    <span className="font-semibold tnum">{money(d.price * seats)}</span>
                  </div>
                  <div className="flex justify-between py-0.5 font-bold" style={{ color: '#1B4FE4' }}>
                    <span>Deposit now ({d.depositPct}%)</span>
                    <span className="tnum">{money(d.depositPerSeat * seats)}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1.5">Balance due before departure.</p>
                </div>

                {error && (
                  <p className="text-xs mb-3 px-3 py-2 rounded-lg inline-flex items-center gap-1.5"
                    style={{ background: 'rgba(220,38,38,.07)', color: '#b91c1c' }}>
                    <X size={13} /> {error}
                  </p>
                )}

                <div className="flex gap-2">
                  <button onClick={submit} disabled={busy} className="btn-primary flex-1 text-sm disabled:opacity-50">
                    {busy
                      ? <span className="inline-flex items-center gap-2"><Loader2 size={15} className="animate-spin" /> Holding…</span>
                      : `Hold ${seats} seat${seats > 1 ? 's' : ''} for ${d.holdMinutes} min`}
                  </button>
                  <button onClick={() => { setPicked(null); setError(null) }}
                    className="px-4 text-sm text-gray-500 hover:text-gray-800">Cancel</button>
                </div>

                <p className="text-[11px] text-gray-500 mt-2.5 inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} color="#16a34a" />
                  No payment now — we hold the seat and call you to confirm.
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
