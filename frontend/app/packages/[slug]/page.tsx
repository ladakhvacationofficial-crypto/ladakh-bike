import PackageDetailClient from '@/components/package/PackageDetailClient'
import { notFound } from 'next/navigation'
import { SITE, tripLd, breadcrumbLd, JsonLd } from '@/lib/siteData'

async function getPackage(slug: string) {
  const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
  try {
    const res = await fetch(`${api}/packages/${encodeURIComponent(slug)}`, { cache: 'no-store' })
    if (res.ok) return await res.json()
    const listRes = await fetch(`${api}/packages`, { cache: 'no-store' })
    if (!listRes.ok) return null
    const packages = await listRes.json()
    return Array.isArray(packages) ? (packages.find((p: { slug: string }) => p.slug === slug) ?? null) : null
  } catch (e) {
    console.error('getPackage error:', e)
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pkg = await getPackage(slug)
  if (!pkg) return { title: 'Trip not found', alternates: { canonical: null }, robots: { index: false } }
  const title = `${pkg.title} | Welcome to Ladakh`
  const description = pkg.tagline || pkg.description ||
    `${pkg.duration} motorcycle trip — ${pkg.route}. Guided departures with backup vehicle, permits and mechanic support.`
  return {
    title,
    description,
    alternates: { canonical: `${SITE.url}/packages/${pkg.slug}` },
    openGraph: {
      title, description, type: 'website',
      url: `${SITE.url}/packages/${pkg.slug}`,
      images: pkg.coverImage ? [pkg.coverImage] : undefined,
    },
  }
}

export default async function PackageDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pkg = await getPackage(slug)
  if (!pkg) notFound()
  const departures = pkg.departures || []
  return (
    <>
      <JsonLd data={tripLd(pkg)} />
      <JsonLd data={breadcrumbLd([
        { name: 'Home', path: '/' },
        { name: 'Packages', path: '/packages' },
        { name: pkg.title, path: `/packages/${pkg.slug}` },
      ])} />
      <PackageDetailClient pkg={pkg} departures={departures} />
    </>
  )
}
