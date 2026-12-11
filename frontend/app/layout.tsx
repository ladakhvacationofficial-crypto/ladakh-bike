import type { Metadata } from 'next'
import './globals.css'
import { display, body } from './fonts'
import ClientWrapper from '@/components/layout/ClientWrapper'
import AppProviders from '@/components/providers/AppProviders'
import { SITE, organizationLd, JsonLd } from '@/lib/siteData'

const FALLBACK = {
  title: 'Welcome to Ladakh | Bike Trips & Tour Packages',
  description: 'Ride the roof of the world. Expert-guided Ladakh bike trips from Srinagar & Manali.',
  keywords: 'Ladakh bike trip, Leh Ladakh tour, Nubra Valley, Pangong Lake, Umling La',
}
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

// SEO defaults are editable in Admin → SEO & Blog; pulled at request time.
export async function generateMetadata(): Promise<Metadata> {
  try {
    const s = await fetch(`${API}/admin/settings`, { next: { revalidate: 60 } }).then(r => r.json())
    const title = s?.metaTitle || FALLBACK.title
    const description = s?.metaDescription || FALLBACK.description
    const images = s?.ogImage ? [s.ogImage] : undefined
    return {
      metadataBase: new URL(SITE.url),
      title,
      description,
      keywords: s?.metaKeywords || FALLBACK.keywords,
      alternates: { canonical: '/' },
      robots: { index: true, follow: true },
      openGraph: { title, description, images, url: SITE.url, siteName: SITE.name, type: 'website' },
      twitter: { card: 'summary_large_image', title, description, images },
    }
  } catch {
    return { metadataBase: new URL(SITE.url), ...FALLBACK }
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`scroll-smooth ${display.variable} ${body.variable}`}>
      <body className="antialiased">
        <JsonLd data={organizationLd()} />
        <AppProviders>
          <ClientWrapper>{children}</ClientWrapper>
        </AppProviders>
      </body>
    </html>
  )
}
