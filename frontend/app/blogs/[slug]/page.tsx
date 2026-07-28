import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Calendar, User, ArrowLeft, ArrowRight } from 'lucide-react'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

async function getBlog(slug: string) {
  try {
    const res = await fetch(`${API}/blogs/${slug}`, { next: { revalidate: 60 } })
    if (!res.ok) return null
    const b = await res.json()
    return b && b.id && b.isPublished ? b : null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: any) {
  const { slug } = await params
  const b = await getBlog(slug)
  if (!b) return { title: 'Post not found' }
  return {
    title: b.metaTitle || `${b.title} | Welcome to Ladakh`,
    description: b.metaDescription || b.excerpt || undefined,
    keywords: b.keywords || undefined,
    openGraph: {
      title: b.metaTitle || b.title,
      description: b.metaDescription || b.excerpt || undefined,
      images: b.coverImage ? [b.coverImage] : undefined,
      type: 'article',
    },
  }
}

function fmt(d: string) {
  try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) }
  catch { return '' }
}

export default async function BlogPostPage({ params }: any) {
  const { slug } = await params
  const blog = await getBlog(slug)
  if (!blog) notFound()

  // Content is stored as plain text — render paragraphs, and treat short
  // standalone lines that look like headings as subheadings.
  const blocks: string[] = String(blog.content || '')
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean)

  return (
    <article className="min-h-screen bg-white">
      {/* Hero */}
      <header className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0A1628 0%,#1B3A8C 100%)' }}>
        {blog.coverImage && (
          <>
            <img src={blog.coverImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(10,14,26,.75),rgba(10,14,26,.9))' }} />
          </>
        )}
        <div className="max-w-3xl mx-auto px-4 py-16 lg:py-20 relative">
          <Link href="/blogs" className="inline-flex items-center gap-1.5 text-white/60 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft size={15} /> All posts
          </Link>
          <h1 className="text-3xl lg:text-4xl font-bold text-white leading-tight mb-4">{blog.title}</h1>
          <div className="flex items-center gap-4 text-sm text-white/60">
            <span className="inline-flex items-center gap-1.5"><Calendar size={14} /> {fmt(blog.createdAt)}</span>
            {blog.author && <span className="inline-flex items-center gap-1.5"><User size={14} /> {blog.author}</span>}
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        {blog.excerpt && (
          <p className="text-lg text-gray-600 leading-relaxed border-l-4 pl-4 mb-8" style={{ borderColor: '#E8A33D' }}>
            {blog.excerpt}
          </p>
        )}

        <div className="space-y-5">
          {blocks.length > 0 ? blocks.map((para, i) => {
            const isHeading = para.length < 80 && !/[.!?]$/.test(para) && para.split(' ').length <= 12
            return isHeading
              ? <h2 key={i} className="text-xl font-bold text-gray-900 pt-4">{para}</h2>
              : <p key={i} className="text-gray-700 leading-[1.85] whitespace-pre-line">{para}</p>
          }) : (
            <p className="text-gray-400 italic">This post has no content yet.</p>
          )}
        </div>

        {/* CTA */}
        <div className="mt-14 rounded-2xl p-6 lg:p-8 text-center text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#1B4FE4,#0A1628)' }}>
          <h3 className="text-xl font-bold mb-2">Ready to ride it yourself?</h3>
          <p className="text-white/70 text-sm mb-5">Expert-guided group departures from Srinagar &amp; Manali every week.</p>
          <Link href="/packages"
            className="inline-flex items-center gap-2 bg-white font-bold text-sm px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
            style={{ color: '#1B4FE4' }}>
            Explore Trips <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  )
}
