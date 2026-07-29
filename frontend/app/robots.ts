import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/siteData'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // The admin console must never be indexed.
        disallow: ['/admin', '/admin/'],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  }
}
