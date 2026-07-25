'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const faqs = [
  {
    q: 'Do I need prior biking experience for a Ladakh trip?',
    a: 'Basic biking experience (at least 1 year) is recommended. You should be comfortable riding on mountain roads. We provide a briefing session and bike check before departure.',
  },
  {
    q: 'What is the best time to visit Ladakh by bike?',
    a: 'June to September is the ideal season. The Manali-Leh and Srinagar-Leh highways are generally open from late May to mid-October.',
  },
  {
    q: 'What bikes do you provide?',
    a: 'We provide Royal Enfield Himalayan 411cc and Bullet 350cc. You can also bring your own bike — just let us know in advance.',
  },
  {
    q: 'How do you handle altitude sickness?',
    a: 'We plan the itinerary with proper acclimatization days. We carry oxygen cylinders, Diamox tablets, and pulse oximeters. Our guides are trained in altitude sickness management.',
  },
  {
    q: 'Is Ladakh safe for solo travelers on a group trip?',
    a: 'Absolutely. Most of our riders are solo travelers who make lifelong friendships on these trips. Our group sizes are small (max 15), making it a close-knit experience.',
  },
  {
    q: 'What permits are required for Ladakh?',
    a: 'Indian nationals need Inner Line Permits (ILP) for Nubra, Pangong, Hanle, and Turtuk. We handle all permit arrangements for our tour participants.',
  },
]

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-gray-50 transition-all"
      >
        <span className="font-semibold text-ladakh-deep pr-4">{q}</span>
        <ChevronDown
          size={20}
          className={`text-primary flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="px-6 pb-5 text-gray-500 leading-relaxed border-t border-gray-100 pt-4">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FAQ() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-primary font-semibold text-sm mb-1">FAQs</p>
          <h2 className="section-title">Have Any Doubts?</h2>
        </div>
        <div className="flex flex-col gap-3">
          {faqs.map((f, i) => <FAQItem key={i} {...f} />)}
        </div>
      </div>
    </section>
  )
}
