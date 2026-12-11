'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, Heart, Loader2, ShieldCheck, Timer, Users } from 'lucide-react'
import { createReservation, submitBooking } from '@/lib/api'
import { SITE } from '@/lib/siteData'
import type { DepartureMetrics } from '@/types'

const BLUE = '#1469FF'
const Rs = (n: number) => '₹' + (n || 0).toLocaleString('en-IN')

const THUMBS = [
  'linear-gradient(160deg,#0d1b2a,#1e3a5f)',
  'linear-gradient(160deg,#1a3a2a,#2d5a3d)',
]

const bookingSchema = z.object({
  firstName: z.string().trim().min(2, 'First name is required'),
  lastName: z.string().trim().optional().or(z.literal('')),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().min(7, 'WhatsApp / phone number is required'),
  // 10, not 12: the selector offers 1–10 and the API caps seats at 10.
  pax: z.coerce.number().int().min(1).max(10),
  departureId: z.string().optional(),
  customDate: z.string().optional(),
  riderMode: z.string().optional(),
  notes: z.string().max(500).optional().or(z.literal('')),
})

type BookingValues = z.infer<typeof bookingSchema>

interface RiderTierItem {
  key: string
  label: string
  bike: string
  price: number
  note: string
}

interface PackageBikeItem {
  key?: string
  riderType?: string
  label?: string
  name?: string
  bike?: string
  totalPrice?: number
  note?: string
}

interface BookingDeparture {
  id: number
  startDate: string
  endDate: string
  seats?: number
  minSeats?: number
  bookedSeats?: number
  interestedCount?: number
  metrics?: DepartureMetrics
}

interface BookingPackage {
  id: number
  title: string
  slug: string
  duration: string
  coverImage?: string
  originalPrice?: number
  discountedPrice?: number
  bookingAmount?: number
  bikeOptions?: PackageBikeItem[]
}

interface ConfirmResult {
  mode: 'reservation' | 'booking'
  fullName: string
  data?: {
    reference?: string
    holdMinutes?: number
  }
}

