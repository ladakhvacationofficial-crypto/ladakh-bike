'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  TrendingUp, TrendingDown, Users, Wallet, Target, CalendarDays, Phone, MessageCircle,
  AlertTriangle, ArrowRight, Package as PkgIcon, Flame, Inbox, Percent,
} from 'lucide-react'
import EChart from '@/components/admin/EChart'
import { getOverview } from '@/lib/adminApi'

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const
const money = (n: number) => '₹' + (n || 0).toLocaleString('en-IN')
const compact = (n: number) => (n >= 10000000 ? `₹${(n / 10000000).toFixed(2)}Cr` : n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : money(n))
const bandCol: any = { High: '#22c55e', Medium: '#E8A33D', Low: '#64748b' }
const stageCol: any = { new: '#E8A33D', contacted: '#38bdf8', qualified: '#a78bfa', converted: '#22c55e', lost: '#ef4444' }

function Kpi({ Icon, label, value, sub, delta, tint }: any) {
  const up = delta > 0, down = delta < 0
  return (
    <div className="rounded-2xl p-4" style={PANEL}>
      <div className="flex items-start justify-between mb-2.5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${tint}1a` }}>
          <Icon size={17} color={tint} />
        </div>
        {delta !== undefined && delta !== null && (
          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold"
            style={{ color: up ? '#22c55e' : down ? '#ef4444' : '#64748b' }}>
            {up ? <TrendingUp size={12} /> : down ? <TrendingDown size={12} /> : null}
            {delta > 0 ? '+' : ''}{delta}%
          </span>
        )}
      </div>
      <div className="text-xl font-bold text-white leading-none">{value}</div>
      <div className="text-[11px] text-slate-400 mt-1.5">{label}</div>
      {sub && <div className="text-[10px] text-slate-600 mt-0.5">{sub}</div>}
    </div>
  )
}

