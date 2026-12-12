'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Compass, Calendar, MessageCircle } from 'lucide-react'
import { SITE } from '@/lib/siteData'

export default function MobileBottomNav() {
  const pathname = usePathname()

  const tabs = [
    { label: 'Packages', href: '/packages', icon: Compass },
    { label: 'Departures', href: '/departures', icon: Calendar },
    {
      label: 'WhatsApp',
      href: `https://wa.me/${SITE.whatsapp}?text=Hi! I want to plan a Ladakh bike trip`,
      icon: MessageCircle,
      external: true,
      highlight: true,
    },
  ]

  return (
    <nav aria-label="Trip shortcuts" className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-around py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = !tab.external && pathname === tab.href
          return tab.external ? (
            <a
              key={tab.label}
              href={tab.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1 px-4 py-1 min-w-0 flex-1"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#177943' }}
              >
                <Icon size={20} color="white" />
              </div>
              <span className="text-xs font-medium text-green-800">{tab.label}</span>
            </a>
          ) : (
            <Link
              key={tab.label}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-col items-center gap-1 px-4 py-1 min-w-0 flex-1"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: isActive ? '#EBF0FD' : 'transparent' }}
              >
                <Icon size={20} color={isActive ? '#1B4FE4' : '#4d566a'} />
              </div>
              <span
                className="text-xs font-medium"
                style={{ color: isActive ? '#1B4FE4' : '#4d566a' }}
              >
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
