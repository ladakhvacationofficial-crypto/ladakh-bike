// Self-hosted, preloaded fonts. Replaces the render-blocking Google Fonts
// @import that previously sat at the top of globals.css and design-skin.css.
// next/font injects size-adjust fallback metrics, which removes the layout
// shift the @import version caused.
import { Fraunces, Inter } from 'next/font/google'

export const display = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  axes: ['opsz'],
  weight: ['400', '500', '600', '700'],
  variable: '--ff-display',
})

export const body = Inter({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
  variable: '--ff-body',
})
