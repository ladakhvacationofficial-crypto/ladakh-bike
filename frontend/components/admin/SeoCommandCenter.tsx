'use client'
import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, ChevronDown, CheckCircle2, AlertTriangle, XCircle, ExternalLink, Zap } from 'lucide-react'
import EChart from './EChart'
import { getSeoAudits, runSeoAudit } from '@/lib/adminApi'

const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const

const PILLARS = [
  { key: 'technical',  label: 'Technical',  weight: 20 },
  { key: 'content',    label: 'Content',    weight: 25 },
  { key: 'structured', label: 'Schema',     weight: 15 },
  { key: 'eeat',       label: 'E-E-A-T',    weight: 15 },
  { key: 'linking',    label: 'Linking',    weight: 10 },
  { key: 'authority',  label: 'Authority',  weight: 15 },
] as const

const col = (s: number) => (s >= 80 ? '#22c55e' : s >= 60 ? '#E8A33D' : s >= 40 ? '#f97316' : '#ef4444')
const gradeCol = (g: string) => ({ A: '#22c55e', B: '#84cc16', C: '#E8A33D', D: '#f97316', F: '#ef4444' } as any)[g] || '#94a3b8'

export default function SeoCommandCenter() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [open, setOpen] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    getSeoAudits().then((d) => d && setData(d)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const rescan = async () => {
    setRunning(true)
    await runSeoAudit()
    await getSeoAudits().then((d) => d && setData(d))
    setRunning(false)
  }

  const pages = useMemo(
    () => [...(data?.pages || [])].sort((a: any, b: any) => a.score - b.score),
    [data],
  )

  // Every failing/warning check across the site, worst-weighted first.
  const topFixes = useMemo(() => {
    const out: any[] = []
    for (const p of pages) {
      for (const c of p.checks || []) {
        if (c.status === 'fail' || c.status === 'warn') {
          out.push({ ...c, path: p.path, lost: c.weight - c.earned })
        }
      }
    }
    const byLabel: Record<string, { label: string; fix: string; status: string; pages: string[]; lost: number }> = {}
    for (const f of out) {
      byLabel[f.label] ||= { label: f.label, fix: f.fix, status: f.status, pages: [], lost: 0 }
      byLabel[f.label].pages.push(f.path)
      byLabel[f.label].lost += f.lost
    }
    return Object.values(byLabel).sort((a, b) => b.lost - a.lost).slice(0, 8)
  }, [pages])

  const avgPillars = useMemo(() => {
    if (!pages.length) return null
    return PILLARS.map((p) => Math.round(pages.reduce((s: number, x: any) => s + (x[p.key] || 0), 0) / pages.length))
  }, [pages])

  if (loading) return <div className="text-slate-400 animate-pulse text-sm py-10">Loading audit data…</div>

  if (!data?.pages?.length) {
    return (
      <div className="rounded-2xl p-10 text-center" style={PANEL}>
        <Zap size={36} className="mx-auto mb-3 text-slate-600" />
        <h3 className="text-white font-semibold mb-1">No audits yet</h3>
        <p className="text-slate-400 text-sm mb-5">Run the analyzer to score every page against 20+ ranking signals.</p>
        <button onClick={rescan} disabled={running}
          className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-50"
          style={{ background: '#E8A33D', color: '#0A0E1A' }}>
          <RefreshCw size={15} className={running ? 'animate-spin' : ''} /> {running ? 'Analysing…' : 'Run first audit'}
        </button>
      </div>
    )
  }

  const site = data.siteScore

  const gauge = {
    series: [{
      type: 'gauge', startAngle: 210, endAngle: -30, min: 0, max: 100, radius: '95%', center: ['50%', '58%'],
      progress: { show: true, width: 16, roundCap: true, itemStyle: { color: col(site) } },
      axisLine: { lineStyle: { width: 16, color: [[1, 'rgba(255,255,255,0.07)']] } },
      pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false },
      axisLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 9, distance: -20 },
      detail: { valueAnimation: true, offsetCenter: [0, '-4%'], fontSize: 42, fontWeight: 800, color: '#fff', formatter: '{value}' },
      title: { offsetCenter: [0, '28%'], color: 'rgba(255,255,255,0.5)', fontSize: 11 },
      data: [{ value: site, name: 'SITE SEO SCORE' }],
    }],
  }

  const radar = avgPillars && {
    radar: {
      indicator: PILLARS.map((p) => ({ name: `${p.label} ${p.weight}%`, max: 100 })),
      radius: '68%', center: ['50%', '54%'],
      axisName: { color: 'rgba(255,255,255,0.6)', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      splitArea: { show: false },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    series: [{
      type: 'radar', symbolSize: 5,
      data: [{
        value: avgPillars, name: 'Average',
        lineStyle: { color: '#E8A33D', width: 2 },
        itemStyle: { color: '#E8A33D' },
        areaStyle: { color: 'rgba(232,163,61,0.18)' },
      }],
    }],
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-slate-400 text-sm max-w-2xl">
          Every page is fetched and scored against 20+ ranking signals across six weighted pillars.
          Lowest scores first — fix those to move the needle fastest.
        </p>
        <button onClick={rescan} disabled={running}
          className="inline-flex items-center gap-2 text-xs font-semibold text-white px-4 py-2 rounded-lg disabled:opacity-50" style={{ background: '#1c2436' }}>
          <RefreshCw size={13} className={running ? 'animate-spin' : ''} /> {running ? 'Analysing…' : 'Re-scan all pages'}
        </button>
      </div>

      {/* Score + radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl p-4" style={PANEL}>
          <EChart option={gauge} height={250} />
        </div>
        <div className="rounded-2xl p-4" style={PANEL}>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Average by pillar</p>
          {radar && <EChart option={radar} height={230} />}
        </div>
      </div>

      {/* Priority fixes */}
      <div className="rounded-2xl overflow-hidden" style={PANEL}>
        <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-white">Highest-impact fixes</p>
          <p className="text-[11px] text-slate-500">Ranked by total score lost across all pages.</p>
        </div>
        {topFixes.map((f, i) => (
          <div key={i} className="flex items-start gap-3 px-4 py-3" style={{ borderTop: i ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
            {f.status === 'fail' ? <XCircle size={17} className="text-red-400 mt-0.5 flex-shrink-0" /> : <AlertTriangle size={17} className="text-amber-400 mt-0.5 flex-shrink-0" />}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white font-medium">{f.label}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{f.fix}</p>
              <p className="text-[10px] text-slate-600 mt-1">Affects {f.pages.length} page{f.pages.length > 1 ? 's' : ''}: {f.pages.slice(0, 4).join(', ')}{f.pages.length > 4 ? '…' : ''}</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0" style={{ background: 'rgba(239,68,68,0.12)', color: '#f87171' }}>
              -{Math.round(f.lost)} pts
            </span>
          </div>
        ))}
      </div>

      {/* Page ranking */}
      <div className="rounded-2xl overflow-hidden" style={PANEL}>
        <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-white">Page rankings</p>
          <span className="text-[11px] text-slate-500">{pages.length} pages · worst first</span>
        </div>
        {pages.map((p: any) => (
          <div key={p.path} style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <button onClick={() => setOpen(open === p.path ? null : p.path)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.02]">
              <div className="w-11 h-11 rounded-xl flex flex-col items-center justify-center flex-shrink-0"
                style={{ background: `${col(p.score)}1a`, border: `1px solid ${col(p.score)}55` }}>
                <span className="text-sm font-black leading-none" style={{ color: col(p.score) }}>{p.score}</span>
                <span className="text-[8px] font-bold" style={{ color: gradeCol(p.grade) }}>{p.grade}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{p.path}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {p.targetKeyword ? <>kw: <span className="text-amber-400/80">{p.targetKeyword}</span></> : 'no keyword set'} · {p.wordCount} words
                </p>
              </div>
              <div className="hidden md:flex items-center gap-1.5 flex-shrink-0">
                {PILLARS.map((pl) => (
                  <div key={pl.key} className="text-center" title={`${pl.label}: ${p[pl.key]}`}>
                    <div className="w-8 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                      <div style={{ width: `${p[pl.key]}%`, height: '100%', background: col(p[pl.key]) }} />
                    </div>
                    <span className="text-[8px] text-slate-600">{pl.label.slice(0, 4)}</span>
                  </div>
                ))}
              </div>
              <ChevronDown size={16} className={`text-slate-500 transition-transform flex-shrink-0 ${open === p.path ? 'rotate-180' : ''}`} />
            </button>

            {open === p.path && (
              <div className="px-4 pb-4 space-y-1.5">
                <a href={p.url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] text-blue-400 hover:underline mb-2">
                  {p.url} <ExternalLink size={11} />
                </a>
                {(p.checks || []).map((c: any, i: number) => (
                  <div key={i} className="flex items-start gap-2.5 py-1.5 px-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    {c.status === 'pass' ? <CheckCircle2 size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                      : c.status === 'fail' ? <XCircle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                      : c.status === 'na' ? <CheckCircle2 size={14} className="text-slate-600 mt-0.5 flex-shrink-0" />
                      : <AlertTriangle size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white">{c.label}</p>
                      <p className="text-[10px] text-slate-500">{c.detail}</p>
                      {c.status !== 'pass' && c.status !== 'na' && c.fix && (
                        <p className="text-[10px] text-amber-400/70 mt-0.5">→ {c.fix}</p>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-600 flex-shrink-0">{Math.round(c.earned)}/{c.weight}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
