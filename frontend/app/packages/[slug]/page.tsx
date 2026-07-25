import PackageDetailClient from '@/components/package/PackageDetailClient'
import { notFound } from 'next/navigation'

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

export default async function PackageDetailPage({ params }: any) {
  const { slug } = await params
  const pkg = await getPackage(slug)
  if (!pkg) notFound()
  const departures = pkg.departures || []
  return <PackageDetailClient pkg={pkg} departures={departures} />
}
