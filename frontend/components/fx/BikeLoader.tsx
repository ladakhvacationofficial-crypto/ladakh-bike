'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

/**
 * BikeLoader — first-visit-per-session loading curtain.
 * Bike rides a highway-styled progress track while the page loads.
 * Visual only (browsers block autoplay audio — engine stays on the opt-in chip).
 * Max ~2s: progress eases to 90%, snaps to 100% on window load, min display 1s.
 */
export default function BikeLoader() {
  const pathname = usePathname()
  const [show, setShow] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [p, setP] = useState(0)

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    try { if (sessionStorage.getItem('ltx-loaded')) return } catch { return }

    setShow(true)
    document.documentElement.style.overflow = 'hidden'
    const t0 = Date.now()
    let done = false
    let raf = 0

    const tick = () => {
      setP(prev => {
        if (done) return Math.min(prev + 6, 100)
        // ease toward 90 while loading
        return prev + Math.max((90 - prev) * 0.045, 0.2)
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const finish = () => {
      const wait = Math.max(0, 1000 - (Date.now() - t0))
      setTimeout(() => {
        done = true
        setTimeout(() => {
          setLeaving(true)
          try { sessionStorage.setItem('ltx-loaded', '1') } catch {}
          setTimeout(() => {
            setShow(false)
            document.documentElement.style.overflow = ''
            cancelAnimationFrame(raf)
          }, 650)
        }, 260)
      }, wait)
    }

    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.style.overflow = ''
      window.removeEventListener('load', finish)
    }
  }, [pathname])

  if (!show) return null
  const pct = Math.min(Math.round(p), 100)

  return (
    <div className={`ltx-loader ${leaving ? 'ltx-leave' : ''}`} aria-hidden="true">
      <div className="ltx-loader-brand">
        <span className="ltx-loader-sup">Welcome to</span>
        <span className="ltx-loader-name">Ladakh</span>
      </div>

      <div className="ltx-road">
        {/* moving centre-line dashes */}
        <div className="ltx-road-line" />
        {/* bike rides the progress */}
        <div className="ltx-rider" style={{ left: `${pct}%` }}>
          <svg viewBox="0 0 160 90" width="118" height="66" aria-hidden="true">
            <g fill="none" stroke="#F5F2ED" strokeWidth="5" strokeLinecap="round">
              <circle cx="34" cy="66" r="17" />
              <circle cx="126" cy="66" r="17" />
              <circle cx="34" cy="66" r="5" fill="#F5F2ED" stroke="none" />
              <circle cx="126" cy="66" r="5" fill="#F5F2ED" stroke="none" />
              <path d="M34 66 L62 52 L88 52" />
              <path d="M126 66 L112 34" />
              <path d="M112 34 L104 28 M112 34 L122 30" />
              <path d="M62 52 L74 66 L96 66" />
            </g>
            <path d="M84 44 C 84 38 94 36 102 38 L110 42 L106 52 L88 52 Z" fill="#F5F2ED" />
            <path d="M58 48 L84 46 L84 52 L62 52 Z" fill="#F5F2ED" />
            <circle cx="118" cy="38" r="4.5" fill="#E8A33D" />
          </svg>
          {/* speed lines */}
          <span className="ltx-speed s1" /><span className="ltx-speed s2" /><span className="ltx-speed s3" />
        </div>
        {/* milestone at the end of the road */}
        <div className="ltx-road-end">
          <b>{pct}</b><span>%</span>
        </div>
      </div>

      <div className="ltx-loader-cap">Srinagar → Khardung La</div>
    </div>
  )
}
