'use client'

/**
 * CLIMATE ENGINE — ambient theme state + pointer depth.
 * Added 2026-12-12. Mounted from ClientWrapper (which already skips /admin).
 *
 * Puts two attributes on <html>, which app/climate.css reads:
 *
 *   data-sky    = dawn | day | dusk | night
 *   data-season = winter | shoulder | peak
 *
 * THE SKY IS LEH'S, NOT THE VISITOR'S. A rider browsing from London at noon
 * should see the Ladakh sky, not their own — the site is a window onto the
 * place. So the sun position is computed for Leh (34.1526N, 77.5771E) and the
 * visitor's clock and timezone are never consulted.
 *
 * It computes real solar elevation rather than hardcoding clock hours,
 * because Leh's day length swings by nearly five hours across the year:
 * sunrise runs from about 05:20 in June to 07:35 in December. Fixed hours
 * would have the site in "day" while Leh was still dark every winter morning.
 * The season then falls out of the same orbital maths for free.
 *
 * Also binds pointer-tracked tilt on cards. That is motion, not layout: it
 * sets two CSS custom properties and the stylesheet does the transform. No
 * markup is added, moved or re-parented; selectors are the ones the existing
 * skin already proved match.
 *
 * Cleans up fully on unmount. Degrades to the stylesheet's :root values
 * (which equal "day") if this never runs.
 */

import { useEffect } from 'react'

const LAT = 34.1526
const LON = 77.5771

type Sky = 'dawn' | 'day' | 'dusk' | 'night'
type Season = 'winter' | 'shoulder' | 'peak'

/**
 * Solar elevation in degrees, and whether the sun is climbing.
 * Low-precision NOAA approximation, giving GEOMETRIC elevation — no refraction
 * or horizon-dip correction, so the 0-degree crossing lands about 10 minutes
 * after true sunrise at 3,500m. Irrelevant here: the buckets below are 16
 * degrees wide, and the maths was checked against a hand-computed Leh solar
 * noon of 12:18 IST and a 4h51m half-day at the December solstice.
 */
function sunOverLeh(at: Date): { elevation: number; rising: boolean } {
  const rad = Math.PI / 180

  // Julian day, then centuries since J2000.0
  const jd = at.getTime() / 86400000 + 2440587.5
  const t = (jd - 2451545) / 36525

  // Geometric mean longitude and anomaly of the sun
  const L0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360
  const M = 357.52911 + t * (35999.05029 - 0.0001537 * t)

  // Equation of centre -> true longitude -> apparent longitude
  const C =
    Math.sin(M * rad) * (1.914602 - t * (0.004817 + 0.000014 * t)) +
    Math.sin(2 * M * rad) * (0.019993 - 0.000101 * t) +
    Math.sin(3 * M * rad) * 0.000289
  const trueLong = L0 + C
  const omega = 125.04 - 1934.136 * t
  const appLong = trueLong - 0.00569 - 0.00478 * Math.sin(omega * rad)

  // Obliquity of the ecliptic, with the nutation correction
  const seconds = 21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))
  const e0 = 23 + (26 + seconds / 60) / 60
  const eps = e0 + 0.00256 * Math.cos(omega * rad)

  const decl = Math.asin(Math.sin(eps * rad) * Math.sin(appLong * rad)) / rad

  // Equation of time, in minutes
  const y = Math.tan((eps / 2) * rad) ** 2
  const eccent = 0.016708634 - t * (0.000042037 + 0.0000001267 * t)
  const eqTime =
    4 *
    (y * Math.sin(2 * L0 * rad) -
      2 * eccent * Math.sin(M * rad) +
      4 * eccent * y * Math.sin(M * rad) * Math.cos(2 * L0 * rad) -
      0.5 * y * y * Math.sin(4 * L0 * rad) -
      1.25 * eccent * eccent * Math.sin(2 * M * rad)) /
    rad

  // True solar time at Leh's longitude, from UTC
  const utcMinutes =
    at.getUTCHours() * 60 + at.getUTCMinutes() + at.getUTCSeconds() / 60
  const trueSolar = (utcMinutes + eqTime + 4 * LON + 1440) % 1440
  const hourAngle = trueSolar / 4 - 180

  const zenith =
    Math.acos(
      Math.sin(LAT * rad) * Math.sin(decl * rad) +
        Math.cos(LAT * rad) * Math.cos(decl * rad) * Math.cos(hourAngle * rad),
    ) / rad

  // Negative hour angle = before local solar noon = sun still climbing.
  return { elevation: 90 - zenith, rising: hourAngle < 0 }
}

