'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Mountain, ClipboardList, Clock3, Wallet, PlusCircle, Pencil, MessageCircle, ArrowRight } from 'lucide-react'
import { getStats, getBookings } from '@/lib/adminApi'

type IconType = React.ComponentType<{ size?: number; strokeWidth?: number; color?: string; className?: string }>

function Stat({ Icon, label, value, sub, tint }: { Icon: IconType; label: string; value: any; sub: string; tint: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${tint}1f` }}>
          <Icon size={20} strokeWidth={1.9} color={tint} />
        </div>
        <span className="text-[11px] font-semibold px-2 py-1 rounded-full" style={{ background: `${tint}1f`, color: tint }}>{sub}</span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400 mt-1">{label}</div>
    </div>
  )
}

const STATUS_COLORS: any = {
  pending:   'bg-yellow-500/20 text-yellow-400',
  confirmed: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-red-500/20 text-red-400',
  completed: 'bg-blue-500/20 text-blue-400',
  new:       'bg-amber-500/20 text-amber-400',
}

export default function AdminDashboard() {
  const [stats, setStats]     = useState<any>(null)
  const [bookings, setBookings] = useState<any[]>([])

  useEffect(() => {
    getStats().then(s => s && setStats(s))
    getBookings().then(b => b && setBookings(b.slice(0, 5)))
  }, [])

  const fullName = (b: any) => [b.firstName, b.lastName].filter(Boolean).join(' ') || b.name || 'Guest'

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h2 className="text-white font-bold text-xl">Dashboard</h2>
        <p className="text-slate-400 text-sm mt-0.5">Welcome back, Shahid</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat Icon={Mountain}      label="Total Packages"    value={stats?.totalPackages  ?? '—'} sub="Active"        tint="#3B6FF5"/>
        <Stat Icon={ClipboardList} label="Total Bookings"    value={stats?.totalBookings  ?? '—'} sub="All time"      tint="#1BA8B5"/>
        <Stat Icon={Clock3}        label="Pending Leads"     value={stats?.pendingBookings ?? '—'} sub="Action needed" tint="#eab308"/>
        <Stat Icon={Wallet}        label="Confirmed Revenue" value={stats?.totalRevenue ? '₹'+Number(stats.totalRevenue).toLocaleString('en-IN') : '—'} sub="Confirmed" tint="#E8A33D"/>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          { href: '/admin/packages/new', Icon: PlusCircle,    label: 'Add Package',   desc: 'Create a new trip' },
          { href: '/admin/bookings',     Icon: ClipboardList, label: 'View Bookings', desc: 'Manage all leads' },
          { href: '/admin/packages',     Icon: Pencil,        label: 'Edit Packages', desc: 'Update trips & pricing' },
        ].map(a => (
          <Link key={a.href} href={a.href}
            className="rounded-2xl p-4 transition-all group"
            style={{ background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(232,163,61,0.5)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}>
            <a.Icon size={22} strokeWidth={1.8} color="#E8A33D" className="mb-2" />
            <div className="text-white font-semibold text-sm">{a.label}</div>
            <div className="text-slate-400 text-xs mt-0.5">{a.desc}</div>
          </Link>
        ))}
      </div>

      {/* Recent bookings */}
      {bookings.length > 0 && (
        <div className="rounded-2xl overflow-hidden" style={{ background: '#0D1220', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-white font-semibold">Recent Leads</h3>
            <Link href="/admin/bookings" className="inline-flex items-center gap-1 text-xs hover:opacity-80" style={{ color: '#E8A33D' }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div>
            {bookings.map((b: any) => (
              <div key={b.id} className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-white/[0.03]"
                style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <p className="text-white text-sm font-medium">{fullName(b)}</p>
                  <p className="text-slate-400 text-xs">{b.phone} · {b.package?.title || 'General enquiry'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] || 'bg-slate-700 text-slate-300'}`}>
                    {b.status}
                  </span>
                  <a href={`https://wa.me/${b.phone?.replace(/\D/g,'')}`} target="_blank"
                    className="inline-flex items-center gap-1 text-green-400 hover:text-green-300 text-xs">
                    <MessageCircle size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
