'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * MotionFX v2 — Ladakh soul layer. Injects (non-admin, cleans up on unmount):
 *  reveal · altitude gauge (BRO milestone) · cursor · film grain
 *  festival marquee (home) · weather + sound chips · rail bike
 */

const WMO: Record<number, string> = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Fog', 51: 'Drizzle', 61: 'Rain', 63: 'Rain', 65: 'Heavy rain',
  71: 'Snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow', 80: 'Showers',
  85: 'Snow showers', 95: 'Thunderstorm',
}

export default function MotionFX() {
  const pathname = usePathname()

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isHome = pathname === '/'
    const cleanups: (() => void)[] = []

    /* ── Film grain (always, cheap) ── */
    const grain = document.createElement('div')
    grain.className = 'ltx-grain'
    grain.setAttribute('aria-hidden', 'true')
    document.body.appendChild(grain)
    cleanups.push(() => grain.remove())

    /* ── Scroll reveal ── */
    if (!reduce) {
      const els = Array.from(document.querySelectorAll('main h2, main section, footer h2'))
      const io = new IntersectionObserver(entries => {
        entries.forEach((e, i) => {
          if (e.isIntersecting) {
            setTimeout(() => e.target.classList.add('ltx-in'), i * 55)
            io.unobserve(e.target)
          }
        })
      }, { rootMargin: '0px 0px -10% 0px' })
      els.forEach(el => { el.classList.add('ltx-rev'); io.observe(el) })
      cleanups.push(() => {
        io.disconnect()
        els.forEach(el => el.classList.remove('ltx-rev', 'ltx-in'))
      })
    }

    /* ── Altitude gauge with BRO milestone readout ── */
    if (!reduce) {
      const BASE = 1585, PEAK = 5602
      const gauge = document.createElement('aside')
      gauge.className = 'ltx-gauge'
      gauge.setAttribute('aria-hidden', 'true')
      gauge.innerHTML = `
        <div class="ltx-milestone"><b class="ltx-alt-num">1,585</b><span>Metres</span></div>
        <div class="ltx-gauge-rail">
          <div class="ltx-gauge-fill"></div>
          <span class="ltx-gauge-mark" style="top:100%"></span>
          <span class="ltx-gauge-mark" style="top:62%"></span>
          <span class="ltx-gauge-mark" style="top:38%"></span>
          <span class="ltx-gauge-mark" style="top:16%"></span>
          <span class="ltx-gauge-mark" style="top:0%"></span>
          <div class="ltx-rail-bike">
            <svg viewBox="0 0 60 40" width="42" height="28" aria-hidden="true">
              <g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">
                <circle cx="13" cy="28" r="8"/><circle cx="47" cy="28" r="8"/>
                <path d="M13 28 L24 20 L36 20"/><path d="M47 28 L41 12"/>
                <path d="M41 12 L36 8 M41 12 L47 10"/>
              </g>
              <path d="M33 15 C33 11 40 10 45 12 L48 15 L45 20 L35 20 Z" fill="currentColor"/>
              <path d="M22 17 L34 16 L34 20 L24 20 Z" fill="currentColor"/>
              <circle cx="13" cy="28" r="2.6" fill="currentColor"/>
              <circle cx="47" cy="28" r="2.6" fill="currentColor"/>
            </svg>
          </div>
        </div>
        <div class="ltx-gauge-cap">alt</div>`
      document.body.appendChild(gauge)
      const fill = gauge.querySelector('.ltx-gauge-fill') as HTMLElement
      const altEl = gauge.querySelector('.ltx-alt-num') as HTMLElement
      const marks = Array.from(gauge.querySelectorAll('.ltx-gauge-mark')) as HTMLElement[]
      const bike = gauge.querySelector('.ltx-rail-bike') as HTMLElement | null
      const onScroll = () => {
        const max = document.body.scrollHeight - window.innerHeight
        const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0
        fill.style.height = p * 100 + '%'
        altEl.textContent = Math.round(BASE + (PEAK - BASE) * p).toLocaleString('en-IN')
        marks.forEach(m => {
          const top = parseFloat(m.style.top)
          m.classList.toggle('ltx-hit', p * 100 >= 100 - top)
        })
        if (bike) bike.style.bottom = (p * 100) + '%'
      }
      window.addEventListener('scroll', onScroll, { passive: true })
      onScroll()
      cleanups.push(() => { window.removeEventListener('scroll', onScroll); gauge.remove() })
    }

    /* ── Festival marquee above footer (home only) ── */
    if (isHome) {
      const footer = document.querySelector('footer')
      if (footer) {
        const fests = [
          ['Hemis Tsechu', 'June – July'],
          ['Sindhu Darshan', 'June'],
          ['Ladakh Festival', 'September'],
          ['Losar · New Year', 'December'],
          ['Riding Season', 'May – October'],
        ]
        const strip = document.createElement('div')
        strip.className = 'ltx-fest'
        strip.setAttribute('aria-hidden', 'true')
        strip.innerHTML = `<div class="ltx-fest-track">` +
          [...fests, ...fests].map(([n, m]) => `<span><b>${n}</b> ${m}</span>`).join('') +
          `</div>`
        footer.parentNode?.insertBefore(strip, footer)
        cleanups.push(() => strip.remove())
      }
    }

    /* ── Chip stack: live Leh weather + opt-in engine sound (home only) ── */
    if (isHome) {
      const stack = document.createElement('div')
      stack.className = 'ltx-chips'
      document.body.appendChild(stack)
      cleanups.push(() => stack.remove())

      // Weather — Open-Meteo, free, no key. Cached per session.
      const THERMO = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>`
      const wx = document.createElement('div')
      wx.className = 'ltx-chip'
      wx.innerHTML = `<span class="ltx-chip-ico">${THERMO}</span><span class="ltx-chip-label">Leh <b>· · ·</b></span>`
      wx.addEventListener('click', () => wx.classList.toggle('ltx-open'))
      stack.appendChild(wx)
      const renderWx = (t: number, code: number) => {
        const label = wx.querySelector('.ltx-chip-label')
        if (label) label.innerHTML = `Leh · 3,524 m <b>${Math.round(t)}°C</b> ${WMO[code] || ''}`
      }
      try {
        const cached = sessionStorage.getItem('ltx-wx')
        if (cached) {
          const { t, c } = JSON.parse(cached)
          renderWx(t, c)
        } else {
          fetch('https://api.open-meteo.com/v1/forecast?latitude=34.1526&longitude=77.5771&current=temperature_2m,weather_code')
            .then(r => r.json())
            .then(d => {
              const t = d?.current?.temperature_2m, c = d?.current?.weather_code
              if (typeof t === 'number') {
                renderWx(t, c)
                sessionStorage.setItem('ltx-wx', JSON.stringify({ t, c }))
              } else wx.remove()
            })
            .catch(() => wx.remove())
        }
      } catch { wx.remove() }

      // Engine sound — opt-in, plays once. File: /audio/enfield-idle.mp3 (public/)
      const snd = document.createElement('button')
      snd.className = 'ltx-chip'
      snd.setAttribute('aria-label', 'Play engine sound')
      snd.innerHTML = `<span class="ltx-chip-ico"><span class="ltx-eq"><i></i><i></i><i></i></span></span><span class="ltx-snd-txt ltx-chip-label">Hear the 350</span>`
      stack.appendChild(snd)
      const txt = snd.querySelector('.ltx-snd-txt') as HTMLElement
      let audio: HTMLAudioElement | null = null
      const onSnd = () => {
        if (!audio) {
          audio = new Audio('/audio/enfield-idle.mp3')
          audio.volume = 0.45
          audio.addEventListener('ended', () => { snd.classList.remove('ltx-on'); txt.textContent = 'Hear the 350' })
          audio.addEventListener('error', () => {
            snd.classList.remove('ltx-on')
            txt.textContent = 'Add enfield-idle.mp3'
            setTimeout(() => { txt.textContent = 'Hear the 350' }, 2400)
          })
        }
        if (snd.classList.contains('ltx-on')) {
          audio.pause(); audio.currentTime = 0
          snd.classList.remove('ltx-on'); txt.textContent = 'Hear the 350'
        } else {
          audio.play().catch(() => {})
          snd.classList.add('ltx-on'); txt.textContent = 'Playing'
        }
      }
      snd.addEventListener('click', onSnd)
      cleanups.push(() => snd.removeEventListener('click', onSnd))
    }

    /* ── Rotating destination in the headline (home only) ── */
    if (isHome && !reduce) {
      const h1 = document.querySelector('main h1') as HTMLElement | null
      if (h1) {
        const base = getComputedStyle(h1).color
        const accent = Array.from(h1.querySelectorAll('span,em,strong,b'))
          .find(el => getComputedStyle(el as HTMLElement).color !== base) as HTMLElement | null
        if (accent && accent.textContent && accent.textContent.trim().length > 3) {
          const places = ['Zanskar Valley','Pangong Lake','Nubra Valley','Khardung La','Umling La','Hanle']
          const original = accent.textContent.trim()
          if (!places.includes(original)) places.unshift(original)
          accent.style.transition = 'opacity .45s var(--ease), transform .45s var(--ease)'
          accent.style.display = 'inline-block'
          let idx = 0
          const iv = setInterval(() => {
            accent.style.opacity = '0'
            accent.style.transform = 'translateY(-10px)'
            setTimeout(() => {
              idx = (idx + 1) % places.length
              accent.textContent = places[idx]
              accent.style.transform = 'translateY(10px)'
              requestAnimationFrame(() => {
                accent.style.opacity = '1'
                accent.style.transform = 'none'
              })
            }, 460)
          }, 3400)
          cleanups.push(() => {
            clearInterval(iv)
            accent.textContent = original
            accent.style.cssText = ''
          })
        }
      }
    }

    /* ── Hero photo layer (home only) ── */
    if (isHome) {
      const h1 = document.querySelector('main h1')
      const host = h1?.closest('section, header, div[class*="relative"]') as HTMLElement | null
      if (host) {
        host.classList.add('ltx-hero-host')

        const img = document.createElement('div')
        img.className = 'ltx-hero-img'
        img.setAttribute('aria-hidden', 'true')

        const scrim = document.createElement('div')
        scrim.className = 'ltx-hero-scrim'
        scrim.setAttribute('aria-hidden', 'true')

        // Probe first: only paint if the file actually exists
        const reveal = () => {
          img.style.backgroundImage = 'url(/images/hero.jpg)'
          if (!img.isConnected) host.prepend(img)
          if (!scrim.isConnected) host.prepend(scrim)
          host.prepend(img) // keep photo behind scrim
          // Add the reveal class on the next frame, with a timeout backup so a
          // dropped rAF (StrictMode remount, tab throttling) can't leave the
          // photo stuck invisible.
          requestAnimationFrame(() => img.classList.add('ltx-ready'))
          setTimeout(() => img.classList.add('ltx-ready'), 60)
        }
        const probe = new Image()
        probe.onload = reveal
        probe.onerror = () => { /* no file yet — native gradient stays */ }
        probe.src = '/images/hero.jpg'
        if (probe.complete) reveal() // cached: onload may not fire

        cleanups.push(() => {
          img.remove(); scrim.remove()
          host.classList.remove('ltx-hero-host')
        })
      }
    }

    return () => cleanups.forEach(fn => fn())
  }, [pathname])

  return null
}
