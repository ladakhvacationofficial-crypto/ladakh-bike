'use client'
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, AlertTriangle, XCircle, RefreshCw } from 'lucide-react'
import EChart from './EChart'
import { getPackages, getCategories, getBanners, getGallery, getBlogsAdmin, getSettings, getPages } from '@/lib/adminApi'

const HOMEPAGE_CIRCLES = ['Umling La', 'Ladakh', 'Zanskar', 'Spiti', 'Treks', 'Nubra', 'Pangong', 'Biking', 'All Girls']

type Task = { label: string; done: boolean; severity: 'high' | 'med'; hint?: string }

export default function SeoHealth() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    Promise.all([
      getPackages(), getCategories(), getBanners(), getGallery(), getBlogsAdmin(), getSettings(), getPages(),
    ]).then(([packages, cats, banners, gallery, blogs, settings, pages]) => {
      setData({
        packages: packages || [], cats: cats || [], banners: banners || [],
        gallery: gallery || [], blogs: blogs || [], settings: settings || {}, pages: pages || [],
      })
    }).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const model = useMemo(() => {
    if (!data) return null
    const { packages, cats, banners, gallery, blogs, settings, pages } = data
    const pct = (a: number, b: number) => (b === 0 ? 0 : Math.round((a / b) * 100))

    const circleCats = cats.filter((c: any) => HOMEPAGE_CIRCLES.includes(c.name))
    const circlesWithImg = circleCats.filter((c: any) => c.image).length
    const pkgWithCover = packages.filter((p: any) => p.coverImage).length
    const pkgWithBanner = packages.filter((p: any) => p.bannerImage).length
    const publishedBlogs = blogs.filter((b: any) => b.isPublished).length
    const activeBanners = banners.filter((b: any) => b.isActive).length
    const pagesWithTitle = pages.filter((p: any) => p.title && p.description).length

    // Category scores (0–100)
    const metadata = Math.round((
      (settings.metaTitle ? 100 : 0) + (settings.metaDescription ? 100 : 0) +
      (settings.metaKeywords ? 100 : 0) + (settings.ogImage ? 100 : 0) +
      pct(pagesWithTitle, pages.length || 1)
    ) / 5)
    const media = Math.round((
      pct(pkgWithCover, packages.length || 1) +
      pct(circlesWithImg, circleCats.length || 1) +
      (gallery.length >= 6 ? 100 : Math.round((gallery.length / 6) * 100))
    ) / 3)
    const content = Math.round((
      (publishedBlogs >= 3 ? 100 : Math.round((publishedBlogs / 3) * 100)) +
      (packages.length >= 5 ? 100 : Math.round((packages.length / 5) * 100))
    ) / 2)
    const conversion = Math.round((
      (activeBanners >= 2 ? 100 : Math.round((activeBanners / 2) * 100)) +
      pct(pkgWithBanner, packages.length || 1)
    ) / 2)

    const categories = [
      { name: 'Metadata',   score: metadata },
      { name: 'Media',      score: media },
      { name: 'Content',    score: content },
      { name: 'Conversion', score: conversion },
    ]
    const overall = Math.round(categories.reduce((s, c) => s + c.score, 0) / categories.length)

    const tasks: Task[] = [
      { label: 'Set a site meta title', done: !!settings.metaTitle, severity: 'high', hint: 'SEO → Site Metadata' },
      { label: 'Write a meta description (150–160 chars)', done: !!settings.metaDescription, severity: 'high', hint: 'SEO → Site Metadata' },
      { label: 'Add target keywords', done: !!settings.metaKeywords, severity: 'med', hint: 'SEO → Site Metadata' },
      { label: 'Set a social share image (og:image)', done: !!settings.ogImage, severity: 'med', hint: 'SEO → Site Metadata' },
      { label: `Give every page a title & description (${pagesWithTitle}/${pages.length})`, done: pages.length > 0 && pagesWithTitle === pages.length, severity: 'high', hint: 'SEO → Pages' },
      { label: `Add cover photos to all packages (${pkgWithCover}/${packages.length})`, done: packages.length > 0 && pkgWithCover === packages.length, severity: 'high', hint: 'Photos → Packages' },
      { label: `Photograph every homepage circle (${circlesWithImg}/${circleCats.length})`, done: circleCats.length > 0 && circlesWithImg === circleCats.length, severity: 'med', hint: 'Photos → Categories' },
      { label: `Upload at least 6 gallery photos (${gallery.length}/6)`, done: gallery.length >= 6, severity: 'med', hint: 'Photos → Gallery' },
      { label: `Publish at least 3 blog posts (${publishedBlogs}/3)`, done: publishedBlogs >= 3, severity: 'med', hint: 'SEO → Blog Posts' },
      { label: `Keep 2+ promo banners active (${activeBanners})`, done: activeBanners >= 2, severity: 'med', hint: 'Photos → Banners' },
    ]

    return { overall, categories, tasks }
  }, [data])

  const gaugeColor = (s: number) => (s >= 80 ? '#22c55e' : s >= 55 ? '#E8A33D' : '#ef4444')

  const gaugeOption = model && {
    series: [{
      type: 'gauge', startAngle: 210, endAngle: -30, min: 0, max: 100, radius: '96%', center: ['50%', '58%'],
      progress: { show: true, width: 14, roundCap: true, itemStyle: { color: gaugeColor(model.overall) } },
      axisLine: { lineStyle: { width: 14, color: [[1, 'rgba(255,255,255,0.08)']] } },
      pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false },
      axisLabel: { color: 'rgba(255,255,255,0.35)', fontSize: 10, distance: -18 },
      anchor: { show: false },
      detail: { valueAnimation: true, offsetCenter: [0, '-2%'], fontSize: 40, fontWeight: 800, color: '#fff', formatter: '{value}' },
      title: { offsetCenter: [0, '26%'], color: 'rgba(255,255,255,0.5)', fontSize: 12 },
      data: [{ value: model.overall, name: 'SEO Health' }],
    }],
  }

  const barOption = model && {
    grid: { left: 92, right: 24, top: 8, bottom: 8 },
    xAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }, axisLabel: { color: 'rgba(255,255,255,0.4)' } },
    yAxis: { type: 'category', data: model.categories.map((c) => c.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 12 } },
    series: [{
      type: 'bar', barWidth: 14, data: model.categories.map((c) => ({ value: c.score, itemStyle: { color: gaugeColor(c.score), borderRadius: 7 } })),
      label: { show: true, position: 'right', color: '#fff', fontSize: 11, formatter: '{c}%' },
    }],
  }

  if (loading || !model) return <div className="text-slate-400 animate-pulse text-sm py-10">Analysing your site…</div>

  const openTasks = model.tasks.filter((t) => !t.done)
  const PANEL = { background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' } as const

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-sm">A live scan of your on-site SEO signals. Fix the tasks to raise the score.</p>
        <button onClick={load} className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-lg" style={{ background: '#1c2436' }}>
          <RefreshCw size={13} /> Rescan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl p-4" style={PANEL}>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Overall Health</p>
          <EChart option={gaugeOption} height={240} />
        </div>
        <div className="rounded-2xl p-4" style={PANEL}>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Score by Area</p>
          <EChart option={barOption} height={220} />
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden" style={PANEL}>
        <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-white">Today's Tasks</p>
          <span className="text-xs text-slate-400">{openTasks.length} to do · {model.tasks.length - openTasks.length} done</span>
        </div>
        <div>
          {model.tasks.map((t, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              {t.done
                ? <CheckCircle2 size={18} className="text-green-400 flex-shrink-0" />
                : t.severity === 'high'
                  ? <XCircle size={18} className="text-red-400 flex-shrink-0" />
                  : <AlertTriangle size={18} className="text-amber-400 flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${t.done ? 'text-slate-500 line-through' : 'text-white'}`}>{t.label}</p>
                {!t.done && t.hint && <p className="text-[11px] text-slate-500">{t.hint}</p>}
              </div>
              {!t.done && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t.severity === 'high' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'}`}>
                  {t.severity === 'high' ? 'Priority' : 'Improve'}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
