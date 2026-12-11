'use client'
import { useMemo } from 'react'
import { format } from 'date-fns'
import { CheckCircle2, Heart, ShieldCheck, Users } from 'lucide-react'
import EChart from '@/components/ui/EChart'
import type { DepartureMetrics } from '@/types'

export function getStageVisual(d: Pick<DepartureMetrics, 'batchStage' | 'seatsToConfirm' | 'available' | 'minGroupSize'>) {
  switch (d.batchStage) {
    case 'sold_out':
      return {
        label: 'Sold Out',
        hint: 'Batch full — join waitlist below',
        color: '#64748b',
        bg: 'rgba(100,116,139,0.12)',
        track: '#94a3b8',
      }
    case 'almost_full':
      return {
        label: `Only ${d.available} Left`,
        hint: `Guaranteed · ${d.available} final spot${d.available === 1 ? '' : 's'} remaining`,
        color: '#dc2626',
        bg: 'rgba(220,38,38,0.10)',
        track: '#dc2626',
      }
    case 'filling_fast':
      return {
        label: 'Filling Fast',
        hint: d.seatsToConfirm === 0 ? `Confirmed (${d.minGroupSize}+ met)` : `${d.seatsToConfirm} more to guarantee`,
        color: '#b45309',
        bg: 'rgba(232,163,61,0.16)',
        track: '#E8A33D',
      }
    case 'guaranteed':
      return {
        label: 'Guaranteed Group',
        hint: `Min ${d.minGroupSize} met — 100% confirmed departure`,
        color: '#15803d',
        bg: 'rgba(22,163,74,0.11)',
        track: '#16a34a',
      }
    default:
      return {
        label: 'Forming Group',
        hint: `${d.seatsToConfirm} more rider${d.seatsToConfirm === 1 ? '' : 's'} to lock departure`,
        color: '#1B4FE4',
        bg: 'rgba(27,79,228,0.10)',
        track: '#1B4FE4',
      }
  }
}

/**
 * Lightweight precision SVG tachometer dial for individual departure cards
 * (avoids allocating dozens of WebGL/canvas contexts across 24+ cards).
 */
export function DepartureArcDial({
  joined,
  total,
  minGroup,
  color,
}: {
  joined: number
  total: number
  minGroup: number
  color: string
}) {
  const safeTotal = Math.max(1, total)
  const ratio = Math.min(1, Math.max(0, joined / safeTotal))
  const thresholdRatio = Math.min(1, Math.max(0, minGroup / safeTotal))

  const r = 34
  const cx = 46
  const cy = 44
  const circ = Math.PI * r // semicircle circumference
  const filledLen = circ * ratio

  // Min group tick point along upper semicircle (theta from PI -> 0)
  const theta = Math.PI * (1 - thresholdRatio)
  const tx1 = cx + (r - 6) * Math.cos(theta)
  const ty1 = cy - (r - 6) * Math.sin(theta)
  const tx2 = cx + (r + 5) * Math.cos(theta)
  const ty2 = cy - (r + 5) * Math.sin(theta)

  return (
    <div className="flex flex-col items-center flex-shrink-0" title={`${joined} of ${total} joined (Min ${minGroup} to confirm)`}>
      <svg width="92" height="56" viewBox="0 0 92 56" aria-hidden>
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(10,22,40,0.09)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${filledLen} ${circ}`}
          style={{ transition: 'stroke-dasharray 700ms cubic-bezier(.16,1,.3,1), stroke 250ms' }}
        />
        <line
          x1={tx1}
          y1={ty1}
          x2={tx2}
          y2={ty2}
          stroke="#0A1628"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize="15" fontWeight="800" fill="#0A1628" className="tnum">
          {joined}/{safeTotal}
        </text>
        <text x={cx} y={cy + 6} textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#64748b">
          JOINED
        </text>
      </svg>
    </div>
  )
}

/**
 * Multi-segment fixed-departure meter bar showing Confirmed, Held, and Minimum-Group
 * Guarantee cutoff (`minGroupSize` marker line), alongside Shown Interest count.
 */
export function GroupThresholdBar({ dep }: { dep: DepartureMetrics }) {
  const stage = getStageVisual(dep)
  const safeTotal = Math.max(1, dep.totalSeats)
  const confirmedPct = Math.min(100, (dep.confirmedJoined / safeTotal) * 100)
  const heldPct = Math.min(100 - confirmedPct, (dep.heldSeats / safeTotal) * 100)
  const minThresholdPct = Math.min(98, Math.max(4, (dep.minGroupSize / safeTotal) * 100))

  return (
    <div className="rounded-xl bg-slate-50/90 border border-slate-200/75 p-3">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-bold text-gray-900 tnum">
            <Users size={13} color={stage.track} />
            {dep.joinedTotal} Joined
          </span>
          <span className="text-gray-400">·</span>
          <span className="text-[11px] text-gray-600 tnum">
            {dep.confirmedJoined} confirmed
            {dep.heldSeats > 0 ? ` + ${dep.heldSeats} holding` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {dep.isConfirmedDeparture ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 size={12} /> Min {dep.minGroupSize} met
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 tnum">
              <ShieldCheck size={12} /> {dep.seatsToConfirm} more to guarantee ({dep.minGroupSize})
            </span>
          )}
        </div>
      </div>

      {/* Segmented progress rail with Minimum Group Cutoff Notch */}
      <div
        className="relative h-3 rounded-full overflow-visible"
        style={{ background: 'rgba(10,22,40,0.08)' }}
        role="progressbar"
        aria-valuenow={dep.fill}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${dep.joinedTotal} of ${dep.totalSeats} seats joined (${dep.fill}% full)`}
      >
        <div className="h-full w-full rounded-full overflow-hidden flex">
          {confirmedPct > 0 && (
            <div
              style={{
                width: `${confirmedPct}%`,
                background: stage.track,
                transition: 'width 700ms cubic-bezier(.16,1,.3,1)',
              }}
              title={`${dep.confirmedJoined} confirmed riders`}
            />
          )}
          {heldPct > 0 && (
            <div
              style={{
                width: `${heldPct}%`,
                background: '#fbbf24',
                transition: 'width 700ms cubic-bezier(.16,1,.3,1)',
              }}
              title={`${dep.heldSeats} riders currently holding seats`}
            />
          )}
        </div>
        {/* Minimum threshold marker tick */}
        <div
          style={{
            position: 'absolute',
            left: `${minThresholdPct}%`,
            top: -3,
            bottom: -3,
            width: 2,
            background: '#0A1628',
            borderRadius: 2,
          }}
          title={`Guaranteed departure threshold: ${dep.minGroupSize} riders`}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] text-gray-500 mt-2 tnum">
        <span>0</span>
        <span className="font-medium text-gray-700">
          Min {dep.minGroupSize} Guaranteed · {dep.available} of {dep.totalSeats} Left
        </span>
        <span className="font-bold" style={{ color: stage.color }}>
          {dep.fill}% full
        </span>
      </div>
    </div>
  )
}

