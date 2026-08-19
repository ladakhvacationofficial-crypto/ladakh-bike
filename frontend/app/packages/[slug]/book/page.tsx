import BookingClient from '@/components/package/BookingClient'
import { notFound } from 'next/navigation'
import { SITE } from '@/lib/siteData'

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
  const title = `Book ${pkg.title} | Welcome to Ladakh`
  return {
    title,
    alternates: { canonical: `${SITE.url}/packages/${pkg.slug}/book` },
  }
}

export default async function BookingPage({ params }: any) {
  const { slug } = await params
  const pkg = await getPackage(slug)
  if (!pkg) notFound()
  const departures = pkg.departures || []
  return <BookingClient pkg={pkg} departures={departures} />
}
