'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MapPin, Zap, Users, Star, Search, SlidersHorizontal, Mountain, ArrowRight } from 'lucide-react'
import { SITE } from '@/lib/siteData'

const BLUE = 'var(--cobalt-700)'
const API  = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

// DB category slugs — these drive the tab row below the hero.
const CATS = [
  { id: 'all',         label: 'All Trips' },
  { id: 'bike-trips',  label: 'Bike Trips' },
  { id: 'expedition',  label: 'Expeditions' },
  { id: 'premium',     label: 'Premium' },
  { id: 'photography', label: 'Photography' },
]
const DB_CAT_SLUGS = CATS.map(c => c.id)

// Homepage circle slugs are destinations, not DB categories. Map each to a
// keyword matched against title/route/description. '' means "show everything".
const DESTINATION_KEYWORD: Record<string, string> = {
  'umling-la':  'umling',
  ladakh:       'ladakh',
  zanskar:      'zanskar',
  spiti:        'spiti',
  trek:         'trek',
  nubra:        'nubra',
  pangong:      'pangong',
  biking:       '',
  'all-girls':  'women',
}

const SORTS = [
  { id: 'popular',  label: 'Most Popular' },
  { id: 'low',      label: 'Price: Low → High' },
  { id: 'high',     label: 'Price: High → Low' },
  { id: 'duration', label: 'Duration' },
]

function Rs(n: number) { return '₹' + n?.toLocaleString('en-IN') }

