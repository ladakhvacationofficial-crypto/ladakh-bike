'use client'
import { motion } from 'framer-motion'
import { Shield, Award, Users, Map } from 'lucide-react'

const reasons = [
  {
    icon: Shield,
    title: 'Safety First',
    desc: 'Oxygen cylinders, first-aid, experienced ride leaders, and backup mechanic vehicles on every trip.',
    color: 'text-blue-500',
    bg: 'bg-blue-50',
  },
  {
    icon: Award,
    title: 'Expert Guided',
    desc: 'Our guides have ridden Ladakh for 10+ years. They know every turn, every shortcut, every danger zone.',
    color: 'text-accent',
    bg: 'bg-orange-50',
  },
  {
    icon: Users,
    title: 'Small Groups',
    desc: 'Maximum 15 riders per group ensures personalized attention and the freedom of the road.',
    color: 'text-green-500',
    bg: 'bg-green-50',
  },
  {
    icon: Map,
    title: 'All Permits Handled',
    desc: 'Inner Line Permits, special area permits — we handle everything so you just focus on riding.',
    color: 'text-purple-500',
    bg: 'bg-purple-50',
  },
]

export default function WhyUs() {
  return (
    <section className="py-16 bg-ladakh-deep text-white relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}
      />

      <div className="relative max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-accent font-semibold text-sm mb-2">WHY CHOOSE US</p>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">
            Why Ride with Welcome to Ladakh?
          </h2>
          <p className="text-white/60 max-w-xl mx-auto">
            We have been guiding riders through the world's highest mountains since 2015. 
            Your safety and experience are our only priorities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
            >
              <div className={`inline-flex p-3 rounded-xl ${r.bg} mb-4`}>
                <r.icon className={r.color} size={24} />
              </div>
              <h3 className="font-display font-bold text-white text-lg mb-2">{r.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{r.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Bottom stats bar */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 border-t border-white/10">
          {[
            { n: '500+', label: 'Successful Trips' },
            { n: '2000+', label: 'Happy Riders' },
            { n: '19,024 ft', label: 'Highest Point Reached' },
            { n: '10+', label: 'Years on the Road' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="text-3xl font-display font-black text-accent">{s.n}</div>
              <div className="text-white/50 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
