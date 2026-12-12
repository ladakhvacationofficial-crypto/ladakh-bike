import { Users, Bike, Map, Award, Star } from 'lucide-react'

const stats = [
  { Icon: Users, value: '500+', label: 'Happy Riders' },
  { Icon: Bike, value: '5000+', label: 'Trips Done' },
  { Icon: Map, value: '15+', label: 'Destinations' },
  { Icon: Award, value: '10+', label: 'Years Experience' },
  { Icon: Star, value: '3300+', label: 'Google Reviews' },
]

export default function StatsBar() {
  return (
    <section className="stats-section expedition-stats" aria-label="Welcome to Ladakh in numbers">
      <dl className="mx-auto grid max-w-7xl grid-cols-5 px-8">
        {stats.map(({ Icon, value, label }) => (
          <div key={label} className="flex items-center gap-3 px-4 py-2">
            <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
            <div>
              <dt className="text-sm">{label}</dt>
              <dd className="text-xl font-bold tabular-nums">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}
