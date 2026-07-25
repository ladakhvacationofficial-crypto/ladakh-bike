'use client'
import { motion } from 'framer-motion'

const recognitions = [
  { name: 'J&K Tourism', abbr: 'J&K\nTOURISM', color: '#1B4FE4' },
  { name: 'ATOI', abbr: 'ATOI', color: '#0A1628' },
  { name: 'IATO', abbr: 'IATO', color: '#16a34a' },
  { name: 'Ministry of Tourism', abbr: 'GOI\nTOURISM', color: '#FF6B35' },
  { name: 'Ladakh Tourism', abbr: 'LADAKH\nTOURISM', color: '#7c3aed' },
]

export default function GovtRecognition() {
  return (
    <section className="py-12 bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-sm font-semibold text-gray-400 mb-8 tracking-widest uppercase"
        >
          Recognised & Approved By
        </motion.p>
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
          {recognitions.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex flex-col items-center gap-2"
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-center"
                style={{ backgroundColor: r.color }}
              >
                <span className="text-white text-xs font-black leading-tight text-center whitespace-pre-line">
                  {r.abbr}
                </span>
              </div>
              <span className="text-xs text-gray-400 font-medium text-center max-w-16">{r.name}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
