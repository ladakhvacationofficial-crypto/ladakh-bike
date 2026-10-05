// Self-hosted, preloaded fonts. Replaces the render-blocking Google Fonts
// @import that previously sat at the top of globals.css and design-skin.css.
// next/font injects size-adjust fallback metrics, which removes the layout
// shift the @import version caused.
import { Fraunces, Inter } from 'next/font/google'

// Fraunces is a variable font: when `axes` is supplied, `weight` must be
// 'variable' (or omitted) — supplying both is a build error.
export const display = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  weight: 'variable',
  axes: ['opsz'],
  variable: '--ff-display',
})

export const body = Inter({
  subsets: ['latin'],
  display: 'swap',
  weight: 'variable',
  variable: '--ff-body',
})
