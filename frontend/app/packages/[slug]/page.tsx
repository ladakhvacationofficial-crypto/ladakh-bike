import PackageDetailClient from '@/components/package/PackageDetailClient'
import { notFound } from 'next/navigation'
import { SITE, tripLd, breadcrumbLd, JsonLd } from '@/lib/siteData'

async function getPackage(slug: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/packages`, { cache: 'no-store' })
    if (!res.ok) return null
    const packages = await res.json()
    return packages.find((p: any) => p.slug === slug) ?? null
  } catch (e) {
    console.error('getPackage error:', e)
    return null
  }
}

export async function generateMetadata({ params }: any) {
  const { slug } = await params
  const pkg = await getPackage(slug)
  if (!pkg) return { title: 'Trip not found' }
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

export default async function PackageDetailPage({ params }: any) {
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
