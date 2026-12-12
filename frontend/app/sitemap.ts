import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/siteData'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

async function get(path: string) {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const d = await res.json()
    return Array.isArray(d) ? d : []
  } catch { return [] }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE.url}/`,                   lastModified: now, changeFrequency: 'daily',   priority: 1 },
    { url: `${SITE.url}/packages`,           lastModified: now, changeFrequency: 'daily',   priority: 0.9 },
    { url: `${SITE.url}/departures`,         lastModified: now, changeFrequency: 'daily',   priority: 0.9 },
    { url: `${SITE.url}/bikes`,              lastModified: now, changeFrequency: 'weekly',  priority: 0.85 },
    { url: `${SITE.url}/custom-trip`,        lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE.url}/about`,              lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/contact`,            lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/faq`,                lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/blogs`,              lastModified: now, changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${SITE.url}/gallery`,            lastModified: now, changeFrequency: 'weekly',  priority: 0.6 },
    { url: `${SITE.url}/reviews`,            lastModified: now, changeFrequency: 'weekly',  priority: 0.6 },
    { url: `${SITE.url}/cancellation-policy`,lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${SITE.url}/privacy-policy`,     lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${SITE.url}/terms`,              lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
  ]

  const [packages, blogs, bikes] = await Promise.all([get('/packages'), get('/blogs'), get('/bikes')])

  const bikeRoutes: MetadataRoute.Sitemap = bikes.map((b: any) => ({
    url: `${SITE.url}/bikes/${b.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const packageRoutes: MetadataRoute.Sitemap = packages.map((p: any) => ({
    url: `${SITE.url}/packages/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }))

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((b: any) => ({
    url: `${SITE.url}/blogs/${b.slug}`,
    lastModified: b.updatedAt ? new Date(b.updatedAt) : now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...new Map([...staticRoutes, ...packageRoutes, ...bikeRoutes, ...blogRoutes].map(route => [route.url, route])).values()]
}
