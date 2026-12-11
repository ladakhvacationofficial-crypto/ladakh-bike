'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  Utensils, Tent, Bus, UserCheck, FileCheck, Bike,
  ShieldCheck, Repeat, CreditCard, Award, Mountain, Users, MapPin, Hotel, Heart, CheckCircle2,
} from 'lucide-react'
import { SITE } from '@/lib/siteData'

const BLUE   = '#1469FF'
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const THUMBS = [
  'linear-gradient(160deg,#0d1b2a,#1e3a5f)',
  'linear-gradient(160deg,#1a3a2a,#2d5a3d)',
  'linear-gradient(160deg,#2a1a0d,#5a3a1a)',
  'linear-gradient(160deg,#1a0d2a,#3a1a5a)',
]

function Rs(n: number) { return '₹' + (n || 0).toLocaleString('en-IN') }

function Stars({ n, count }: { n: number; count: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex">
        {[1,2,3,4,5].map(i => (
          <svg key={i} className="w-4 h-4" fill={i <= Math.round(n) ? '#F59E0B' : '#E5E7EB'} viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      <span className="text-sm font-semibold text-gray-800">{n}</span>
      <span className="text-sm text-gray-500">({count?.toLocaleString()}+ Reviews)</span>
    </div>
  )
}

// Desktop section IDs for scroll-spy
const DESKTOP_SECTIONS = [
  { id: 'overview',     label: 'Overview'              },
  { id: 'itinerary',   label: 'Itinerary'              },
  { id: 'inclusions',  label: 'Inclusions & Exclusions'},
  { id: 'cancellation',label: 'Cancellation Policy'    },
  { id: 'faqs',        label: 'Things To Know'         },
]

export default function PackageDetailClient({ pkg, departures }: { pkg: any; departures: any[] }) {
  // ── Mobile tab state ────────────────────────────────────────────────────
  const [mainTab,   setMainTab]   = useState<'overview'|'detail'|'info'>('overview')
  const [detTab,    setDetTab]    = useState<'itinerary'|'pricing'|'batches'>('itinerary')
  const [infoTab,   setInfoTab]   = useState<'inclusions'|'cancellation'>('inclusions')
  const [inclSide,  setInclSide]  = useState<'inc'|'exc'>('inc')
  const [openDay,   setOpenDay]   = useState<number|null>(null)
  const [occ,       setOcc]       = useState<'triple'|'double'>('triple')
  const [bMonth,    setBMonth]    = useState<number|null>(null)
  const [openBatch, setOpenBatch] = useState<number|null>(null)
  const [showMore,  setShowMore]  = useState(false)
  const [compact,   setCompact]   = useState(false)

  // ── Desktop scroll-spy state ────────────────────────────────────────────
  const [activeSection, setActiveSection] = useState('overview')

  useEffect(() => {
    const fn = () => setCompact(window.scrollY > 260)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // IntersectionObserver for desktop scroll-spy
  useEffect(() => {
    if (window.innerWidth < 1024) return
    const observers: IntersectionObserver[] = []
    DESKTOP_SECTIONS.forEach(({ id }) => {
      setActiveSection(id); const el = document.getElementById(`section-${id}`)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id) },
        { rootMargin: '-124px 0px -50% 0px', threshold: 0 }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach(o => o.disconnect())
  }, [])

  const scrollTo = (id: string) => {
    setActiveSection(id); const el = document.getElementById(`section-${id}`)
    if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY - 124; window.scrollTo({ top, behavior: "smooth" })
  }

  // ── Data ────────────────────────────────────────────────────────────────
  const byMonth: Record<number, any[]> = departures.reduce((acc, d) => {
    const m = new Date(d.startDate).getMonth()
    if (!acc[m]) acc[m] = []; acc[m].push(d); return acc
  }, {})
  const activeM = Object.keys(byMonth).map(Number)
  useEffect(() => { if (bMonth === null && activeM.length) setBMonth(activeM[0]) }, [activeM.length])
  const shownBatches = bMonth !== null ? (byMonth[bMonth] || []) : departures

  const basePrice = occ === 'triple' ? (pkg.discountedPrice || 0) : Math.round((pkg.discountedPrice || 0) * 1.12)
  const baseOrig  = occ === 'triple' ? (pkg.originalPrice  || 0) : Math.round((pkg.originalPrice  || 0) * 1.12)

  const itinerary  : any[]    = Array.isArray(pkg.itinerary)          ? pkg.itinerary          : []
  const inclusions : string[] = Array.isArray(pkg.inclusions)         ? pkg.inclusions         : []
  const exclusions : string[] = Array.isArray(pkg.exclusions)         ? pkg.exclusions         : []
  const highlights : string[] = Array.isArray(pkg.highlights)         ? pkg.highlights         : []
  const bikeOptions: any[]    = Array.isArray(pkg.bikeOptions)        ? pkg.bikeOptions        : []
  const cancelPol  : any[]    = Array.isArray(pkg.cancellationPolicy) ? pkg.cancellationPolicy : []
  const waLink = `https://wa.me/${SITE.whatsapp}?text=Hi%2C%20I%27m%20interested%20in%20${encodeURIComponent(pkg.title ||'')}`

  // ── Shared sub-components ───────────────────────────────────────────────
  const ItineraryDays = () => (
    <div className="space-y-3">
      {itinerary.map((day, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <button onClick={() => setOpenDay(openDay === i ? null : i)}
            className="w-full flex items-center gap-4 px-4 py-4 text-left hover:bg-gray-50 transition-colors">
            <div className="flex-shrink-0 text-center border border-gray-200 rounded-xl p-2 min-w-14 bg-white">
              <div className="text-xl font-bold text-gray-800 leading-none">{day.day}</div>
              <div className="text-[11px] text-gray-400 mt-0.5">Day</div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 leading-snug">{day.title}</p>
              {(day.altitude || day.distance) && (
                <p className="text-xs text-gray-400 mt-1">{[day.altitude, day.distance].filter(Boolean).join(' · ')}</p>
              )}
            </div>
            <svg className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${openDay === i ? 'rotate-180' : ''}`}
                 fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
            </svg>
          </button>
          {openDay === i && (
            <div className="px-5 pb-5 pt-2 border-t border-gray-100">
              <div className="flex gap-2 mb-3 flex-wrap">
                {day.meals && <span className="inline-flex items-center gap-1.5 text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium"><Utensils size={12} strokeWidth={1.8} /> {day.meals}</span>}
                {day.accommodation && <span className="inline-flex items-center gap-1.5 text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-full font-medium"><Hotel size={12} strokeWidth={1.8} /> {day.accommodation}</span>}
              </div>
              {Array.isArray(day.activities) && day.activities.length > 0 && (
                <ul className="space-y-2.5">
                  {day.activities.map((a: string, j: number) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-gray-700 leading-relaxed">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0 bg-gray-300"/>
                      {a}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )

  const InclusionsList = ({ side }: { side: 'inc'|'exc' }) => (
    <div className="space-y-3">
      {(side === 'inc' ? inclusions : exclusions).map((item, i) => (
        <div key={i} className="flex items-start gap-3">
          <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5 ${side === 'inc' ? 'bg-green-100' : 'bg-red-50'}`}>
            <svg className={`w-3.5 h-3.5 ${side === 'inc' ? 'text-green-600' : 'text-red-500'}`}
                 fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              {side === 'inc'
                ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                : <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              }
            </svg>
          </div>
          <span className="text-sm text-gray-700 leading-relaxed">{item}</span>
        </div>
      ))}
    </div>
  )

  const CancellationTable = () => (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
      <table className="w-full text-sm" style={{ minWidth: '360px' }}>
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 w-32"/>
            {cancelPol.map((row, i) => (
              <th key={i} className="px-3 py-3 text-xs font-semibold text-gray-600 text-center">{row.days}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-gray-100">
            <td className="px-4 py-3 text-xs font-semibold text-gray-600">Charge</td>
            {cancelPol.map((row, i) => (
              <td key={i} className="px-3 py-3 text-xs text-center font-semibold">
                {row.charge === 'Free' ? <span className="text-green-600">Free</span> : <span className="text-red-500">{row.charge}</span>}
              </td>
            ))}
          </tr>
          <tr>
            <td className="px-4 py-3 text-xs font-semibold text-gray-600">Refund</td>
            {cancelPol.map((row, i) => (
              <td key={i} className="px-3 py-3 text-xs text-center text-gray-600">{row.refund}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )

  const FAQS = [
    { q: 'What is the best time to visit Ladakh?', a: 'June to September is ideal. Roads are open, weather is clear, and all high passes including Khardung La and Umling La are accessible.' },
    { q: 'Is a permit required for Ladakh?', a: 'Yes, an Inner Line Permit (ILP) is required for Nubra Valley, Pangong Tso, and Hanle. We handle all permits included in the package price.' },
    { q: 'What fitness level is required?', a: 'Basic fitness is sufficient. You should be comfortable sitting on a motorcycle for 6-8 hours. Prior riding experience of 1-2 years is recommended.' },
    { q: 'What bikes are provided?', a: 'Royal Enfield Himalayan 450cc is standard. Upgrades to KTM 390 Adventure and BMW GS 310 are available at additional cost.' },
    { q: 'What happens if I get altitude sickness?', a: 'Our captains are trained in altitude sickness management. We carry oxygen cylinders and medicines. In serious cases, immediate descent to lower altitude is arranged.' },
  ]

  return (
    <div className="bg-white min-h-screen">

      {/* ── MOBILE COMPACT STICKY HEADER ─────────────────────────────────── */}
      <div className={`fixed inset-x-0 top-0 z-50 lg:hidden bg-white shadow transition-transform duration-300 ${compact ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="flex items-center px-4 py-3 gap-3">
          <Link href="/packages">
            <div className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm" style={{ background: BLUE }}>
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
              </svg>
            </div>
          </Link>
          <span className="flex-1 text-sm font-semibold text-gray-800 truncate text-center">{pkg.title}</span>
          <div className="flex gap-2">
            {[
              <svg key="s" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35"/></svg>,
              <svg key="p" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>,
            ].map((icon, i) => (
              <button key={i} className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm" style={{ background: BLUE }}>
                <span className="text-white">{icon}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-60 lg:h-[420px] overflow-hidden"
           style={{ background: 'linear-gradient(160deg,#0d1b2a,#1e3a5f 55%,#2d5f8f)' }}>
        {(pkg.bannerImage || pkg.coverImage) && <img src={pkg.bannerImage || pkg.coverImage} alt={pkg.title} className="absolute inset-0 w-full h-full object-cover"/>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"/>
        <svg className="absolute bottom-0 inset-x-0 w-full opacity-20" viewBox="0 0 1440 80" fill="white" preserveAspectRatio="none">
          <path d="M0 80L180 30L360 60L540 10L720 45L900 15L1080 40L1260 20L1440 35V80H0Z"/>
        </svg>
        <div className="absolute bottom-4 left-4 right-12">
          <p className="text-white font-bold text-xl lg:text-3xl leading-tight drop-shadow-lg">{pkg.title}</p>
          <p className="text-white/70 text-xs mt-1">{pkg.route}</p>
        </div>
        <Link href="/packages" className="absolute top-20 left-4 lg:hidden w-9 h-9 rounded-full bg-white flex items-center justify-center shadow">
          <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <button className="absolute top-20 right-4 lg:top-5 lg:right-6 w-9 h-9 rounded-full bg-white flex items-center justify-center shadow lg:hidden">
          <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
          </svg>
        </button>
      </div>

      {/* ── PHOTO STRIP ──────────────────────────────────────────────────── */}
      <div className="flex gap-2 px-3 py-2.5 bg-white border-b border-gray-100 lg:px-8">
        {THUMBS.map((g, i) => (
          <div key={i} className="w-[22%] lg:w-28 aspect-[4/3] rounded-xl overflow-hidden flex-shrink-0" style={{ background: g }}>
            {pkg.images?.[i] && <img src={pkg.images[i]} alt="" className="w-full h-full object-cover"/>}
          </div>
        ))}
        <button className="w-[22%] lg:w-28 aspect-[4/3] rounded-xl flex-shrink-0 bg-gray-900 flex flex-col items-center justify-center text-white">
          <span className="text-sm font-bold">9+</span>
          <span className="text-[10px] text-gray-300">Photos More</span>
        </button>
      </div>

      {/* ── MAIN 2-COLUMN LAYOUT ─────────────────────────────────────────── */}
      <div className="lg:flex lg:gap-8 lg:max-w-7xl lg:mx-auto lg:px-8 lg:pt-6">

        {/* ── LEFT CONTENT ───────────────────────────────────────────────── */}
        <div className="lg:flex-1 min-w-0">

          {/* Title + Rating + Details (both mobile & desktop) */}
          <div className="px-4 pt-4 pb-3 lg:px-0 lg:pt-0">
            <h1 className="text-[22px] lg:text-3xl font-bold text-gray-900 leading-snug">{pkg.title}</h1>
            {pkg.tagline && <p className="text-sm text-gray-500 mt-1">{pkg.tagline}</p>}
            <div className="mt-2"><Stars n={pkg.rating || 4.9} count={pkg.reviewCount || 1247}/></div>
          </div>

          {/* Details + Inclusions + Trust (both) */}
          <div className="px-4 pb-3 lg:px-0">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Details</p>
            <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3 mb-2 shadow-sm">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke={BLUE} strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              </svg>
              <span className="text-base font-semibold text-gray-800">{pkg.route}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex flex-col items-center shadow-sm">
                <svg className="w-6 h-6 mb-1" fill="none" stroke={BLUE} strokeWidth={1.5} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
                <span className="text-xs font-semibold text-gray-700">{pkg.category?.name || 'Bike Trip'}</span>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex flex-col items-center shadow-sm">
                <svg className="w-6 h-6 mb-1" fill="none" stroke={BLUE} strokeWidth={1.5} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/></svg>
                <span className="text-xs font-semibold text-gray-700">{pkg.duration}</span>
              </div>
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Inclusions</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-3">
              {[[Utensils,'Meals'],[Tent,'Stays'],[Bus,'Transfers'],[UserCheck,'Captain'],[FileCheck,'Permits'],[Bike,'Bike']].map(([Icon,label]: any, i) => (
                <div key={i} className="flex-shrink-0 flex flex-col items-center bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm gap-1 min-w-14 text-center">
                  <Icon size={20} strokeWidth={1.7} color={BLUE} />
                  <span className="text-[11px] text-gray-600 whitespace-nowrap">{label}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[[ShieldCheck,'Safe Travel'],[Repeat,'Flexible Cancellation'],[CreditCard,'Easy EMI'],[Award,'Certified Captains']].map(([Icon,label]: any, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: '#EEF3FF' }}>
                    <Icon size={17} strokeWidth={1.7} color={BLUE} />
                  </div>
                  <span className="text-xs font-medium text-gray-600 leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Promo banner */}
          <div className="mx-4 mb-4 lg:mx-0 rounded-xl overflow-hidden" style={{ background: 'linear-gradient(135deg,#1469FF,#0d1b2a)', height: '72px' }}>
            <div className="w-full h-full flex items-center justify-between px-5">
              <div className="text-white">
                <p className="font-bold text-sm">Welcome to Ladakh</p>
                <p className="text-xs text-white/70">Leh-based · 2,500+ riders since 2015</p>
              </div>
              <a href={waLink} target="_blank" className="text-xs font-bold bg-white px-3 py-2 rounded-lg" style={{ color: BLUE }}>Enquire</a>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════
              DESKTOP: Scroll-spy sticky tab nav + all sections on page
              MOBILE:  Content-switching 3-tab nav
              ════════════════════════════════════════════════════════════ */}

          {/* ── DESKTOP TAB NAV (scroll-spy) ─────────────────────────────── */}
          <div className="hidden lg:block sticky top-16 z-30 bg-white border-b border-t border-gray-200 shadow-sm mb-8">
            <div className="flex overflow-x-auto scrollbar-hide">
              {DESKTOP_SECTIONS.map(({ id, label }) => (
                <button key={id}
                  onClick={() => scrollTo(id)}
                  className={`flex-shrink-0 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-colors border-b-2
                    ${activeSection === id ? 'border-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                  style={activeSection === id ? { color: BLUE } : {}}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* ── DESKTOP: ALL SECTIONS ON ONE PAGE ────────────────────────── */}
          <div className="hidden lg:block space-y-12 px-0 pb-16">

            {/* OVERVIEW */}
            <section id="section-overview">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
              <div className={`text-base text-gray-700 leading-relaxed ${showMore ? '' : 'line-clamp-5'}`}>
                {pkg.description}
              </div>
              {pkg.description?.length > 300 && (
                <button onClick={() => setShowMore(v => !v)} className="text-sm font-semibold mt-2" style={{ color: BLUE }}>
                  {showMore ? 'View Less ↑' : 'View More ↓'}
                </button>
              )}
              {highlights.length > 0 && (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5" style={{ background: BLUE }}>
                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                        </svg>
                      </div>
                      <span className="text-sm text-gray-700">{h}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* GALLERY */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Gallery</h2>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 rounded-2xl overflow-hidden" style={{ background: THUMBS[0], height: '220px' }}>
                  {pkg.images?.[0] && <img src={pkg.images[0]} alt="" className="w-full h-full object-cover"/>}
                </div>
                <div className="flex flex-col gap-3">
                  {THUMBS.slice(1, 3).map((g, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden flex-1" style={{ background: g }}>
                      {pkg.images?.[i+1] && <img src={pkg.images[i+1]} alt="" className="w-full h-full object-cover"/>}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ITINERARY */}
            <section id="section-itinerary">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Itinerary</h2>
              <p className="text-sm text-gray-500 mb-5">{itinerary.length} days · Click any day to expand</p>
              <ItineraryDays/>

              {/* Age limit cards */}
              <div className="mt-8">
                <h3 className="text-lg font-bold text-gray-900 mb-3">Age Limit (Trip Wise)</h3>
                <div className="grid grid-cols-4 gap-3">
                  {[['Bike Trips',`${pkg.minAge||18}–45`],['Expeditions',`${pkg.minAge||18}–48`],['Group Tours',`${pkg.minAge||18}–40`],['Custom','No Limit']].map(([type,range], i) => (
                    <div key={i} className="border border-gray-200 rounded-xl overflow-hidden text-center">
                      <div className="px-3 py-2 border-b border-gray-100 text-xs text-gray-500">{type}</div>
                      <div className="px-3 py-2.5 text-sm font-bold text-gray-800">{range}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* INCLUSIONS & EXCLUSIONS */}
            <section id="section-inclusions">
              <h2 className="text-2xl font-bold text-gray-900 mb-5">Inclusions &amp; Exclusions</h2>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                      <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                    </span>
                    Inclusions
                  </h3>
                  <InclusionsList side="inc"/>
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-red-50 flex items-center justify-center">
                      <svg className="w-3 h-3 text-red-500" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
                    </span>
                    Exclusions
                  </h3>
                  <InclusionsList side="exc"/>
                </div>
              </div>
            </section>

            {/* CANCELLATION POLICY */}
            <section id="section-cancellation">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-bold text-gray-900">Cancellation Policy</h2>
                <button className="text-sm font-semibold px-4 py-2 rounded-full border text-blue-600 border-blue-200 hover:bg-blue-50">View Full T&amp;C</button>
              </div>
              <CancellationTable/>
              <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <p className="text-sm text-amber-800">
                  <strong>Note:</strong> Cancellations must be submitted via email. Refunds processed within 7–10 business days.
                </p>
              </div>
            </section>

            {/* FAQS / THINGS TO KNOW */}
            <section id="section-faqs">
              <h2 className="text-2xl font-bold text-gray-900 mb-5">Things To Know</h2>
              <div className="space-y-3">
                {FAQS.map((faq, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <button onClick={() => setOpenDay(openDay === 200+i ? null : 200+i)}
                      className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors">
                      <span className="text-sm font-semibold text-gray-800 pr-4">{faq.q}</span>
                      <svg className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${openDay === 200+i ? 'rotate-180' : ''}`}
                           fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                      </svg>
                    </button>
                    {openDay === 200+i && (
                      <div className="px-5 pb-4 border-t border-gray-100 pt-3 text-sm text-gray-600 leading-relaxed">{faq.a}</div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ── MOBILE: 3-TAB CONTENT SWITCHING ──────────────────────────── */}
          <div className="lg:hidden">
            {/* Mobile sticky tab nav */}
            <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
              <div className="flex overflow-x-auto scrollbar-hide border-b border-gray-100">
                {[['overview','Overview'],['detail','Tour Detail'],['info','Tour Information']].map(([id,label]) => (
                  <button key={id} onClick={() => setMainTab(id as any)}
                    className={`flex-shrink-0 flex-1 px-4 py-3.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors
                      ${mainTab === id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}>
                    {label}
                  </button>
                ))}
              </div>
              {mainTab === 'detail' && (
                <div className="flex overflow-x-auto scrollbar-hide">
                  {[['itinerary','Itinerary'],['pricing','Pricing'],['batches','Batches']].map(([id,lbl]) => (
                    <button key={id} onClick={() => setDetTab(id as any)}
                      className={`flex-shrink-0 flex-1 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors
                        ${detTab === id ? 'text-white' : 'text-gray-500'}`}
                      style={detTab === id ? { background: BLUE } : {}}>
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
              {mainTab === 'info' && (
                <div className="flex overflow-x-auto scrollbar-hide">
                  {[['inclusions','Inclusions & Exclusions'],['cancellation','Cancellation Policy']].map(([id,lbl]) => (
                    <button key={id} onClick={() => setInfoTab(id as any)}
                      className={`flex-shrink-0 flex-1 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors
                        ${infoTab === id ? 'text-white' : 'text-gray-500'}`}
                      style={infoTab === id ? { background: BLUE } : {}}>
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Overview Tab */}
            {mainTab === 'overview' && (
              <div className="px-4 py-5 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-3">Overview</h2>
                  <div className={`text-sm text-gray-600 leading-relaxed ${showMore ? '' : 'line-clamp-5'}`}>{pkg.description}</div>
                  {pkg.description?.length > 200 && (
                    <button onClick={() => setShowMore(v=>!v)} className="text-sm font-semibold mt-2" style={{ color: BLUE }}>
                      {showMore ? 'View Less ↑' : 'View More ↓'}
                    </button>
                  )}
                </div>
                {highlights.length > 0 && (
                  <div>
                    <h2 className="text-base font-bold text-gray-900 mb-3">Trip Highlights</h2>
                    <div className="space-y-2">
                      {highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-2.5">
                          <div className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5" style={{ background: BLUE }}>
                            <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                          </div>
                          <span className="text-sm text-gray-700">{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2">
                  {[[Mountain,'Difficulty',pkg.difficulty||'—'],[Users,'Group Size',`Max ${pkg.maxGroupSize||16}`],[MapPin,'Max Alt.',pkg.maxAltitude||'—']].map(([Icon,lbl,val]: any,i)=>(
                    <div key={i} className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-center">
                      <Icon size={20} strokeWidth={1.7} color={BLUE} className="mx-auto mb-1" />
                      <div className="text-[11px] text-gray-400">{lbl}</div>
                      <div className="text-xs font-bold text-gray-800 mt-0.5">{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mobile Tour Detail Tab */}
            {mainTab === 'detail' && (
              <div className="px-4 py-5">
                {detTab === 'itinerary' && (
                  <>
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Itinerary</h2>
                    <ItineraryDays/>
                    <div className="mt-6">
                      <h3 className="text-base font-bold text-gray-900 mb-3">Age Limit (Trip Wise)</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {[['Bike Trips',`${pkg.minAge||18}–45`],['Expeditions',`${pkg.minAge||18}–48`],['Group Tours',`${pkg.minAge||18}–40`],['Custom','No Limit']].map(([t,r],i)=>(
                          <div key={i} className="border border-gray-200 rounded-xl overflow-hidden text-center">
                            <div className="px-3 py-2 border-b border-gray-100 text-xs text-gray-500">{t}</div>
                            <div className="px-3 py-2.5 text-sm font-bold text-gray-800">{r}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                {detTab === 'pricing' && (
                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <h2 className="text-base font-bold text-gray-900">Select Occupancy</h2>
                      </div>
                      <div className="flex rounded-xl overflow-hidden border border-gray-200">
                        {([['triple','Triple Occupancy'],['double','Double Occupancy']] as const).map(([val,lbl])=>(
                          <button key={val} onClick={()=>setOcc(val)}
                            className={`flex-1 py-3 text-sm font-semibold transition-colors ${occ===val?'text-white':'bg-white text-gray-600'}`}
                            style={occ===val?{background:BLUE}:{}}>
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                    {(bikeOptions.length > 0 ? bikeOptions : [{name:'RE Himalayan 450',included:true}]).map((b:any,i:number)=>{
                      const tierPrice = typeof b.totalPrice === 'number'
                        ? (occ === 'triple' ? b.totalPrice : Math.round(b.totalPrice * 1.12))
                        : (basePrice + (Number(b.price) || 0))
                      const tierOrig = typeof b.originalPrice === 'number'
                        ? (occ === 'triple' ? b.originalPrice : Math.round(b.originalPrice * 1.12))
                        : (baseOrig + (Number(b.price) || 0))
                      return (
                      <div key={i} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                          <h3 className="text-sm font-bold text-gray-800">{b.name}</h3>
                          {b.included && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">Popular</span>}
                        </div>
                        <div className="divide-y divide-gray-100">
                          <div className="flex items-center justify-between px-4 py-3">
                            <div>
                              <span className="text-sm text-gray-700 font-medium">{b.riderType || 'Dual Rider'}</span>
                              {b.note && <p className="text-[11px] text-gray-400">{b.note}</p>}
                            </div>
                            <div className="text-right tnum">
                              <div className="text-xs text-gray-400 line-through">{Rs(tierOrig)}</div>
                              <div className="text-sm font-bold text-gray-900">{Rs(tierPrice)}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )})}
                    <p className="text-xs text-red-500 text-right">* +5% GST applicable</p>
                  </div>
                )}
                {detTab === 'batches' && (
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <h2 className="text-base font-bold text-gray-900 flex-shrink-0">Batches</h2>
                      <div className="flex gap-2 overflow-x-auto scrollbar-hide flex-1">
                        <button onClick={()=>setBMonth(null)}
                          className={`flex-shrink-0 text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${bMonth===null?'text-white border-transparent':'border-gray-300 text-gray-600'}`}
                          style={bMonth===null?{background:BLUE}:{}}>All</button>
                        {activeM.map(m=>(
                          <button key={m} onClick={()=>setBMonth(m)}
                            className={`flex-shrink-0 text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${bMonth===m?'text-white border-transparent':'border-gray-300 text-gray-600'}`}
                            style={bMonth===m?{background:BLUE}:{}}>
                            {MONTHS[m]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                      {shownBatches.map((d:any,i:number)=>{
                        const s=new Date(d.startDate); const e=new Date(d.endDate)
                        const m=d.metrics
                        const total=m?.totalSeats ?? d.seats ?? 15
                        const joined=m?.joinedTotal ?? d.bookedSeats ?? 0
                        const minGrp=m?.minGroupSize ?? d.minSeats ?? 15
                        const left=m?.available ?? Math.max(0, total - joined)
                        const interest=m?.shownInterest ?? d.interestedCount ?? 0
                        const confirmed=m?.isConfirmedDeparture ?? joined >= minGrp
                        const hot=m?.isFillingFast || m?.isAlmostFull || d.status==='filling_fast'
                        const pct=m?.fill ?? Math.min(100, Math.round((joined / Math.max(1, total)) * 100))
                        return (
                          <div key={i} className="border-b border-gray-100 last:border-b-0">
                            <button onClick={()=>setOpenBatch(openBatch===i?null:i)}
                              className="w-full flex items-center justify-between px-4 py-4 text-left hover:bg-gray-50 transition-colors gap-2">
                              <div>
                                <span className="text-sm font-semibold text-gray-800 block">
                                  {s.getDate()}-{MONTHS[s.getMonth()]} To {e.getDate()}-{MONTHS[e.getMonth()]}
                                </span>
                                <span className="text-[11px] text-gray-500 inline-flex items-center gap-2 mt-0.5 tnum">
                                  <span>{joined}/{total} Joined</span>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-1 text-rose-600"><Heart size={10}/> {interest} interested</span>
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${hot?'bg-orange-100 text-orange-600':confirmed?'bg-green-100 text-green-700':'bg-blue-50 text-blue-700'}`}>
                                  {hot?'Filling Fast':confirmed?'Confirmed':'Forming'}
                                </span>
                                <svg className={`w-4 h-4 text-gray-400 transition-transform ${openBatch===i?'rotate-180':''}`} fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/>
                                </svg>
                              </div>
                            </button>
                            {openBatch===i && (
                              <div className="px-4 pb-4 bg-gray-50 border-t border-gray-100">
                                <div className="h-1.5 rounded-full bg-gray-200 mt-3 overflow-hidden">
                                  <div style={{width:`${pct}%`,height:'100%',background:hot?'#E8A33D':confirmed?'#16a34a':'#1469FF'}}/>
                                </div>
                                <div className="flex items-center justify-between mt-3">
                                  <div>
                                    <p className="text-xs text-gray-500 tnum">{joined} joined · {left} spots left (Min {minGrp})</p>
                                    <p className="text-lg font-bold text-gray-900 mt-0.5 tnum">{Rs(d.price || pkg.discountedPrice)} <span className="text-xs text-gray-400 font-normal">+5% GST</span></p>
                                  </div>
                                  <Link href={`/packages/${pkg.slug}/book?departureId=${d.id}`} className="text-sm font-bold text-white px-5 py-2.5 rounded-xl" style={{background:BLUE}}>
                                    Book ₹{(pkg.bookingAmount/1000).toFixed(1).replace('.0','')}k
                                  </Link>
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                    <Link href={`/departures?slug=${pkg.slug}`} className="block text-center text-xs font-semibold text-blue-600 mt-3 hover:underline">
                      Open Live Batch Telemetry Meter &amp; Interest Tracker →
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Tour Information Tab */}
            {mainTab === 'info' && (
              <div className="px-4 py-5">
                {infoTab === 'inclusions' && (
                  <>
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Inclusions &amp; Exclusions</h2>
                    <div className="flex border-b border-gray-200 mb-4">
                      {[['inc','Inclusions'],['exc','Exclusions']].map(([id,lbl])=>(
                        <button key={id} onClick={()=>setInclSide(id as any)}
                          className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors ${inclSide===id?'border-blue-600 text-blue-600':'border-transparent text-gray-500'}`}>
                          {lbl}
                        </button>
                      ))}
                    </div>
                    <InclusionsList side={inclSide}/>
                  </>
                )}
                {infoTab === 'cancellation' && (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-bold text-gray-900">Cancellation Policy</h2>
                      <button className="text-xs font-semibold px-3 py-1.5 rounded-full border text-blue-600 border-blue-200">Full T&amp;C</button>
                    </div>
                    <CancellationTable/>
                    <div className="mt-5">
                      <h3 className="text-base font-bold text-gray-900 mb-3">FAQs</h3>
                      <div className="space-y-2">
                        {FAQS.map((faq,i)=>(
                          <div key={i} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <button onClick={()=>setOpenDay(openDay===200+i?null:200+i)}
                              className="w-full flex items-center justify-between px-4 py-4 text-left hover:bg-gray-50">
                              <span className="text-sm font-semibold text-gray-800 pr-4">{faq.q}</span>
                              <svg className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${openDay===200+i?'rotate-180':''}`}
                                   fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                              </svg>
                            </button>
                            {openDay===200+i && (
                              <div className="px-4 pb-4 border-t border-gray-100 pt-3 text-sm text-gray-600 leading-relaxed">{faq.a}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

        </div>{/* end left column */}

        {/* ── DESKTOP SIDEBAR ──────────────────────────────────────────────── */}
        <aside className="hidden lg:block w-80 xl:w-96 flex-shrink-0">
          <div className="sticky top-20 rounded-2xl border border-gray-200 shadow-xl overflow-hidden bg-white max-h-[85vh] overflow-y-auto">

            {/* Price + Book Now */}
            <div className="px-5 py-5 border-b border-gray-100">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-xs text-gray-400 line-through">{Rs(baseOrig)}</span>
                <span className="text-2xl font-bold text-gray-900">{Rs(basePrice)}</span>
              </div>
              <p className="text-xs text-gray-400">per person · +5% GST</p>
              <Link href={`/packages/${pkg.slug}/book`} className="block text-center w-full mt-4 py-3.5 rounded-xl text-white font-bold text-sm hover:opacity-90 transition-opacity" style={{ background: BLUE }}>
                Book Now
              </Link>
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                 className="mt-2 w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 border-2 border-green-500 text-green-600 hover:bg-green-50 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                Enquire on WhatsApp
              </a>
            </div>

            {/* Pricing */}
            <div className="px-5 py-4 border-b border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-gray-800">Pricing</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-400">Occupancy</span>
                  <span className="text-gray-300">·</span>
                  {([['triple','Triple'],['double','Double']] as const).map(([val,lbl])=>(
                    <button key={val} onClick={()=>setOcc(val)}
                      className={`font-semibold transition-colors ${occ===val?'underline':'text-gray-400 hover:text-gray-700'}`}
                      style={occ===val?{color:BLUE}:{}}>
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                {(bikeOptions.length > 0 ? bikeOptions : [{name:'RE Himalayan 450',included:true}]).map((b:any,i:number)=>{
                  const tierPrice = typeof b.totalPrice === 'number'
                    ? (occ === 'triple' ? b.totalPrice : Math.round(b.totalPrice * 1.12))
                    : (basePrice + (Number(b.price) || 0))
                  const tierOrig = typeof b.originalPrice === 'number'
                    ? (occ === 'triple' ? b.originalPrice : Math.round(b.originalPrice * 1.12))
                    : (baseOrig + (Number(b.price) || 0))
                  return (
                  <div key={i} className="border-b border-gray-100 last:border-b-0">
                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-700">{b.name}</span>
                      {b.included && <span className="text-[10px] font-semibold text-blue-600">Standard</span>}
                    </div>
                    <div className="flex items-center justify-between px-4 py-2.5">
                      <span className="text-xs text-gray-600">{b.riderType || 'Dual Rider'}</span>
                      <div className="text-right tnum">
                        <span className="text-xs text-gray-400 line-through mr-1">{Rs(tierOrig)}</span>
                        <span className="text-sm font-bold text-gray-900">{Rs(tierPrice)}</span>
                      </div>
                    </div>
                  </div>
                )})}
              </div>
              <p className="text-xs text-red-500 text-right mt-1.5">* +5% GST applicable</p>
            </div>

            {/* Batches */}
            <div className="px-5 py-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-gray-800">Batches</span>
                <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
                  <button onClick={()=>setBMonth(null)}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors flex-shrink-0 ${bMonth===null?'text-white border-transparent':'border-gray-300 text-gray-600'}`}
                    style={bMonth===null?{background:BLUE}:{}}>All</button>
                  {activeM.map(m=>(
                    <button key={m} onClick={()=>setBMonth(m)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors flex-shrink-0 ${bMonth===m?'text-white border-transparent':'border-gray-300 text-gray-600'}`}
                      style={bMonth===m?{background:BLUE}:{}}>
                      {MONTHS[m]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                {shownBatches.map((d:any,i:number)=>{
                  const s=new Date(d.startDate); const e=new Date(d.endDate)
                  const m=d.metrics
                  const total=m?.totalSeats ?? d.seats ?? 15
                  const joined=m?.joinedTotal ?? d.bookedSeats ?? 0
                  const minGrp=m?.minGroupSize ?? d.minSeats ?? 15
                  const left=m?.available ?? Math.max(0, total - joined)
                  const interest=m?.shownInterest ?? d.interestedCount ?? 0
                  const confirmed=m?.isConfirmedDeparture ?? joined >= minGrp
                  const hot=m?.isFillingFast || m?.isAlmostFull || d.status==='filling_fast'
                  const pct=m?.fill ?? Math.min(100, Math.round((joined / Math.max(1, total)) * 100))
                  return (
                    <div key={i} className="border-b border-gray-100 last:border-b-0">
                      <button onClick={()=>setOpenBatch(openBatch===i?null:i)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors gap-2">
                        <div>
                          <span className="text-xs font-semibold text-gray-800 block">
                            {s.getDate()}-{MONTHS[s.getMonth()]} To {e.getDate()}-{MONTHS[e.getMonth()]}
                          </span>
                          <span className="text-[10px] text-gray-500 inline-flex items-center gap-1.5 tnum">
                            <span>{joined}/{total} Joined</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5 text-rose-600"><Heart size={9}/> {interest}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${hot?'bg-orange-100 text-orange-600':confirmed?'bg-green-100 text-green-700':'bg-blue-50 text-blue-700'}`}>
                            {confirmed && <CheckCircle2 size={10} />}
                            {hot?'Filling Fast':confirmed?'Confirmed':'Forming'}
                          </span>
                          <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${openBatch===i?'rotate-180':''}`} fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/>
                          </svg>
                        </div>
                      </button>
                      {openBatch===i && (
                        <div className="px-4 pb-3 bg-gray-50 border-t border-gray-100">
                          <div className="h-1.5 rounded-full bg-gray-200 mt-2 overflow-hidden">
                            <div style={{width:`${pct}%`,height:'100%',background:hot?'#E8A33D':confirmed?'#16a34a':'#1469FF'}}/>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <div>
                              <p className="text-[10px] text-gray-500 tnum">{left} spots left · Min {minGrp}</p>
                              <span className="text-sm font-bold text-gray-900 tnum">{Rs(d.price || pkg.discountedPrice)} <span className="text-xs text-gray-400 font-normal">+GST</span></span>
                            </div>
                            <Link href={`/packages/${pkg.slug}/book?departureId=${d.id}`} className="text-xs font-bold text-white px-3 py-1.5 rounded-lg" style={{background:BLUE}}>
                              Book ₹{(pkg.bookingAmount/1000).toFixed(1).replace('.0','')}k
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              <Link href={`/departures?slug=${pkg.slug}`} className="block text-center text-[11px] font-semibold text-blue-600 mt-2.5 hover:underline">
                View Live Batch Meter &amp; Interest Tracker →
              </Link>
            </div>
          </div>
        </aside>

      </div>{/* end 2-col layout */}

      {/* ── MOBILE STICKY BOTTOM BAR ─────────────────────────────────────── */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-gray-400">Starts From</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs text-gray-400 line-through">{Rs(baseOrig)}</span>
            <span className="text-lg font-bold text-gray-900">{Rs(basePrice)}</span>
            <span className="text-[11px] text-gray-400">+5% GST</span>
          </div>
        </div>
        <Link href={`/packages/${pkg.slug}/book`} className="flex-shrink-0 text-white font-bold text-sm px-4 py-3 rounded-2xl whitespace-nowrap" style={{ background: BLUE }}>
          Book Now at {Rs(pkg.bookingAmount)}
        </Link>
        <a href={waLink} target="_blank" rel="noopener noreferrer"
           className="flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center text-white" style={{ background: '#25D366' }}>
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        </a>
      </div>

      <div className="h-24 lg:h-8"/>
    </div>
  )
}