export default function BookingClient({
  pkg,
  departures,
}: {
  pkg: BookingPackage
  departures: BookingDeparture[]
}) {
  const [busy, setBusy] = useState(false)
  const [confirmedResult, setConfirmedResult] = useState<ConfirmResult | null>(null)

  const riderTiers = useMemo<RiderTierItem[]>(() => {
    const raw = Array.isArray(pkg.bikeOptions) ? pkg.bikeOptions : []
    if (raw.length > 0 && raw.some((b) => typeof b.totalPrice === 'number')) {
      return raw.map((b) => ({
        key: String(b.key || b.riderType || 'dual').toLowerCase(),
        label: b.label || b.name || 'Rider Option',
        bike: b.bike || b.name || 'RE Himalayan',
        price: Number(b.totalPrice),
        note: b.note || '',
      }))
    }
    return [
      {
        key: 'dual',
        label: raw[0]?.name ? `${raw[0].name} (Dual Rider)` : 'Dual Rider',
        bike: raw[0]?.name || 'RE Himalayan',
        price: Number(pkg.discountedPrice || pkg.originalPrice || 0),
        note: '',
      },
    ]
  }, [pkg])

  const defaultDepId = departures.length > 0 ? String(departures[0].id) : ''

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<BookingValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(bookingSchema) as any,
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      pax: 1,
      departureId: defaultDepId,
      customDate: '',
      riderMode: riderTiers[0]?.key || 'dual',
      notes: '',
    },
  })

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const depParam = params.get('departureId')
    if (depParam && departures.some((d) => String(d.id) === depParam)) {
      setValue('departureId', depParam)
    }
  }, [departures, setValue])

  const selectedDepId = useWatch({ control, name: 'departureId' })
  const selectedRiderKey = useWatch({ control, name: 'riderMode' })
  const watchedPax = useWatch({ control, name: 'pax' })
  const pax = Number(watchedPax) || 1

  const selectedDep = useMemo(
    () => departures.find((d) => String(d.id) === String(selectedDepId)) || null,
    [departures, selectedDepId],
  )
  const selectedTier = useMemo(
    () => riderTiers.find((t) => t.key === selectedRiderKey) || riderTiers[0],
    [riderTiers, selectedRiderKey],
  )

  const unitPrice = selectedTier?.price || pkg.discountedPrice || pkg.originalPrice || 0
  const packageSubtotal = unitPrice * pax
  const packageGst = Math.round(packageSubtotal * 0.05)
  const bookingDepositPerPax = Number(pkg.bookingAmount || 2500)
  const advanceTotal = bookingDepositPerPax * pax

  const onSubmit = async (vals: BookingValues) => {
    setBusy(true)
    try {
      const fullName = [vals.firstName, vals.lastName].filter(Boolean).join(' ').trim()
      if (selectedDep) {
        const res = await createReservation({
          departureId: selectedDep.id,
          seats: pax,
          name: fullName,
          phone: vals.phone,
          email: vals.email,
          riderMode: selectedTier?.key || 'dual',
          notes: vals.notes || undefined,
        })
        toast.success(`Seat held on fixed departure (${res.reference})`)
        setConfirmedResult({ mode: 'reservation', data: res, fullName })
      } else {
        await submitBooking({
          packageId: pkg.id,
          firstName: vals.firstName,
          lastName: vals.lastName || '',
          email: vals.email,
          phone: vals.phone,
          destination: pkg.title,
          tripType: 'Package Booking',
          message: `Pax: ${pax}, Tier: ${selectedTier?.label}, Preferred Date: ${vals.customDate || 'Flexible'}\n${vals.notes || ''}`,
          status: 'new',
        })
        toast.success('Booking request submitted — our Leh desk will call shortly')
        setConfirmedResult({ mode: 'booking', fullName })
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string | string[] } }; message?: string }
      const msg = e?.response?.data?.message || e?.message || 'Could not submit booking'
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setBusy(false)
    }
  }

  if (confirmedResult) {
    const isRes = confirmedResult.mode === 'reservation'
    const res = confirmedResult.data
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-12 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-xl border border-gray-100">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-2">
            {isRes ? 'Seat Hold Confirmed' : 'Booking Request Received'}
          </h2>
          {isRes && res?.reference && (
            <p className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 inline-block px-3 py-1 rounded-full mb-3">
              Reference: {res.reference}
            </p>
          )}
          <p className="text-gray-600 mb-6 leading-relaxed text-sm">
            Thank you, {confirmedResult.fullName}! Your request for <strong>{pkg.title}</strong> ({pax}{' '}
            {pax === 1 ? 'rider' : 'riders'} · {selectedTier?.label}) is locked in. Our Leh team will reach
            out on WhatsApp with UPI / SBI transfer instructions for the{' '}
            <strong className="tnum">{Rs(advanceTotal)}</strong> slot deposit.
          </p>
          {isRes && (
            <p className="text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 mb-5 inline-flex items-center gap-1.5">
              <Timer size={13} /> Held for {res?.holdMinutes || 45} minutes pending deposit confirmation.
            </p>
          )}
          <div className="flex flex-col gap-3">
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                `Hi, I just booked ${pkg.title} (${pax} seat(s), ${selectedTier?.label})${res?.reference ? ` — Ref ${res.reference}` : ''}.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-xl text-white font-bold text-sm bg-green-500 hover:bg-green-600 transition-colors flex items-center justify-center"
            >
              Confirm on WhatsApp
            </a>
            <Link
              href="/departures"
              className="w-full py-3 rounded-xl font-bold text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-center"
            >
              View Live Batch Meters
            </Link>
            <Link
              href="/"
              className="w-full py-2.5 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-20">
      <div className="max-w-6xl mx-auto px-4 lg:px-8">
        <div className="mb-8 flex items-center justify-between gap-3 flex-wrap">
          <Link
            href={`/packages/${pkg.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Package
          </Link>
          <Link
            href={`/departures?slug=${pkg.slug}`}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Compare All Fixed Departure Meters →
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Left Column - Form */}
          <div className="flex-1">
            <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-gray-900 mb-2">
              Reserve Your Slot
            </h1>
            <p className="text-gray-500 mb-8">
              Choose your fixed departure date and rider option for {pkg.title}.
            </p>

            <form
              id="booking-form"
              onSubmit={handleSubmit(onSubmit)}
              className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-gray-100 space-y-6"
            >
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-5">Personal Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      First Name *
                    </label>
                    <input
                      {...register('firstName')}
                      placeholder="Aarav"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white"
                    />
                    {errors.firstName && (
                      <p className="text-xs text-red-600 mt-1">{errors.firstName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Last Name
                    </label>
                    <input
                      {...register('lastName')}
                      placeholder="Sharma"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="rider@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      {...register('phone')}
                      placeholder="+91 9876543210"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-5">Batch &amp; Rider Type</h2>

                {/* Rider tier selector */}
                <div className="mb-5">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Select Category
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {riderTiers.map((t) => {
                      const active = selectedTier?.key === t.key
                      return (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => setValue('riderMode', t.key)}
                          className={`text-left p-3.5 rounded-2xl border transition-all ${
                            active
                              ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                              : 'border-gray-200 bg-gray-50 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-gray-900">{t.label}</span>
                            <span className="font-extrabold text-sm text-blue-700 tnum">
                              {Rs(t.price)}
                            </span>
                          </div>
                          {t.note && <p className="text-[11px] text-gray-500 mt-1">{t.note}</p>}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Number of Travelers
                    </label>
                    <select
                      {...register('pax')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Rider' : 'Riders'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Fixed Departure Batch
                    </label>
                    {departures.length > 0 ? (
                      <select
                        {...register('departureId')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white"
                      >
                        {departures.map((d) => {
                          const m = d.metrics
                          const joined = m?.joinedTotal ?? d.bookedSeats ?? 0
                          const total = m?.totalSeats ?? d.seats ?? 30
                          return (
                            <option key={d.id} value={String(d.id)}>
                              {format(new Date(d.startDate), 'dd MMM')} – {format(new Date(d.endDate), 'dd MMM yyyy')} ({joined}/{total} Joined)
                            </option>
                          )
                        })}
                      </select>
                    ) : (
                      <input
                        type="date"
                        required
                        {...register('customDate')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white"
                      />
                    )}
                  </div>
                </div>

                {/* Live batch group telemetry pill */}
                {selectedDep && (
                  <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 flex items-center justify-between gap-4 flex-wrap text-xs tnum">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 font-bold text-gray-900">
                        <Users size={14} color="#1B4FE4" />
                        {(selectedDep.metrics?.joinedTotal ?? selectedDep.bookedSeats ?? 0)}/
                        {(selectedDep.metrics?.totalSeats ?? selectedDep.seats ?? 30)} Joined
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                        <Heart size={13} />{' '}
                        {selectedDep.metrics?.shownInterest ?? selectedDep.interestedCount ?? 0}{' '}
                        shown interest
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <ShieldCheck size={14} />
                      {selectedDep.metrics?.isConfirmedDeparture
                        ? 'Confirmed Group Departure'
                        : `Min ${selectedDep.metrics?.minGroupSize ?? selectedDep.minSeats ?? 15} to confirm`}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Special Requests (Optional)
                </label>
                <textarea
                  rows={3}
                  {...register('notes')}
                  placeholder="Pillion preference, bike gear size, or room sharing note..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white resize-none"
                />
              </div>
            </form>
          </div>

          {/* Right Column - Summary */}
          <aside className="w-full lg:w-96 flex-shrink-0">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Booking Summary</h3>

              <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
                {pkg.coverImage ? (
                  <img
                    src={pkg.coverImage}
                    className="w-24 h-20 object-cover rounded-xl"
                    alt={pkg.title}
                  />
                ) : (
                  <div className="w-24 h-20 rounded-xl" style={{ background: THUMBS[0] }} />
                )}
                <div>
                  <h4 className="font-bold text-gray-900 leading-tight mb-1">{pkg.title}</h4>
                  <p className="text-xs text-gray-500">{pkg.duration}</p>
                  {selectedTier && (
                    <p className="text-[11px] font-semibold text-blue-700 mt-1">{selectedTier.label}</p>
                  )}
                </div>
              </div>

              <div className="space-y-3 text-sm mb-6 pb-6 border-b border-gray-100 tnum">
                <div className="flex justify-between text-gray-600">
                  <span>
                    Package Cost (×{pax})
                  </span>
                  <span className="font-medium text-gray-900">{Rs(packageSubtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>5% GST (payable on total)</span>
                  <span className="font-medium text-gray-900">{Rs(packageGst)}</span>
                </div>
                <div className="flex justify-between text-blue-700 font-semibold pt-2 border-t border-gray-100">
                  <span>Slot Deposit ({Rs(bookingDepositPerPax)} × {pax})</span>
                  <span>{Rs(advanceTotal)}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline mb-6 tnum">
                <span className="font-bold text-gray-900">Advance Due to Confirm</span>
                <span className="text-2xl font-black text-gray-900">{Rs(advanceTotal)}</span>
              </div>

              <button
                form="booking-form"
                type="submit"
                disabled={busy}
                className="w-full py-4 rounded-xl text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
                style={{ background: BLUE }}
              >
                {busy && <Loader2 size={16} className="animate-spin" />}
                {busy
                  ? 'Holding Slot...'
                  : selectedDep
                    ? `Hold Slot at ${Rs(advanceTotal)}`
                    : 'Request Booking'}
              </button>
              <p className="text-[11px] text-gray-400 text-center mt-4">
                Balance due 15 days before departure. One-time free reschedule 15+ days prior.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
