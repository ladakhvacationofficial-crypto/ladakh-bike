'use client'
import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { toast } from 'sonner'
import {
  Check, CheckCircle2, Heart, Loader2, Plus, RefreshCw, Trash2, Users, X,
} from 'lucide-react'
import {
  createDepartureAdmin,
  deleteDepartureAdmin,
  deleteReservationAdmin,
  getDeparturesAdmin,
  getPackages,
  getReservationsAdmin,
  updateDepartureAdmin,
  updateReservationStatusAdmin,
} from '@/lib/adminApi'
import type { DepartureMetrics } from '@/types'

interface AdminReservationRow {
  id: number
  reference: string
  name: string
  phone: string
  email?: string | null
  seats: number
  totalAmount: number
  depositDue: number
  status: string
  notes?: string | null
  packageTitle?: string
  startDate?: string
}

interface AdminPackageOption {
  id: number
  title: string
  slug: string
}

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const INPUT_CLS = 'w-full rounded-lg px-3 py-2 text-white text-xs focus:outline-none'
const INPUT_STYLE = { background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' } as const
const money = (n: number) => '₹' + (n || 0).toLocaleString('en-IN')

export default function AdminDeparturesPage() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'batches' | 'reservations'>('batches')
  const [pkgFilter, setPkgFilter] = useState<string>('all')
  const [showCreate, setShowCreate] = useState(false)
  const [draft, setDraft] = useState({
    packageId: '',
    startDate: '',
    endDate: '',
    seats: '30',
    minSeats: '15',
    bookedSeats: '0',
    interestedCount: '0',
    price: '',
    tag: 'fixed-departure',
  })

  const { data: departures = [], isLoading: depsLoading } = useQuery<DepartureMetrics[]>({
    queryKey: ['admin-departures'],
    queryFn: () => getDeparturesAdmin(),
  })

  const { data: reservations = [], isLoading: resLoading } = useQuery<AdminReservationRow[]>({
    queryKey: ['admin-reservations'],
    queryFn: () => getReservationsAdmin(),
  })

  const { data: packages = [] } = useQuery<AdminPackageOption[]>({
    queryKey: ['admin-packages'],
    queryFn: () => getPackages(),
  })

  const reloadAll = () => {
    qc.invalidateQueries({ queryKey: ['admin-departures'] })
    qc.invalidateQueries({ queryKey: ['admin-reservations'] })
  }

  const createMut = useMutation({
    mutationFn: () =>
      createDepartureAdmin({
        packageId: Number(draft.packageId),
        startDate: draft.startDate,
        endDate: draft.endDate,
        seats: Number(draft.seats) || 30,
        minSeats: Number(draft.minSeats) || 15,
        bookedSeats: Number(draft.bookedSeats) || 0,
        interestedCount: Number(draft.interestedCount) || 0,
        ...(draft.price ? { price: Number(draft.price) } : {}),
        ...(draft.tag ? { tag: draft.tag } : {}),
      }),
    onSuccess: (res) => {
      if (!res?.id) {
        toast.error(res?.message || 'Could not create departure')
        return
      }
      toast.success('Fixed departure batch created')
      setShowCreate(false)
      reloadAll()
    },
    onError: () => toast.error('Failed to create departure'),
  })

  const updateDepMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => updateDepartureAdmin(id, data),
    onSuccess: () => {
      toast.success('Batch updated')
      reloadAll()
    },
    onError: () => toast.error('Update failed'),
  })

  const deleteDepMut = useMutation({
    mutationFn: (id: number) => deleteDepartureAdmin(id),
    onSuccess: (res) => {
      if (res?.statusCode >= 400) {
        toast.error(res.message || 'Could not delete batch')
        return
      }
      toast.success('Batch deleted')
      reloadAll()
    },
    onError: () => toast.error('Delete failed'),
  })

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      updateReservationStatusAdmin(id, status),
    onSuccess: () => {
      toast.success('Reservation status updated')
      reloadAll()
    },
    onError: () => toast.error('Status update failed'),
  })

  const delResMut = useMutation({
    mutationFn: (id: number) => deleteReservationAdmin(id),
    onSuccess: () => {
      toast.success('Reservation deleted')
      reloadAll()
    },
  })

  const filteredDeps = useMemo(() => {
    const list = Array.isArray(departures) ? departures : []
    if (pkgFilter === 'all') return list
    return list.filter((d) => d.slug === pkgFilter)
  }, [departures, pkgFilter])

  const totals = useMemo(() => {
    const list = Array.isArray(departures) ? departures : []
    return {
      batches: list.length,
      confirmedGroups: list.filter((d) => d.isConfirmedDeparture).length,
      totalJoined: list.reduce((s, d) => s + (d.joinedTotal || 0), 0),
      totalInterest: list.reduce((s, d) => s + (d.shownInterest || 0), 0),
      activeHolds: (Array.isArray(reservations) ? reservations : []).filter(
        (r) => r.status === 'held',
      ).length,
    }
  }, [departures, reservations])

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-white font-bold text-xl">Fixed Departures &amp; Seat Holds</h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Track riders joined, Min-15 confirmation thresholds, shown interest, and live 45-minute seat holds.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={reloadAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 border border-white/10 hover:text-white"
          >
            <RefreshCw size={13} /> Refresh
          </button>
          <button
            onClick={() => setShowCreate((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}
          >
            <Plus size={14} /> Add Departure
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tnum">
        <div className="rounded-2xl p-4" style={PANEL}>
          <div className="text-xs text-slate-400">Upcoming Batches</div>
          <div className="text-2xl font-bold text-white mt-1">{totals.batches}</div>
          <div className="text-[11px] text-emerald-400 mt-0.5">
            {totals.confirmedGroups} confirmed groups
          </div>
        </div>
        <div className="rounded-2xl p-4" style={PANEL}>
          <div className="text-xs text-slate-400">Riders Joined</div>
          <div className="text-2xl font-bold text-white mt-1">{totals.totalJoined}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Confirmed + Active holds</div>
        </div>
        <div className="rounded-2xl p-4" style={PANEL}>
          <div className="text-xs text-slate-400">Shown Interest</div>
          <div className="text-2xl font-bold text-rose-400 mt-1">{totals.totalInterest}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Across upcoming batches</div>
        </div>
        <div className="rounded-2xl p-4" style={PANEL}>
          <div className="text-xs text-slate-400">Active 45m Holds</div>
          <div className="text-2xl font-bold text-amber-400 mt-1">{totals.activeHolds}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Waiting call confirmation</div>
        </div>
      </div>

      {/* Create Batch Panel */}
      {showCreate && (
        <div className="rounded-2xl p-5 space-y-4" style={PANEL}>
          <div className="flex items-center justify-between">
            <h3 className="text-white font-bold text-sm">New Fixed Departure Date</h3>
            <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Package *</label>
              <select
                className={INPUT_CLS}
                style={INPUT_STYLE}
                value={draft.packageId}
                onChange={(e) => setDraft((d) => ({ ...d, packageId: e.target.value }))}
              >
                <option value="">Select trip…</option>
                {(Array.isArray(packages) ? packages : []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Start Date *</label>
              <input
                type="date"
                className={INPUT_CLS}
                style={INPUT_STYLE}
                value={draft.startDate}
                onChange={(e) => setDraft((d) => ({ ...d, startDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">End Date *</label>
              <input
                type="date"
                className={INPUT_CLS}
                style={INPUT_STYLE}
                value={draft.endDate}
                onChange={(e) => setDraft((d) => ({ ...d, endDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Max Capacity</label>
              <input
                type="number"
                className={INPUT_CLS}
                style={INPUT_STYLE}
                value={draft.seats}
                onChange={(e) => setDraft((d) => ({ ...d, seats: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Min Group (Confirm Threshold)</label>
              <input
                type="number"
                className={INPUT_CLS}
                style={INPUT_STYLE}
                value={draft.minSeats}
                onChange={(e) => setDraft((d) => ({ ...d, minSeats: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Override Price (₹)</label>
              <input
                type="number"
                placeholder="Package default"
                className={INPUT_CLS}
                style={INPUT_STYLE}
                value={draft.price}
                onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
              />
            </div>
          </div>
          <button
            onClick={() => createMut.mutate()}
            disabled={!draft.packageId || !draft.startDate || !draft.endDate || createMut.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}
          >
            {createMut.isPending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            Create Fixed Departure
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('batches')}
            className="px-4 py-2 rounded-xl text-xs font-semibold border transition-colors"
            style={
              tab === 'batches'
                ? { background: '#E8A33D', color: '#0A0E1A', borderColor: 'transparent' }
                : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }
            }
          >
            Batches ({totals.batches})
          </button>
          <button
            onClick={() => setTab('reservations')}
            className="px-4 py-2 rounded-xl text-xs font-semibold border transition-colors"
            style={
              tab === 'reservations'
                ? { background: '#E8A33D', color: '#0A0E1A', borderColor: 'transparent' }
                : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }
            }
          >
            Seat Reservations ({Array.isArray(reservations) ? reservations.length : 0})
          </button>
        </div>

        {tab === 'batches' && (
          <select
            className="rounded-xl px-3 py-2 text-xs text-white"
            style={INPUT_STYLE}
            value={pkgFilter}
            onChange={(e) => setPkgFilter(e.target.value)}
          >
            <option value="all">All Packages</option>
            {(Array.isArray(packages) ? packages : []).map((p) => (
              <option key={p.id} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Content */}
      {tab === 'batches' ? (
        depsLoading ? (
          <div className="text-slate-400 text-sm animate-pulse">Loading fixed departures…</div>
        ) : filteredDeps.length === 0 ? (
          <div className="rounded-2xl p-12 text-center text-slate-500 text-sm" style={PANEL}>
            No upcoming fixed departures found. Seed with <code className="text-amber-400">npm run seed:deluxe</code> or add one above.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDeps.map((d) => (
              <div key={d.id} className="rounded-2xl p-4 space-y-3" style={PANEL}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white font-bold text-sm tnum">
                        {format(new Date(d.startDate), 'dd MMM')} → {format(new Date(d.endDate), 'dd MMM yyyy')}
                      </span>
                      {d.isConfirmedDeparture ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                          <CheckCircle2 size={10} /> Confirmed (Min {d.minGroupSize} met)
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                          Forming ({d.seatsToConfirm} to confirm)
                        </span>
                      )}
                      {d.tag && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                          {d.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-amber-400 mt-1">{d.packageTitle}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 tnum">
                      {money(d.price)} · Joined: {d.joinedTotal}/{d.totalSeats} ({d.confirmedJoined} confirmed + {d.heldSeats} holding) · Shown interest: {d.shownInterest}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap tnum">
                    <button
                      onClick={() =>
                        updateDepMut.mutate({
                          id: d.id,
                          data: { bookedSeats: d.confirmedJoined + 1 },
                        })
                      }
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                      title="Record 1 offline rider join"
                    >
                      <Users size={12} className="inline mr-1" /> +1 Joined
                    </button>
                    <button
                      onClick={() =>
                        updateDepMut.mutate({
                          id: d.id,
                          data: { interestedCount: (d.baseInterestedCount ?? d.shownInterest ?? 0) + 1 },
                        })
                      }
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                      title="Record +1 offline interest"
                    >
                      <Heart size={12} className="inline mr-1" /> +1 Interest
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete departure ${format(new Date(d.startDate), 'dd MMM')}?`)) {
                          deleteDepMut.mutate(d.id)
                        }
                      }}
                      className="text-xs px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Fill bar */}
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div
                    style={{
                      width: `${d.fill}%`,
                      height: '100%',
                      background: d.isConfirmedDeparture ? '#22c55e' : '#38bdf8',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )
      ) : resLoading ? (
        <div className="text-slate-400 text-sm animate-pulse">Loading seat holds…</div>
      ) : (
        <div className="space-y-3">
          {(Array.isArray(reservations) ? reservations : []).map((r) => (
            <div key={r.id} className="rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap" style={PANEL}>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-amber-400 font-bold">{r.reference}</span>
                  <span className="text-white font-semibold text-sm">{r.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-200 capitalize">
                    {r.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 tnum">
                  {r.packageTitle} · {r.startDate ? format(new Date(r.startDate), 'dd MMM yyyy') : ''} · {r.seats}{' '}
                  seat(s) · {money(r.totalAmount)} ({money(r.depositDue)} deposit)
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {r.phone} {r.email ? `· ${r.email}` : ''} {r.notes ? `· ${r.notes}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {r.status !== 'confirmed' && (
                  <button
                    onClick={() => statusMut.mutate({ id: r.id, status: 'confirmed' })}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-green-600/20 text-green-400 border border-green-500/30 hover:bg-green-600/30"
                  >
                    Confirm Seat
                  </button>
                )}
                {r.status !== 'cancelled' && (
                  <button
                    onClick={() => statusMut.mutate({ id: r.id, status: 'cancelled' })}
                    className="text-xs px-3 py-1.5 rounded-lg border border-red-700/40 text-red-400 hover:bg-red-900/20"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={() => confirm(`Delete ${r.reference}?`) && delResMut.mutate(r.id)}
                  className="text-xs p-1.5 text-slate-500 hover:text-red-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