function skyFor(at: Date): Sky {
  const { elevation, rising } = sunOverLeh(at)
  if (elevation > 10) return 'day'
  // Civil twilight runs to -6 degrees; below that the valley is genuinely dark.
  if (elevation < -6) return 'night'
  return rising ? 'dawn' : 'dusk'
}

/**
 * Riding season, by Leh month. The Manali and Srinagar highways are shut by
 * snow for roughly half the year, which is a commercial fact as much as a
 * visual one: in January the site is selling next summer.
 */
function seasonFor(at: Date): Season {
  // Leh is IST, UTC+5:30 — shift before reading the month so a UTC-evening
  // date near a month boundary does not report the wrong month.
  const leh = new Date(at.getTime() + 5.5 * 3600 * 1000)
  const m = leh.getUTCMonth() + 1
  if (m >= 6 && m <= 9) return 'peak'
  if (m === 4 || m === 5 || m === 10) return 'shoulder'
  return 'winter'
}

export default function ClimateEngine() {
  useEffect(() => {
    const root = document.documentElement

    // ── Theme state ──────────────────────────────────────────────────────
    const apply = () => {
      const now = new Date()
      // QA overrides. Set localStorage ltx-sky / ltx-season to pin a state
      // while reviewing; remove the key to go back to live.
      let sky: string
      let season: string
      try {
        sky = localStorage.getItem('ltx-sky') || skyFor(now)
        season = localStorage.getItem('ltx-season') || seasonFor(now)
      } catch {
        sky = skyFor(now)
        season = seasonFor(now)
      }
      if (root.getAttribute('data-sky') !== sky) root.setAttribute('data-sky', sky)
      if (root.getAttribute('data-season') !== season) root.setAttribute('data-season', season)
    }

    apply()
    // Five minutes is far finer than the slowest transition (dawn->day takes
    // Leh about 40 minutes) and costs nothing.
    const timer = window.setInterval(apply, 5 * 60 * 1000)
    const onVisible = () => { if (!document.hidden) apply() }
    document.addEventListener('visibilitychange', onVisible)

    // ── Pointer depth ────────────────────────────────────────────────────
    // ONE delegated listener, not one per card.
    //
    // The first version bound a listener to every card at mount and missed
    // all of them: /packages fetches its cards in a useEffect, so at mount
    // the list is empty. Verified in the browser — 0 cards bound, 6 on the
    // page a moment later. Delegation fixes that class of bug permanently:
    // cards added by a fetch, a filter, a route change or pagination are all
    // picked up with no re-binding and no MutationObserver.
    //
    // The .ltx-tilt class is added only to the card under the pointer, so a
    // 3D transform and its stacking context exist on one element at a time
    // rather than on every card on the page.
    const CARD_SEL =
      'main a[class*="rounded-2xl"], main .ltx-dep-card, main .pkg-carousel > *'

    // Decided PER EVENT, not once at mount. Evaluating a hover/pointer media
    // query at mount proved unreliable — the listener silently never attached
    // — and it is wrong in principle anyway: a laptop user can plug in a mouse,
    // and prefers-reduced-motion can be toggled while the page is open.
    // ev.pointerType is the authoritative per-input answer and costs nothing.
    const reduced = window.matchMedia('(prefers-reduced-motion:reduce)')

    let active: HTMLElement | null = null
    let frame = 0
    let last: { x: number; y: number } | null = null

    const release = () => {
      if (!active) return
      active.classList.remove('ltx-tilt')
      active.style.removeProperty('--tx')
      active.style.removeProperty('--ty')
      active = null
    }

    const onMove = (ev: PointerEvent) => {
      if (reduced.matches) { release(); return }
      // Touch and pen drags also emit pointermove; only a mouse gets the tilt.
      if (ev.pointerType && ev.pointerType !== 'mouse') { release(); return }
      const t = ev.target as Element | null
      const el = (t && t.closest ? t.closest(CARD_SEL) : null) as HTMLElement | null
      if (el !== active) {
        release()
        active = el
        if (active) active.classList.add('ltx-tilt')
      }
      if (!active) return
      last = { x: ev.clientX, y: ev.clientY }
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!active || !last) return
        const r = active.getBoundingClientRect()
        if (!r.width || !r.height) return
        // -0.5 .. 0.5 from the centre of the card
        active.style.setProperty('--tx', ((last.x - r.left) / r.width - 0.5).toFixed(4))
        active.style.setProperty('--ty', ((last.y - r.top) / r.height - 0.5).toFixed(4))
      })
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    // A scroll or tab switch can take the card out from under a still pointer.
    window.addEventListener('blur', release)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      document.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', release)
      if (frame) cancelAnimationFrame(frame)
      release()
      root.removeAttribute('data-sky')
      root.removeAttribute('data-season')
    }
  }, [])

  return null
}
