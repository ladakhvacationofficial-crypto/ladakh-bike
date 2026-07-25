'use client'
import { useEffect, useState } from 'react'
import { fetchBlogs } from '@/lib/api'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Clock, User, ArrowRight, Mountain, MountainSnow, Bike } from 'lucide-react'

const blogColors = [
  { bg: '#1B4FE4', light: '#EBF0FD' },
  { bg: '#0A1628', light: '#e8eaf0' },
  { bg: '#FF6B35', light: '#fff3ee' },
]

const blogIcons = [Mountain, MountainSnow, Bike]

export default function BlogSection() {
  const [blogs, setBlogs] = useState<any[]>([])

  useEffect(() => {
    fetchBlogs().then(setBlogs).catch(console.error)
  }, [])

  if (!blogs.length) return null

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-semibold text-sm mb-1" style={{ color: '#1B4FE4' }}>FROM THE BLOG</p>
            <h2 className="section-title">Latest from Ladakh</h2>
          </div>
          <Link
            href="/blogs"
            className="btn-outline text-sm py-2.5 self-start md:self-auto"
          >
            View All Posts <ArrowRight size={15} className="inline" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.slice(0, 3).map((blog, i) => (
            <motion.article
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl overflow-hidden card-shadow group cursor-pointer"
            >
              {/* Image / color block */}
              <div
                className="h-48 flex items-center justify-center relative overflow-hidden"
                style={{ backgroundColor: blogColors[i % blogColors.length].bg }}
              >
                {(() => { const Ico = blogIcons[i % blogIcons.length]; return (
                  <Ico size={52} strokeWidth={1.4} className="text-white/85 group-hover:scale-110 transition-transform duration-300" />
                )})()}
                <div className="absolute bottom-3 left-3">
                  <span className="bg-white/20 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full border border-white/30">
                    Ladakh Guide
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 bg-white">
                <h3
                  className="font-bold text-gray-800 text-base leading-tight mb-2 group-hover:text-blue-600 transition-colors line-clamp-2"
                >
                  {blog.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-2">
                  {blog.excerpt}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <User size={12} /> {blog.author || 'Team Ladakh'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} /> 5 min read
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