export default function AdminDashboard() {
  const [d, setD] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { getOverview().then((x) => x && setD(x)).finally(() => setLoading(false)) }, [])

  if (loading) return <div className="text-slate-400 animate-pulse text-sm py-10">Loading dashboard…</div>
  if (!d) return <div className="text-slate-400 text-sm py-10">Could not load dashboard data.</div>

  const { kpis, finance, pipeline, hot, series, bySource, departureBoard, demand, recent, alerts } = d
  const hasLeads = kpis.totalLeads > 0

  const funnel = {
    series: [{
      type: 'funnel', min: 0, sort: 'none', gap: 3, left: '2%', right: '2%', top: 4, bottom: 4,
      label: { position: 'inside', color: '#fff', fontSize: 11, fontWeight: 600,
        formatter: (p: any) => `${p.name}  ${p.value}` },
      itemStyle: { borderWidth: 0 },
      data: pipeline.map((p: any) => ({
        name: p.stage.charAt(0).toUpperCase() + p.stage.slice(1),
        value: Math.max(p.count, 0.001),
        itemStyle: { color: stageCol[p.stage] },
      })),
    }],
  }

  const trend = {
    grid: { left: 34, right: 12, top: 14, bottom: 24 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category', boundaryGap: false,
      data: series.map((s: any) => s.date.slice(5)),
      axisLabel: { color: 'rgba(255,255,255,0.35)', fontSize: 9, interval: 6 },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    yAxis: {
      type: 'value', minInterval: 1,
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: 'rgba(255,255,255,0.35)', fontSize: 9 },
    },
    series: [{
      type: 'line', smooth: true, showSymbol: false, data: series.map((s: any) => s.leads),
      lineStyle: { color: '#E8A33D', width: 2 }, itemStyle: { color: '#E8A33D' },
      areaStyle: { color: 'rgba(232,163,61,0.14)' },
    }],
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-xl">Dashboard</h2>
          <p className="text-slate-400 text-sm mt-0.5">Live view of demand, pipeline and departures.</p>
        </div>
        <Link href="/admin/bookings" className="text-xs font-semibold inline-flex items-center gap-1.5" style={{ color: '#E8A33D' }}>
          Open CRM <ArrowRight size={14} />
        </Link>
      </div>

      {/* Alerts */}
      {alerts?.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a: any, i: number) => (
            <div key={i} className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm"
              style={{ background: a.level === 'high' ? 'rgba(239,68,68,0.08)' : 'rgba(232,163,61,0.07)',
                       border: `1px solid ${a.level === 'high' ? 'rgba(239,68,68,0.22)' : 'rgba(232,163,61,0.2)'}` }}>
              <AlertTriangle size={15} className="flex-shrink-0" color={a.level === 'high' ? '#f87171' : '#E8A33D'} />
              <span className="text-slate-200">{a.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <Kpi Icon={Wallet}  label="Won revenue"     value={compact(kpis.wonValue)}      delta={kpis.wonValueDelta} tint="#22c55e" sub={`${kpis.converted} converted`} />
        <Kpi Icon={Target}  label="Pipeline value"  value={compact(kpis.pipelineValue)} tint="#a78bfa" sub={`${kpis.openLeads} open leads`} />
        <Kpi Icon={Users}   label="Open leads"      value={kpis.openLeads}              delta={kpis.openLeadsDelta} tint="#38bdf8" sub={`${kpis.newToday} new today`} />
        <Kpi Icon={Percent} label="Conversion rate" value={`${kpis.convRate}%`}         tint="#E8A33D" sub={`of ${kpis.totalLeads} leads`} />
        <Kpi Icon={Wallet}  label="Avg deal value"  value={compact(kpis.avgDealValue)}  tint="#f472b6" />
        <Kpi Icon={PkgIcon} label="Active trips"    value={kpis.activePackages}         tint="#94a3b8" sub={`${departureBoard.length} upcoming departures`} />
      </div>

      {/* Finance row — from quotations & payments */}
      {finance && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi Icon={Wallet}  label="Payments received" value={compact(finance.received)}    tint="#22c55e" sub={`of ${compact(finance.acceptedValue)} accepted`} />
          <Kpi Icon={Wallet}  label="Outstanding"       value={compact(finance.outstanding)} tint="#ef4444" sub="due on accepted quotes" />
          <Kpi Icon={Target}  label="Quotes sent"       value={finance.quotesSent}           tint="#38bdf8" sub={`${finance.quotesAccepted} accepted`} />
          <Kpi Icon={Percent} label="Quote win rate"    value={`${finance.quoteWinRate}%`}   tint="#a78bfa" />
        </div>
      )}

      {/* Pipeline + trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl p-4 lg:col-span-2" style={PANEL}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-semibold text-white">Sales pipeline</p>
            <span className="text-[11px] text-slate-500">{compact(kpis.pipelineValue)} open</span>
          </div>
          {hasLeads ? (
            <>
              <EChart option={funnel} height={200} />
              <div className="grid grid-cols-5 gap-2 mt-2">
                {pipeline.map((p: any) => (
                  <div key={p.stage} className="text-center">
                    <div className="text-sm font-bold text-white">{p.count}</div>
                    <div className="text-[10px] capitalize" style={{ color: stageCol[p.stage] }}>{p.stage}</div>
                    <div className="text-[9px] text-slate-600">{compact(p.value)}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="py-14 text-center text-slate-500 text-sm">
              <Inbox size={30} className="mx-auto mb-2 text-slate-700" />
              No leads yet — the funnel fills as enquiries arrive.
            </div>
          )}
        </div>

        <div className="rounded-2xl p-4" style={PANEL}>
          <p className="text-sm font-semibold text-white mb-1">Enquiries · last 30 days</p>
          <EChart option={trend} height={190} />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {bySource.map((s: any) => (
              <span key={s.source} className="text-[10px] px-2 py-1 rounded-full text-slate-300" style={{ background: 'rgba(255,255,255,0.05)' }}>
                {s.source} · {s.count}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Heat map + departures */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl overflow-hidden" style={PANEL}>
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-sm font-semibold text-white flex items-center gap-2"><Flame size={15} color="#E8A33D" /> Lead heat map</p>
            <Link href="/admin/bookings" className="text-[11px] text-slate-400 hover:text-white">View all</Link>
          </div>
          {hot.length === 0 ? (
            <div className="px-4 py-12 text-center text-slate-500 text-sm">No open leads to call.</div>
          ) : hot.map((l: any) => (
            <div key={l.id} className="flex items-center gap-3 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0" style={{ background: '#1c2436' }}>
                {l.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{l.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{l.destination || 'No destination given'}</p>
                <p className="text-[10px] text-slate-600 truncate" title={l.reasons.join(', ')}>{l.reasons.slice(0, 2).join(' · ')}</p>
              </div>
              <div className="text-center flex-shrink-0">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold"
                  style={{ border: `2px solid ${bandCol[l.band]}`, color: bandCol[l.band] }}>
                  {l.score}
                </div>
                <div className="text-[9px] mt-0.5" style={{ color: bandCol[l.band] }}>{l.band}</div>
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                <a href={`tel:${l.phone}`} className="inline-flex items-center gap-1 text-[10px] font-semibold text-white px-2.5 py-1.5 rounded-lg" style={{ background: '#1B4FE4' }}>
                  <Phone size={11} /> Call
                </a>
                <a href={`https://wa.me/${(l.phone || '').replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-white px-2.5 py-1.5 rounded-lg" style={{ background: '#25D366' }}>
                  <MessageCircle size={11} /> WA
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden" style={PANEL}>
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-sm font-semibold text-white flex items-center gap-2"><CalendarDays size={15} color="#38bdf8" /> Upcoming departures</p>
            <Link href="/admin/departures" className="text-[11px] text-slate-400 hover:text-white">Manage</Link>
          </div>
          {departureBoard.length === 0 ? (
            <div className="px-4 py-12 text-center text-slate-500 text-sm">No upcoming departures scheduled.</div>
          ) : departureBoard.map((dep: any) => (
            <div key={dep.id} className="px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{dep.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {new Date(dep.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · in {dep.daysOut}d · {dep.duration}
                  </p>
                </div>
                {dep.atRisk && (
                  <span className="text-[9px] font-bold px-2 py-1 rounded-full flex-shrink-0" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}>
                    LOW FILL
                  </span>
                )}
                <span className="text-[11px] text-slate-300 flex-shrink-0 tnum">
                  {dep.joined ?? dep.booked}/{dep.seats} joined · {dep.shownInterest ?? 0} int
                </span>
              </div>
              <div className="h-1.5 rounded-full mt-2 overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                <div style={{ width: `${dep.fill}%`, height: '100%', background: dep.fill >= 70 ? '#22c55e' : dep.fill >= 40 ? '#E8A33D' : '#ef4444' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Demand + recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl overflow-hidden" style={PANEL}>
          <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-sm font-semibold text-white">Demand by trip</p>
            <p className="text-[11px] text-slate-500">Which trips people actually enquire about.</p>
          </div>
          {demand.map((p: any, i: number) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="w-10 h-8 rounded-lg overflow-hidden flex-shrink-0" style={{ background: '#131A2A' }}>
                {p.coverImage && <img src={p.coverImage} alt="" className="w-full h-full object-cover" />}
              </div>
              <p className="text-xs text-white flex-1 min-w-0 truncate">{p.title}</p>
              <span className="text-[11px] text-slate-400 flex-shrink-0">{p.enquiries} enq</span>
              <span className="text-[11px] text-slate-500 flex-shrink-0 w-16 text-right">{compact(p.price)}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden" style={PANEL}>
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-sm font-semibold text-white">Recent enquiries</p>
            <Link href="/admin/bookings" className="text-[11px] text-slate-400 hover:text-white">View all</Link>
          </div>
          {recent.length === 0 ? (
            <div className="px-4 py-12 text-center text-slate-500 text-sm">
              <Inbox size={28} className="mx-auto mb-2 text-slate-700" />
              Enquiries from the site land here.
            </div>
          ) : recent.map((r: any) => (
            <div key={r.id} className="flex items-center gap-3 px-4 py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white truncate">{r.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{r.destination || '—'} · {r.source}</p>
              </div>
              <span className="text-[10px] text-slate-600 flex-shrink-0">
                {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </span>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full capitalize flex-shrink-0"
                style={{ background: `${stageCol[r.status]}1f`, color: stageCol[r.status] }}>
                {r.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
