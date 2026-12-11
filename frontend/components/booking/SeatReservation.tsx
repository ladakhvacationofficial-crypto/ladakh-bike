'use client'
import { useEffect, useMemo, useState, useCallback, useSyncExternalStore } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { toast } from 'sonner'
import {
  Bell, CalendarDays, Check, CheckCircle2, Compass, Heart, Loader2,
  MapPin, Phone, ShieldCheck, Timer, Users, X,
} from 'lucide-react'
import { SITE } from '@/lib/siteData'
import {
  createReservation, fetchDepartures, fetchDeparturesSummary, toggleDepartureInterest,
} from '@/lib/api'
import type { DepartureMetrics, RiderTierOption } from '@/types'
import {
  DepartureArcDial, getStageVisual, GroupThresholdBar,
  InterestToggleButton, SeasonDemandDashboard,
} from './DepartureMeter'

const money = (n: number) => '₹' + (n || 0).toLocaleString('en-IN')
const dateFmt = (d: string) => format(new Date(d), 'd MMM yyyy')

function getOrCreateVisitorKey(): string {
  if (typeof window === 'undefined') return 'ssr'
  const KEY = 'wtl_visitor_id'
  let existing = window.localStorage.getItem(KEY)
  if (!existing) {
    existing =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    window.localStorage.setItem(KEY, existing)
  }
  return existing
}

const reserveSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().min(7, 'Enter a valid phone / WhatsApp number'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .optional()
    .or(z.literal('')),
  notes: z.string().max(400).optional().or(z.literal('')),
})

type ReserveValues = z.infer<typeof reserveSchema>

const interestLeadSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required'),
  phone: z.string().trim().min(7, 'Enter a valid WhatsApp / phone number'),
  riderMode: z.string().optional(),
})

type InterestLeadValues = z.infer<typeof interestLeadSchema>

function Countdown({ until, onExpire }: { until: string; onExpire: () => void }) {
  const [left, setLeft] = useState(() => new Date(until).getTime() - Date.now())
  useEffect(() => {
    const t = setInterval(() => {
      const ms = new Date(until).getTime() - Date.now()
      setLeft(ms)
      if (ms <= 0) {
        clearInterval(t)
        onExpire()
      }
    }, 1000)
    return () => clearInterval(t)
  }, [until, onExpire])

  if (left <= 0) return <span>expired</span>
  const m = Math.floor(left / 60000)
  const s = Math.floor((left % 60000) / 1000)
  return (
    <span className="tnum font-bold">
      {m}:{String(s).padStart(2, '0')}
    </span>
  )
}

interface HoldConfirmation {
  reference: string
  packageTitle: string
  riderLabel?: string | null
  seats: number
  startDate: string
  totalAmount: number
  depositDue: number
  holdMinutes: number
  holdExpiresAt: string
}

const emptySubscribe = () => () => {}

