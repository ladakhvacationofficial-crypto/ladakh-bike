'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Mountain, ClipboardList, Images, Search, Plug, Globe, LogOut, Menu, Plus, FileText, Bike, CalendarDays } from 'lucide-react'
import { isLoggedIn, logout } from '@/lib/adminApi'

const NAV = [
  { href: '/admin',            Icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/departures', Icon: CalendarDays,    label: 'Departures' },
  { href: '/admin/bookings',   Icon: ClipboardList,   label: 'Leads (CRM)' },
  { href: '/admin/sales',    Icon: FileText,        label: 'Quotes & Payments' },
  { href: '/admin/packages', Icon: Mountain,        label: 'Packages'  },
  { href: '/admin/bikes',    Icon: Bike,            label: 'Bikes'     },
  { href: '/admin/uploads',  Icon: Images,          label: 'Photos'    },
  { href: '/admin/seo',      Icon: Search,          label: 'SEO & Blog' },
  { href: '/admin/integrations', Icon: Plug,        label: 'Integrations' },
]

// Brand monogram — replaces the eagle emoji logo.
function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 10, flexShrink: 0,
      background: 'linear-gradient(135deg, #E8A33D, #d1892a)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#0A0E1A', fontWeight: 800, fontSize: size * 0.42,
      fontFamily: 'Poppins, system-ui, sans-serif', letterSpacing: '-0.03em',
      boxShadow: '0 2px 10px rgba(232,163,61,0.35)',
    }}>WL</div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = useRouter() && usePathname()
  const router   = useRouter()
  const [ready,  setReady]  = useState(false)
  const [open,   setOpen]   = useState(false)

  useEffect(() => {
    if (pathname === '/admin/login') { setReady(true); return }
    if (!isLoggedIn()) { router.replace('/admin/login'); return }
    setReady(true)
  }, [pathname])

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0A0E1A' }}>
      <div className="text-sm animate-pulse" style={{ color: '#E8A33D' }}>Loading…</div>
    </div>
  )
  if (pathname === '/admin/login') return <>{children}</>

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0E1A' }}>
      {open && <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setOpen(false)}/>}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-60 z-30 flex flex-col
        transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static`}
        style={{ background: '#0D1220', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

        {/* Logo */}
        <div className="p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo" style={{ height: '36px', borderRadius: '4px', objectFit: 'contain' }} />
            <div>
              <div className="text-white font-bold text-sm leading-tight">Welcome to Ladakh</div>
              <div className="text-xs" style={{ color: '#E8A33D' }}>Admin Console</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV.map(n => {
            const active = pathname === n.href || (n.href !== '/admin' && pathname?.startsWith(n.href))
            return (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={active
                  ? { background: 'rgba(232,163,61,0.14)', color: '#E8A33D', boxShadow: 'inset 0 0 0 1px rgba(232,163,61,0.3)' }
                  : { color: '#94a3b8' }}
                onMouseOver={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#fff' } }}
                onMouseOut={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' } }}>
                <n.Icon size={18} strokeWidth={1.9} />
                {n.label}
              </Link>
            )
          })}
        </nav>

        {/* Bottom links */}
        <div className="p-3 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <Link href="/" target="_blank"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all"
            style={{ color: '#94a3b8' }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(59,111,245,0.12)'; e.currentTarget.style.color = '#7aa2ff' }}
            onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' }}>
            <Globe size={18} strokeWidth={1.9} /> View Site
          </Link>
          <button onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all"
            style={{ color: '#94a3b8' }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = '#f87171' }}
            onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' }}>
            <LogOut size={18} strokeWidth={1.9} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="px-4 py-3 flex items-center gap-3 sticky top-0 z-10"
          style={{ background: 'rgba(13,18,32,0.85)', backdropFilter: 'blur(8px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <button onClick={() => setOpen(true)} className="lg:hidden text-slate-400 hover:text-white">
            <Menu size={20} />
          </button>
          <h1 className="text-white font-semibold text-sm flex-1">
            {NAV.find(n => pathname === n.href || (n.href !== '/admin' && pathname?.startsWith(n.href)))?.label || 'Admin'}
          </h1>
          <Link href="/admin/packages/new"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-lg transition-colors"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}
            onMouseOver={e => { e.currentTarget.style.background = '#f2b955' }}
            onMouseOut={e => { e.currentTarget.style.background = '#E8A33D' }}>
            <Plus size={15} strokeWidth={2.4} /> New Package
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