function PackageCard({ pkg }: { pkg: any }) {
  const saved = pkg.originalPrice - pkg.discountedPrice
  const pct   = Math.round(saved / pkg.originalPrice * 100)
  return (
    <Link href={`/packages/${pkg.slug}`}
      className="expedition-card block bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group">
      {/* Image */}
      <div className="relative h-44 overflow-hidden"
        style={{ background: 'var(--expedition-dusk)' }}>
        {pkg.coverImage && (
          <img src={pkg.coverImage} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"/>
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {pkg.isBestSeller && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-amber-900">
              <Star size={11} fill="currentColor" strokeWidth={0}/> BEST SELLER
            </span>
          )}
          {pct >= 10 && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: '#e53e3e' }}>{pct}% OFF</span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-white text-xs font-medium bg-black/75 px-2 py-1 rounded-lg">{pkg.duration}</span>
          <div className="flex items-center gap-1 text-white text-xs">
            <Star size={12} className="fill-amber-400 text-amber-400"/>
            <span className="font-semibold">{pkg.rating}</span>
            <span className="text-white/90">({(pkg.reviewCount||0).toLocaleString()})</span>
          </div>
        </div>
      </div>
      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 text-lg leading-snug mb-1">{pkg.title}</h3>
        <p className="text-sm text-gray-700 mb-3 line-clamp-2">{pkg.tagline || pkg.description}</p>
        <div className="flex gap-2 flex-wrap mb-3">
          {[
            pkg.route && { Icon: MapPin, val: pkg.route },
            pkg.difficulty && { Icon: Zap, val: pkg.difficulty },
            pkg.maxGroupSize && { Icon: Users, val: `Max ${pkg.maxGroupSize}` },
          ].filter(Boolean).map((b: any, i) => (
            <span key={i} className="inline-flex items-center gap-1 text-[11px] bg-gray-50 text-gray-600 px-2 py-0.5 rounded-lg border border-gray-100">
              <b.Icon size={14} aria-hidden="true" className="shrink-0 text-gray-600"/> {b.val}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            <div className="text-xs text-gray-600 line-through">{Rs(pkg.originalPrice)}</div>
            <div className="text-base font-bold text-gray-900">{Rs(pkg.discountedPrice)}</div>
            <div className="text-xs text-gray-600">per person +GST</div>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-white px-4 py-2 rounded-xl"
            style={{ background: BLUE }}>
            View Trip <ArrowRight size={15}/>
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function PackagesPage() {
  const [packages, setPackages]   = useState<any[]>([])
  const [loading,  setLoading]    = useState(true)
  const [cat,      setCat]        = useState('all')
  const [sort,     setSort]       = useState('popular')
  const [search,   setSearch]     = useState('')
  const [maxPrice, setMaxPrice]   = useState(100000)
  const [showFilter, setShowFilter] = useState(false)

  useEffect(() => {
    fetch(`${API}/packages`)
      .then(r => r.json())
      .then(d => { setPackages(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  // Resolve incoming ?category= / ?search= from homepage circles + mobile search.
  // Read straight from the URL after mount — avoids the useSearchParams prerender
  // suspense dance on this fully client-rendered page.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const catParam    = params.get('category')
    const searchParam = params.get('search')
    if (catParam && DB_CAT_SLUGS.includes(catParam)) {
      setCat(catParam)
      setSearch('')
    } else if (catParam && catParam in DESTINATION_KEYWORD) {
      setCat('all')
      setSearch(DESTINATION_KEYWORD[catParam])
    } else if (searchParam) {
      setSearch(searchParam)
    }
  }, [])

  const filtered = packages
    .filter(p => {
      const hay = `${p.title} ${p.description || ''} ${p.route || ''}`.toLowerCase()
      if (search && !hay.includes(search.toLowerCase())) return false
      if (cat !== 'all' && p.category?.slug !== cat) return false
      if (p.discountedPrice > maxPrice) return false
      return true
    })
    .sort((a, b) => {
      if (sort === 'low')      return a.discountedPrice - b.discountedPrice
      if (sort === 'high')     return b.discountedPrice - a.discountedPrice
      if (sort === 'duration') return a.nights - b.nights
      return (b.reviewCount||0) - (a.reviewCount||0)
    })

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero */}
      <div className="expedition-hero expedition-hero--catalog text-white py-10 px-4 lg:py-16 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <p className="expedition-hero__eyebrow text-sm font-medium mb-2">Leh-based since 2015 · 2,500+ riders</p>
          <h1 className="text-2xl lg:text-4xl font-bold mb-3">Ladakh Bike Trips & Expeditions</h1>
          <p className="text-white/90 text-sm lg:text-base mb-6">Hand-crafted routes through the world's highest motorable roads</p>
          {/* Search */}
          <div className="relative max-w-lg mx-auto">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={search} onChange={e => setSearch(e.target.value)}
              aria-label="Search trips, routes, destinations" placeholder="Search trips, routes, destinations..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white text-gray-800 text-sm placeholder-gray-400 focus:outline-none shadow-lg"/>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-1">
          {CATS.map(c => (
            <button key={c.id} onClick={() => setCat(c.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-all
                ${cat === c.id ? 'text-white border-transparent shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}
              style={cat === c.id ? { background: BLUE } : {}}>
              {c.label}
            </button>
          ))}
        </div>

        {/* Sort + filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <p className="text-sm text-gray-500">
            {loading ? 'Loading...' : <><strong className="text-gray-800">{filtered.length}</strong> trips found</>}
          </p>
          <div className="flex items-center gap-2">
            <select aria-label="Sort trips" value={sort} onChange={e => setSort(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:border-blue-400 text-gray-700">
              {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <button aria-expanded={showFilter} onClick={() => setShowFilter(f => !f)}
              className="flex items-center gap-1.5 text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 hover:border-blue-400 transition-colors">
              <SlidersHorizontal size={16}/>
              Filters
            </button>
          </div>
        </div>

        {/* Filter panel */}
        {showFilter && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-6 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-3">Max Budget</h3>
            <input aria-label="Maximum budget" type="range" min={20000} max={100000} step={5000} value={maxPrice}
              onChange={e => setMaxPrice(Number(e.target.value))}
              className="w-full accent-blue-600 mb-1"/>
            <div className="flex justify-between text-xs text-gray-500">
              <span>₹20,000</span>
              <span className="font-semibold text-blue-600">Up to {Rs(maxPrice)}</span>
              <span>₹1,00,000</span>
            </div>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="h-44 bg-gray-200"/>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"/>
                  <div className="h-3 bg-gray-100 rounded w-full"/>
                  <div className="h-3 bg-gray-100 rounded w-2/3"/>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Mountain size={40} className="mx-auto mb-3 text-gray-300" strokeWidth={1.5}/>
            <h3 className="font-bold text-gray-800 mb-1">No trips found</h3>
            <p className="text-sm text-gray-500">Try adjusting your filters or search terms</p>
            <button onClick={() => { setSearch(''); setCat('all'); setMaxPrice(100000) }}
              className="mt-4 text-sm font-semibold text-white px-5 py-2.5 rounded-xl"
              style={{ background: BLUE }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(pkg => <PackageCard key={pkg.id} pkg={pkg}/>)}
          </div>
        )}

        {/* Bottom CTA */}
        {!loading && (
          <div className="mt-12 text-center py-10 px-6 rounded-2xl text-white" style={{ background: 'linear-gradient(135deg,#1469FF,#0d1b2a)' }}>
            <h2 className="text-xl font-bold mb-2">Can't find what you're looking for?</h2>
            <p className="text-white/90 text-sm mb-5">Tell us your dates and preferences — we'll build a custom trip just for you.</p>
            <a href={`https://wa.me/${SITE.whatsapp}?text=Hi%2C+I+want+a+custom+Ladakh+trip`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white font-bold text-sm px-6 py-3 rounded-xl transition-opacity hover:opacity-90"
              style={{ color: BLUE }}>
              <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Build a Custom Trip
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
