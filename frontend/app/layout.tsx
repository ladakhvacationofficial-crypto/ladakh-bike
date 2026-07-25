import type { Metadata } from 'next'
import './globals.css'
import ClientWrapper from '@/components/layout/ClientWrapper'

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
      title,
      description,
      keywords: s?.metaKeywords || FALLBACK.keywords,
      openGraph: { title, description, images },
      twitter: { card: 'summary_large_image', title, description, images },
    }
  } catch {
    return FALLBACK
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased">
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  )
}
