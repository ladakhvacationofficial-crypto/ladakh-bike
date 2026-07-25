'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { fetchTestimonials } from '@/lib/api'
import type { Testimonial } from '@/types'

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    fetchTestimonials().then(setTestimonials).catch(console.error)
  }, [])

  if (!testimonials.length) return null

  const prev = () => setIdx((p) => (p - 1 + testimonials.length) % testimonials.length)
  const next = () => setIdx((p) => (p + 1) % testimonials.length)
  const t = testimonials[idx]

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-primary font-semibold text-sm mb-1">TESTIMONIALS</p>
          <h2 className="section-title">What Our Riders Say</h2>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="relative bg-white rounded-3xl p-8 md:p-12 card-shadow border border-gray-100">
            {/* Stars */}
            <div className="flex gap-1 mb-4 justify-center">
              {[...Array(t.rating)].map((_, i) => (
                <Star key={i} size={20} className="fill-yellow-400 text-yellow-400" />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <blockquote className="text-lg md:text-xl text-ladakh-deep text-center leading-relaxed mb-6 italic">
                  "{t.comment}"
                </blockquote>
                <div className="text-center">
                  <div className="font-display font-bold text-ladakh-deep">{t.name}</div>
                  <div className="text-sm text-gray-400">
                    {t.location && `${t.location} · `}
                    {t.tripName}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Nav buttons */}
            <button
              onClick={prev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-100 hover:bg-primary hover:text-white rounded-full flex items-center justify-center transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={next}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-100 hover:bg-primary hover:text-white rounded-full flex items-center justify-center transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-primary w-6' : 'bg-gray-300'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