function HoldSeatForm({
  dep,
  onSuccess,
  onCancel,
}: {
  dep: DepartureMetrics
  onSuccess: (resData: HoldConfirmation) => void
  onCancel: () => void
}) {
  const tiers: RiderTierOption[] =
    dep.riderOptions && dep.riderOptions.length > 0
      ? dep.riderOptions
      : [{ key: 'dual', label: 'Standard Rider', bike: 'RE Himalayan', price: dep.price, included: true }]

  const [seats, setSeats] = useState(1)
  const [selectedTierKey, setSelectedTierKey] = useState(tiers[0].key)
  const selectedTier = tiers.find((t) => t.key === selectedTierKey) || tiers[0]

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReserveValues>({
    resolver: zodResolver(reserveSchema),
    defaultValues: { name: '', phone: '', email: '', notes: '' },
  })

  const reserveMutation = useMutation({
    mutationFn: (vals: ReserveValues) =>
      createReservation({
        departureId: dep.id,
        seats,
        name: vals.name,
        phone: vals.phone,
        email: vals.email || undefined,
        riderMode: selectedTier.key,
        notes: vals.notes || undefined,
      }),
    onSuccess: (data) => {
      toast.success(`Held ${seats} seat${seats > 1 ? 's' : ''} · Ref ${data.reference}`)
      onSuccess(data)
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string | string[] } }; message?: string }
      const msg = e?.response?.data?.message || e?.message || 'Could not hold those seats'
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg)
    },
  })

  const totalCost = selectedTier.price * seats
  const gstAmount = Math.round(totalCost * 0.05)
  const depositTotal = dep.depositPerSeat * seats

  return (
    <form
      onSubmit={handleSubmit((v) => reserveMutation.mutate(v))}
      className="px-4 pb-5 pt-3 border-t border-gray-100 bg-slate-50/40"
    >
      {/* Rider tier picker */}
      {tiers.length > 1 && (
        <div className="mb-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">
            Select Rider Type (+5% GST)
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            {tiers.map((tier) => {
              const active = tier.key === selectedTier.key
              return (
                <button
                  key={tier.key}
                  type="button"
                  onClick={() => setSelectedTierKey(tier.key)}
                  className={`text-left rounded-xl px-3 py-2 border text-xs transition-all ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 text-gray-900 shadow-xs'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold truncate">{tier.label}</span>
                    <span className="font-extrabold text-blue-700 tnum flex-shrink-0">
                      {money(tier.price)}
                    </span>
                  </div>
                  {tier.note && <p className="text-[10px] text-gray-500 mt-0.5 truncate">{tier.note}</p>}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Seat stepper */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-gray-700">How many riders / seats?</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSeats((s) => Math.max(1, s - 1))}
            className="w-8 h-8 rounded-lg border border-gray-200 bg-white font-bold text-gray-700 press"
          >
            −
          </button>
          <span className="w-6 text-center font-bold tnum">{seats}</span>
          <button
            type="button"
            onClick={() => setSeats((s) => Math.min(Math.min(10, dep.available), s + 1))}
            className="w-8 h-8 rounded-lg border border-gray-200 bg-white font-bold text-gray-700 press"
          >
            +
          </button>
        </div>
      </div>

      {/* Contact inputs */}
      <div className="grid sm:grid-cols-3 gap-2 mb-3">
        <div>
          <input
            placeholder="Your name *"
            {...register('name')}
            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          />
          {errors.name && <p className="text-[11px] text-red-600 mt-0.5">{errors.name.message}</p>}
        </div>
        <div>
          <input
            placeholder="Phone / WhatsApp *"
            type="tel"
            {...register('phone')}
            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          />
          {errors.phone && <p className="text-[11px] text-red-600 mt-0.5">{errors.phone.message}</p>}
        </div>
        <div>
          <input
            placeholder="Email (optional)"
            type="email"
            {...register('email')}
            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          />
          {errors.email && <p className="text-[11px] text-red-600 mt-0.5">{errors.email.message}</p>}
        </div>
      </div>

      {/* Price breakdown */}
      <div className="rounded-xl bg-white border border-gray-200 p-3 text-sm mb-3 tnum">
        <div className="flex justify-between py-0.5">
          <span className="text-gray-500">
            {seats} × {money(selectedTier.price)} ({selectedTier.bike})
          </span>
          <span className="font-semibold text-gray-900">{money(totalCost)}</span>
        </div>
        <div className="flex justify-between py-0.5 text-xs text-gray-500">
          <span>Estimated GST (5%)</span>
          <span>{money(gstAmount)}</span>
        </div>
        <div className="flex justify-between py-1 mt-1 border-t border-gray-100 font-bold" style={{ color: '#1B4FE4' }}>
          <span>Deposit due to lock slot ({money(dep.depositPerSeat)}/person)</span>
          <span>{money(depositTotal)}</span>
        </div>
        <p className="text-[11px] text-gray-500 mt-1">
          Balance due 15 days before departure. One-time complimentary date reschedule before 15 days.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={reserveMutation.isPending}
          className="btn-primary flex-1 text-sm disabled:opacity-50"
        >
          {reserveMutation.isPending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin" /> Locking Hold…
            </span>
          ) : (
            `Hold ${seats} seat${seats > 1 ? 's' : ''} for ${dep.holdMinutes} min`
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 text-sm text-gray-500 hover:text-gray-900"
        >
          Cancel
        </button>
      </div>

      <p className="text-[11px] text-gray-500 mt-2.5 inline-flex items-center gap-1.5">
        <ShieldCheck size={13} color="#16a34a" />
        Zero payment online right now — we hold your slot for {dep.holdMinutes} min and call to confirm.
      </p>
    </form>
  )
}

function BatchInterestCapture({
  dep,
  visitorKey,
  onDone,
}: {
  dep: DepartureMetrics
  visitorKey: string
  onDone: () => void
}) {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InterestLeadValues>({
    resolver: zodResolver(interestLeadSchema),
    defaultValues: { name: '', phone: '', riderMode: 'dual' },
  })

  const mut = useMutation({
    mutationFn: (v: InterestLeadValues) =>
      toggleDepartureInterest(dep.id, {
        visitorKey,
        action: 'add',
        name: v.name,
        phone: v.phone,
        riderMode: v.riderMode,
        source: 'waitlist',
      }),
    onSuccess: () => {
      toast.success('Batch alerts enabled — our ride captain team will share updates')
      queryClient.invalidateQueries({ queryKey: ['departures'] })
      queryClient.invalidateQueries({ queryKey: ['departures-summary'] })
      onDone()
    },
    onError: () => toast.error('Could not save your alert request'),
  })

  return (
    <form
      onSubmit={handleSubmit((v) => mut.mutate(v))}
      className="px-4 pb-4 pt-3 border-t border-gray-100 bg-amber-50/40"
    >
      <p className="text-xs font-bold text-gray-800 mb-2">
        Track this batch &amp; get WhatsApp updates when seats fill:
      </p>
      <div className="grid sm:grid-cols-3 gap-2">
        <div>
          <input
            placeholder="Your name *"
            {...register('name')}
            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
          />
          {errors.name && <p className="text-[10px] text-red-600 mt-0.5">{errors.name.message}</p>}
        </div>
        <div>
          <input
            placeholder="WhatsApp / Phone *"
            {...register('phone')}
            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
          />
          {errors.phone && <p className="text-[10px] text-red-600 mt-0.5">{errors.phone.message}</p>}
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={mut.isPending}
            className="flex-1 bg-slate-900 text-white text-xs font-bold px-3 py-2 rounded-xl hover:bg-slate-800 disabled:opacity-50"
          >
            {mut.isPending ? 'Saving…' : 'Notify Me'}
          </button>
          <button
            type="button"
            onClick={onDone}
            className="p-2 text-gray-500 hover:text-gray-800"
            aria-label="Close alert form"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </form>
  )
}

export default function SeatReservation({
  slug,
  showDashboard = true,
}: {
  slug?: string
  showDashboard?: boolean
}) {
  const queryClient = useQueryClient()
  const visitorKey = useSyncExternalStore(
    emptySubscribe,
    () => getOrCreateVisitorKey(),
    () => '',
  )
  const [routeFilter, setRouteFilter] = useState('All')
  const [monthFilter, setMonthFilter] = useState('All')
  const [stageFilter, setStageFilter] = useState<'all' | 'confirmed' | 'filling'>('all')
  const [spotlightId, setSpotlightId] = useState<number | null>(null)
  const [pickedId, setPickedId] = useState<number | null>(null)
  const [interestFormId, setInterestFormId] = useState<number | null>(null)
  const [done, setDone] = useState<HoldConfirmation | null>(null)

  const { data: deps = [], isLoading } = useQuery({
    queryKey: ['departures', slug || 'all', visitorKey || 'init'],
    queryFn: () =>
      fetchDepartures({
        ...(slug ? { slug } : {}),
        ...(visitorKey ? { visitorKey } : {}),
      }),
    refetchInterval: 30_000,
  })

  const { data: summary } = useQuery({
    queryKey: ['departures-summary', slug || 'all'],
    queryFn: () => fetchDeparturesSummary(slug),
    refetchInterval: 30_000,
  })

  const interestMutation = useMutation({
    mutationFn: (depId: number) =>
      toggleDepartureInterest(depId, {
        visitorKey: visitorKey || getOrCreateVisitorKey(),
        action: 'toggle',
        source: 'meter',
      }),
    onMutate: async (depId) => {
      const qk = ['departures', slug || 'all', visitorKey || 'init']
      await queryClient.cancelQueries({ queryKey: qk })
      const prev = queryClient.getQueryData<DepartureMetrics[]>(qk)
      queryClient.setQueryData<DepartureMetrics[]>(qk, (old) =>
        (old || []).map((d) => {
          if (d.id !== depId) return d
          const nextInt = !d.userInterested
          return {
            ...d,
            userInterested: nextInt,
            shownInterest: Math.max(0, d.shownInterest + (nextInt ? 1 : -1)),
          }
        }),
      )
      return { prev, qk }
    },
    onSuccess: (res) => {
      toast.success(
        res.userInterested
          ? `Added to your interested batches (${res.shownInterest} total interested)`
          : 'Removed from your interested batches',
      )
      queryClient.invalidateQueries({ queryKey: ['departures-summary'] })
    },
    onError: (_err, _depId, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(ctx.qk, ctx.prev)
      toast.error('Could not update batch interest')
    },
  })

  const routes = useMemo(() => {
    const set = new Set<string>()
    for (const d of deps) if (d.route) set.add(d.route)
    return ['All', ...Array.from(set)]
  }, [deps])

  const months = useMemo(() => {
    const ordered = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
    const present = new Set(
      deps.map((d) => format(new Date(d.startDate), 'MMM')),
    )
    return ['All', ...ordered.filter((m) => present.has(m))]
  }, [deps])

  const filtered = useMemo(() => {
    return deps.filter((d) => {
      if (routeFilter !== 'All' && d.route !== routeFilter) return false
      if (monthFilter !== 'All' && format(new Date(d.startDate), 'MMM') !== monthFilter) {
        return false
      }
      if (stageFilter === 'confirmed' && !d.isConfirmedDeparture) return false
      if (stageFilter === 'filling' && !d.isFillingFast && !d.isAlmostFull) return false
      return true
    })
  }, [deps, routeFilter, monthFilter, stageFilter])

  const spotlight = useMemo(
    () =>
      filtered.find((d) => d.id === spotlightId) ||
      filtered[0] ||
      deps[0] ||
      null,
    [filtered, deps, spotlightId],
  )

  const handleReserveDone = useCallback(
    (resData: HoldConfirmation) => {
      setDone(resData)
      setPickedId(null)
      queryClient.invalidateQueries({ queryKey: ['departures'] })
      queryClient.invalidateQueries({ queryKey: ['departures-summary'] })
    },
    [queryClient],
  )

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton" style={{ height: 112 }} />
        ))}
      </div>
    )
  }

  if (!deps.length) {
    return (
      <div className="rounded-2xl border border-gray-200 p-8 text-center">
        <CalendarDays size={26} className="mx-auto mb-2 text-gray-300" />
        <p className="text-gray-700 font-semibold text-sm">No scheduled departures right now</p>
        <p className="text-gray-500 text-xs mt-1">
          Tell us your preferred dates and we&apos;ll open a batch around them.
        </p>
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=Hi, I want to plan a Ladakh bike trip`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary text-sm mt-4"
        >
          Ask for a date
        </a>
      </div>
    )
  }

  // ── Hold confirmation card ────────────────────────────────────────────────
  if (done) {
    return (
      <div
        className="rounded-2xl p-6 text-center"
        style={{ background: 'rgba(22,163,74,.06)', border: '1px solid rgba(22,163,74,.25)' }}
      >
        <div
          className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
          style={{ background: '#16a34a' }}
        >
          <Check size={22} color="#fff" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg">Seat held cleanly</h3>
        <p className="text-sm text-gray-600 mt-1">
          {done.seats} seat{done.seats > 1 ? 's' : ''} on <strong>{done.packageTitle}</strong>
          {done.riderLabel ? ` · ${done.riderLabel}` : ''}
        </p>
        <p className="font-mono text-xs text-gray-500 mt-2">Reference {done.reference}</p>

        <div className="rounded-xl bg-white border border-gray-200 p-4 mt-4 text-left text-sm tnum max-w-md mx-auto">
          <div className="flex justify-between py-1">
            <span className="text-gray-500">Departs</span>
            <span className="font-medium">{dateFmt(done.startDate)}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-gray-500">Package Total (ex. GST)</span>
            <span className="font-bold">{money(done.totalAmount)}</span>
          </div>
          <div className="flex justify-between py-1" style={{ color: '#1B4FE4' }}>
            <span>Deposit to confirm</span>
            <span className="font-bold">{money(done.depositDue)}</span>
          </div>
        </div>

        <p className="text-xs text-gray-600 mt-3 inline-flex items-center gap-1.5">
          <Timer size={13} /> Held for {done.holdMinutes} minutes —{' '}
          <Countdown
            until={done.holdExpiresAt}
            onExpire={() => {
              setDone(null)
              queryClient.invalidateQueries({ queryKey: ['departures'] })
            }}
          />{' '}
          left
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Our Leh desk will call you shortly to confirm. Unconfirmed holds release automatically.
        </p>
        <div className="flex gap-2 justify-center mt-4 flex-wrap">
          <a
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
              `Hi, I reserved ${done.seats} seat(s) (${done.riderLabel || 'Fixed Departure'}) — ref ${done.reference}`,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-white px-4 py-2.5 rounded-xl"
            style={{ background: '#25D366' }}
          >
            Confirm on WhatsApp
          </a>
          <a
            href={`tel:${SITE.phoneHref}`}
            className="text-xs font-bold px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 inline-flex items-center gap-1.5"
          >
            <Phone size={13} /> Call us
          </a>
          <button
            type="button"
            onClick={() => setDone(null)}
            className="text-xs font-semibold px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100"
          >
            View all departures
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Season-wide Telemetry Summary Bar */}
      {showDashboard && summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tnum">
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <CalendarDays size={14} color="#1B4FE4" /> Scheduled Batches
            </div>
            <div className="text-2xl font-extrabold text-gray-900">{summary.totalBatches}</div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              {summary.guaranteedBatches} confirmed departures
            </div>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Users size={14} color="#16a34a" /> Riders Joined
            </div>
            <div className="text-2xl font-extrabold text-gray-900">{summary.totalJoined}</div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              {summary.totalConfirmed} confirmed · {summary.totalHeld} holding
            </div>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Heart size={14} color="#e11d48" /> Shown Interest
            </div>
            <div className="text-2xl font-extrabold text-rose-600">{summary.totalShownInterest}</div>
            <div className="text-[11px] text-gray-500 mt-0.5">Live rider waitlist &amp; trackers</div>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Compass size={14} color="#E8A33D" /> Open Slots Left
            </div>
            <div className="text-2xl font-extrabold text-gray-900">{summary.totalSeatsAvailable}</div>
            <div className="text-[11px] text-gray-500 mt-0.5">Across {summary.totalSeatsCapacity} max slots</div>
          </div>
        </div>
      )}

      {/* Interactive Apache ECharts Season Demand + Spotlight Dial */}
      {showDashboard && filtered.length > 0 && (
        <SeasonDemandDashboard
          departures={filtered}
          spotlight={spotlight}
          onSelectSpotlight={(id) => setSpotlightId(id)}
        />
      )}

      {/* Route, Month & Stage Filters */}
      {(routes.length > 2 || months.length > 2) && (
        <div className="rounded-2xl border border-gray-200 bg-white p-3.5 space-y-3">
          {routes.length > 2 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1">
                Route
              </span>
              {routes.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRouteFilter(r)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                    routeFilter === r
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1">
                Month
              </span>
              {months.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthFilter(m)}
                  className={`text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${
                    monthFilter === m
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-slate-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  ['all', 'All Status'],
                  ['confirmed', 'Confirmed Group'],
                  ['filling', 'Filling Fast'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setStageFilter(k)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                    stageFilter === k
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-white text-gray-500 border-gray-200'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Batch Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
          No batches match those filters.{' '}
          <button
            type="button"
            onClick={() => {
              setRouteFilter('All')
              setMonthFilter('All')
              setStageFilter('all')
            }}
            className="text-blue-600 font-semibold underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((d) => {
            const isReserveOpen = pickedId === d.id
            const isInterestOpen = interestFormId === d.id
            const stage = getStageVisual(d)

            return (
              <div
                key={d.id}
                onMouseEnter={() => showDashboard && setSpotlightId(d.id)}
                className={`rounded-2xl border bg-white transition-all overflow-hidden ${
                  isReserveOpen ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    {/* Left: Batch Identity + Route + Status */}
                    <div className="min-w-0 flex-1" style={{ minWidth: 230 }}>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-bold text-gray-900 text-base tnum">
                          {format(new Date(d.startDate), 'dd MMM')} → {format(new Date(d.endDate), 'dd MMM yyyy')}
                        </span>
                        <span
                          className="text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
                          style={{ background: stage.bg, color: stage.color }}
                        >
                          {d.isConfirmedDeparture && <CheckCircle2 size={10} />}
                          {stage.label}
                        </span>
                        {d.tag === 'women-only' && (
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(219,39,119,.12)', color: '#be185d' }}
                          >
                            WOMEN-ONLY
                          </span>
                        )}
                        {d.tag === 'early-season' && (
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(234,179,8,.14)', color: '#854d0e' }}
                            title="April Umling La pass access depends on BRO snow clearance"
                          >
                            EARLY SEASON · WEATHER PERMITTING
                          </span>
                        )}
                      </div>

                      {!slug && d.packageTitle && (
                        <p className="text-xs font-semibold text-blue-700 mb-0.5 truncate">
                          {d.packageTitle}
                        </p>
                      )}

                      <p className="text-xs text-gray-500 inline-flex items-center gap-1.5 flex-wrap">
                        <span>{d.duration}</span>
                        {d.startLocation && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5">
                              <MapPin size={11} /> {d.startLocation} → {d.endLocation || d.startLocation}
                            </span>
                          </>
                        )}
                        {d.daysOut > 0 && (
                          <>
                            <span>·</span>
                            <span>Starts in {d.daysOut} days</span>
                          </>
                        )}
                      </p>

                      {d.riderOptions && d.riderOptions.length > 1 && (
                        <div className="flex items-center gap-1.5 flex-wrap mt-2">
                          {d.riderOptions.map((tier) => (
                            <span
                              key={tier.key}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 tnum"
                            >
                              {tier.label.split('(')[0].trim()}: {money(tier.price)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Middle: Tachometer Arc Dial */}
                    <DepartureArcDial
                      joined={d.joinedTotal}
                      total={d.totalSeats}
                      minGroup={d.minGroupSize}
                      color={stage.track}
                    />

                    {/* Right: Price & Deposit */}
                    <div className="text-right flex-shrink-0 tnum">
                      <div className="text-lg font-extrabold text-gray-900">{money(d.price)}</div>
                      <div className="text-[10px] text-gray-400">Dual Rider + 5% GST</div>
                      <div className="text-[11px] font-semibold mt-0.5" style={{ color: '#1B4FE4' }}>
                        {money(d.depositPerSeat)} slot deposit
                      </div>
                    </div>
                  </div>

                  {/* Two-zone Threshold Meter Bar */}
                  <div className="mt-3.5">
                    <GroupThresholdBar dep={d} />
                  </div>

                  {/* Action Row */}
                  <div className="mt-3.5 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <InterestToggleButton
                        shownInterest={d.shownInterest}
                        userInterested={d.userInterested}
                        busy={interestMutation.isPending}
                        onToggle={() => interestMutation.mutate(d.id)}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setInterestFormId(isInterestOpen ? null : d.id)
                          setPickedId(null)
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-200 text-gray-700 hover:border-blue-300"
                      >
                        <Bell size={12} /> {isInterestOpen ? 'Close Alert' : 'Notify Me'}
                      </button>
                    </div>

                    {!isReserveOpen && (
                      <button
                        type="button"
                        onClick={() => {
                          setPickedId(d.id)
                          setInterestFormId(null)
                        }}
                        disabled={d.isSoldOut}
                        className="btn-primary text-xs px-5 py-2.5 disabled:opacity-40"
                        style={d.isSoldOut ? { background: '#cbd0da', boxShadow: 'none' } : undefined}
                      >
                        {d.isSoldOut ? 'Batch Full' : `Reserve Seat · ${money(d.depositPerSeat)}`}
                      </button>
                    )}
                  </div>
                </div>

                {isInterestOpen && (
                  <BatchInterestCapture
                    dep={d}
                    visitorKey={visitorKey}
                    onDone={() => setInterestFormId(null)}
                  />
                )}

                {isReserveOpen && (
                  <HoldSeatForm
                    dep={d}
                    onSuccess={handleReserveDone}
                    onCancel={() => setPickedId(null)}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
