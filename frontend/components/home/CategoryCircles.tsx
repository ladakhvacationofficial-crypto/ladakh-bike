'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Milestone, Mountain, MountainSnow, Footprints, Tent, Waves, Bike, Users2 } from 'lucide-react'
import { fetchCategories } from '@/lib/api'

type IconType = React.ComponentType<{ size?: number; strokeWidth?: number; color?: string }>

// slug is the ?category= value the packages page resolves to a destination filter.
// Icon renders only as the fallback when no admin photo is uploaded for the category.
const categories = [
  { name: 'Umling La',     slug: 'umling-la',     Icon: Milestone, gradient: 'linear-gradient(45deg, #f09433, #dc2743, #bc1888)' },
  { name: 'Ladakh',        slug: 'ladakh',        Icon: Mountain,  gradient: 'linear-gradient(45deg, #f09433, #dc2743)' },
  { name: 'Zanskar',       slug: 'zanskar',       Icon: Mountain,  gradient: 'linear-gradient(45deg, #833ab4, #fd1d1d, #fcb045)' },
  { name: 'Spiti',         slug: 'spiti',         Icon: MountainSnow, gradient: 'linear-gradient(45deg, #4facfe, #00f2fe)' },
  { name: 'Treks',         slug: 'trek',          Icon: Footprints, gradient: 'linear-gradient(45deg, #43e97b, #38f9d7)' },
  { name: 'Nubra',         slug: 'nubra',         Icon: Tent,      gradient: 'linear-gradient(45deg, #fa709a, #fee140)' },
  { name: 'Pangong',       slug: 'pangong',       Icon: Waves,     gradient: 'linear-gradient(45deg, #a18cd1, #fbc2eb)' },
  { name: 'Biking',        slug: 'biking',        Icon: Bike,      gradient: 'linear-gradient(45deg, #6a11cb, #2575fc)' },
  { name: 'All Girls',     slug: 'all-girls',     Icon: Users2,    gradient: 'linear-gradient(45deg, #f953c6, #b91d73)' },
]

// Photo when the admin has uploaded one for this category, line icon otherwise.
function CircleFace({ image, Icon, bg, size }: { image?: string; Icon: IconType; bg: string; size: number }) {
  if (image) {
    return (
      <img src={image} alt="" loading="lazy"
        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }}
        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}/>
    )
  }
  return (
    <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size} strokeWidth={1.6} color="#334155" />
    </div>
  )
}

export default function CategoryCircles() {
  const [images, setImages] = useState<Record<string, string>>({})

  useEffect(() => {
    fetchCategories()
      .then((list: any[]) => {
        const map: Record<string, string> = {}
        for (const c of list || []) if (c.image) map[c.name] = c.image
        setImages(map)
      })
      .catch(() => {}) // API down → emoji fallback, nothing breaks
  }, [])

  return (
    <>
      <style>{`
        .circles-desktop { display: none; }
        .circles-mobile  { display: block; }
        @media (min-width: 1024px) {
          .circles-desktop { display: block; }
          .circles-mobile  { display: none; }
        }
        .circles-scroll {
          display: flex;
          gap: 16px;
          padding: 14px 14px 14px 14px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }
        .circles-scroll::-webkit-scrollbar { display: none; }
        .circles-desktop-scroll {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 30px;
        }
      `}</style>

      {/* DESKTOP */}
      <div className="circles-desktop" style={{ backgroundColor: '#fff', padding: '28px 0 0' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ width: 'fit-content', maxWidth: '100%', margin: '0 auto', backgroundColor: '#fff', borderRadius: '999px', boxShadow: '0 8px 28px rgba(10,14,26,0.09)', border: '1px solid #eef2f7', padding: '14px 34px' }}>
            <div className="circles-desktop-scroll">
              {categories.map((cat, i) => (
                <Link key={i} href={`/packages?category=${cat.slug}`}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 }}>
                  <div style={{ padding: '2.5px', borderRadius: '50%', background: cat.gradient }}>
                    <div style={{ width: '68px', height: '68px', borderRadius: '50%', backgroundColor: '#fff', padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CircleFace image={images[cat.name]} Icon={cat.Icon} bg="#f1f5f9" size={26}/>
                    </div>
                  </div>
                  <span style={{ fontSize: '12px', textAlign: 'center', fontWeight: i === 0 ? 700 : 500, color: i === 0 ? '#22c55e' : '#4b5563', width: '70px', lineHeight: 1.3 }}>{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE — white bg, 14px left padding like JustWravel */}
      <div className="circles-mobile" style={{ backgroundColor: '#ffffff' }}>
        <div className="circles-scroll">
          {categories.map((cat, i) => (
            <Link key={i} href={`/packages?category=${cat.slug}`}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', textDecoration: 'none', flexShrink: 0 }}>
              {/* IG Stories ring */}
              <div style={{ padding: '3px', borderRadius: '50%', background: i === 0 ? 'linear-gradient(45deg, #22c55e, #16a34a)' : cat.gradient }}>
                <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: '#fff', padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CircleFace image={images[cat.name]} Icon={cat.Icon} bg="#f8fafc" size={27}/>
                </div>
              </div>
              <span style={{ fontSize: '11px', textAlign: 'center', fontWeight: i === 0 ? 700 : 500, color: i === 0 ? '#22c55e' : '#374151', maxWidth: '76px', lineHeight: 1.2 }}>
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