/**
 * Interactive "Show Interest" counter toggle button persisted per browser visitor.
 */
export function InterestToggleButton({
  shownInterest,
  userInterested,
  busy,
  onToggle,
}: {
  shownInterest: number
  userInterested: boolean
  busy?: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all press disabled:opacity-60 ${
        userInterested
          ? 'bg-rose-50 border-rose-300 text-rose-700'
          : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-700'
      }`}
      title="Track this departure & register your interest"
    >
      <Heart
        size={13}
        className={userInterested ? 'fill-rose-500 text-rose-500' : 'text-rose-500'}
      />
      <span className="tnum font-bold">{shownInterest}</span>
      <span>{userInterested ? 'Interested' : 'Show Interest'}</span>
    </button>
  )
}

/**
 * Season-wide Apache ECharts dashboard comparing Joined Riders, Shown Interest,
 * and the 15-rider Guaranteed Threshold across upcoming fixed departures.
 */
export function SeasonDemandDashboard({
  departures,
  spotlight,
  onSelectSpotlight,
}: {
  departures: DepartureMetrics[]
  spotlight: DepartureMetrics | null
  onSelectSpotlight: (id: number) => void
}) {
  const target = spotlight || departures[0] || null
  const stage = target ? getStageVisual(target) : null

  const gaugeOption = useMemo(() => {
    if (!target) return {}
    const pct = target.fill
    return {
      series: [
        {
          type: 'gauge',
          startAngle: 205,
          endAngle: -25,
          min: 0,
          max: target.totalSeats,
          splitNumber: 5,
          radius: '92%',
          center: ['50%', '58%'],
          axisLine: {
            lineStyle: {
              width: 14,
              color: [
                [target.minGroupSize / Math.max(1, target.totalSeats), '#93c5fd'],
                [0.85, '#16a34a'],
                [1, '#dc2626'],
              ],
              opacity: 0.25,
            },
          },
          progress: {
            show: true,
            width: 14,
            roundCap: true,
            itemStyle: { color: stage?.track || '#1B4FE4' },
          },
          pointer: {
            show: true,
            length: '55%',
            width: 4,
            itemStyle: { color: '#0A1628' },
          },
          anchor: {
            show: true,
            showAbove: true,
            size: 10,
            itemStyle: { color: '#E8A33D', borderWidth: 2, borderColor: '#0A1628' },
          },
          axisTick: { show: false },
          splitLine: { length: 8, distance: -14, lineStyle: { color: '#cbd5e1', width: 1.5 } },
          axisLabel: { distance: 18, color: '#64748b', fontSize: 10 },
          title: { show: false },
          detail: {
            valueAnimation: true,
            offsetCenter: [0, '42%'],
            formatter: () => `{num|${target.joinedTotal}/${target.totalSeats}}\n{sub|Joined · ${pct}% full}`,
            rich: {
              num: { fontSize: 18, fontWeight: 800, color: '#0A1628', lineHeight: 22 },
              sub: { fontSize: 10.5, fontWeight: 600, color: '#64748b', lineHeight: 16 },
            },
          },
          data: [{ value: target.joinedTotal }],
        },
      ],
    }
  }, [target, stage])

  const trendOption = useMemo(() => {
    const slice = departures.slice(0, 12)
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        top: 0,
        right: 4,
        textStyle: { fontSize: 11, color: '#475569' },
      },
      grid: { left: 32, right: 16, top: 34, bottom: 38 },
      xAxis: {
        type: 'category',
        data: slice.map((d) => format(new Date(d.startDate), 'dd MMM')),
        axisLabel: { fontSize: 10, color: '#64748b', rotate: slice.length > 8 ? 25 : 0 },
        axisLine: { lineStyle: { color: '#e2e8f0' } },
      },
      yAxis: {
        type: 'value',
        minInterval: 5,
        splitLine: { lineStyle: { color: '#f1f5f9' } },
        axisLabel: { fontSize: 10, color: '#64748b' },
      },
      series: [
        {
          name: 'Joined',
          type: 'bar',
          barMaxWidth: 16,
          data: slice.map((d) => ({
            value: d.joinedTotal,
            itemStyle: {
              color: d.id === target?.id ? '#E8A33D' : '#1B4FE4',
              borderRadius: [4, 4, 0, 0],
            },
          })),
          markLine: {
            symbol: 'none',
            label: { formatter: 'Min 15 Confirm', position: 'insideEndTop', fontSize: 10, color: '#15803d' },
            lineStyle: { type: 'dashed', color: '#16a34a', width: 1.5 },
            data: [{ yAxis: target?.minGroupSize || 15 }],
          },
        },
        {
          name: 'Shown Interest',
          type: 'line',
          smooth: true,
          symbolSize: 6,
          itemStyle: { color: '#e11d48' },
          lineStyle: { color: '#e11d48', width: 2 },
          data: slice.map((d) => d.shownInterest),
        },
      ],
    }
  }, [departures, target])

  if (!target || !stage) return null

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-5 mb-6 shadow-sm">
      <div className="grid lg:grid-cols-12 gap-5 items-center">
        {/* Left: Spotlight Speedometer Gauge */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-gray-100 pb-4 lg:pb-0 lg:pr-5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Live Batch Meter
            </span>
            <span
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
              style={{ background: stage.bg, color: stage.color }}
            >
              {stage.label}
            </span>
          </div>

          <p className="text-sm font-bold text-gray-900 truncate">{target.packageTitle}</p>
          <p className="text-xs text-gray-500 mb-1">
            {format(new Date(target.startDate), 'dd MMM')} → {format(new Date(target.endDate), 'dd MMM yyyy')}
          </p>

          <EChart option={gaugeOption} height={175} />

          <div className="grid grid-cols-3 gap-2 text-center mt-1 pt-2 border-t border-gray-100 tnum">
            <div>
              <div className="text-sm font-extrabold text-gray-900">{target.confirmedJoined}</div>
              <div className="text-[10px] text-gray-500">Confirmed</div>
            </div>
            <div>
              <div className="text-sm font-extrabold text-amber-600">{target.heldSeats}</div>
              <div className="text-[10px] text-gray-500">Holding</div>
            </div>
            <div>
              <div className="text-sm font-extrabold text-rose-600">{target.shownInterest}</div>
              <div className="text-[10px] text-gray-500">Interested</div>
            </div>
          </div>
        </div>

        {/* Right: Season Comparison Chart */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Group Fill &amp; Rider Interest Across Fixed Departures
              </h3>
              <p className="text-xs text-gray-500">
                Groups confirm automatically once {target.minGroupSize} riders join (dashed green line).
                Select any batch below to inspect its dial.
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {departures.slice(0, 4).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectSpotlight(d.id)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors tnum ${
                    d.id === target.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {format(new Date(d.startDate), 'd MMM')}
                </button>
              ))}
            </div>
          </div>
          <EChart option={trendOption} height={210} />
        </div>
      </div>
    </div>
  )
}

export type { DepartureMetrics }
