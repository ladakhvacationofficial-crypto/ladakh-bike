'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, User } from 'lucide-react'
import { adminLogin, saveToken } from '@/lib/adminApi'

export default function AdminLogin() {
  const [u, setU]   = useState('')
  const [p, setP]   = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const login = async () => {
    if (!u || !p) return
    setLoading(true); setErr('')
    try {
      const res = await adminLogin(u, p)
      if (res?.token) { saveToken(res.token); router.replace('/admin') }
      else setErr('Invalid username or password')
    } catch { setErr('Connection error. Is the backend running?') }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: 'radial-gradient(1200px 600px at 50% -10%, #101a33 0%, #0A0E1A 60%)' }}>
      {/* Ladakh ridge line — subtle, elegant */}
      <svg aria-hidden viewBox="0 0 1440 200" preserveAspectRatio="none"
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, width: '100%', height: '180px', opacity: 0.09 }} fill="#E8A33D">
        <path d="M0,200 L0,120 L160,50 L300,110 L460,20 L620,90 L760,10 L920,80 L1080,35 L1240,100 L1440,55 L1440,200 Z" />
      </svg>
      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-8">
          <div style={{
            width: 60, height: 60, borderRadius: 16, margin: '0 auto',
            background: 'linear-gradient(135deg, #E8A33D, #d1892a)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#0A0E1A', fontWeight: 800, fontSize: 26,
            fontFamily: 'Poppins, system-ui, sans-serif', letterSpacing: '-0.03em',
            boxShadow: '0 8px 28px rgba(232,163,61,0.35)',
          }}>WL</div>
          <h1 className="text-white font-bold text-xl mt-4">Welcome to Ladakh</h1>
          <p className="text-slate-400 text-sm mt-1">Admin Console</p>
        </div>
        <div className="rounded-2xl p-6 space-y-4"
          style={{ background: '#0D1220', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
          <div>
            <label className="text-xs font-semibold text-slate-400 mb-1.5 block">Username</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={u} onChange={e => setU(e.target.value)}
                placeholder="shahid"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none"
                style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}
                onFocus={e => e.currentTarget.style.borderColor = '#E8A33D'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400 mb-1.5 block">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={p} onChange={e => setP(e.target.value)} onKeyDown={e => e.key === 'Enter' && login()}
                type="password" placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none"
                style={{ background: '#131A2A', border: '1px solid rgba(255,255,255,0.08)' }}
                onFocus={e => e.currentTarget.style.borderColor = '#E8A33D'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
            </div>
          </div>
          {err && <p className="text-red-400 text-xs bg-red-400/10 px-3 py-2 rounded-lg">{err}</p>}
          <button onClick={login} disabled={loading || !u || !p}
            className="w-full py-3 rounded-xl font-bold text-sm disabled:opacity-50 transition-colors"
            style={{ background: '#E8A33D', color: '#0A0E1A' }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          <p className="text-xs text-center text-slate-500">Default: shahid / falcontrails2024</p>
        </div>
      </div>
    </div>
  )
}
