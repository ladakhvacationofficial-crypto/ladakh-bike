'use client'
import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
  </svg>
)
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
)
const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/>
  </svg>
)

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#0d1f3c' }} className="text-white">
      <div className="section-pad" style={{ maxWidth: '1280px', margin: '0 auto', padding: '48px 32px 32px' }}>
        <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '32px', marginBottom: '40px' }}>

          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#1B4FE4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '18px', color: '#fff' }}>W</div>
              <div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Welcome to</div>
                <div style={{ fontWeight: 900, fontSize: '18px', color: '#FF6B35' }}>LADAKH</div>
              </div>
            </div>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7, marginBottom: '16px' }}>
              Leh-based bike trip experts. Riding the world&apos;s highest roads since 2015.
            </p>
            <p style={{ fontSize: '11px', color: 'rgba(232,163,61,0.85)', marginBottom: '16px', fontWeight: 600 }}>
              A business unit of Ladakh Vacation
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[InstagramIcon, FacebookIcon, YoutubeIcon].map((Icon, i) => (
                <a key={i} href="#" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.08)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Popular Trips */}
          <div>
            <h4 style={{ fontWeight: 700, color: '#fff', marginBottom: '16px', fontSize: '14px' }}>Popular Trips</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                ['Srinagar to Leh Bike Trip', '/packages/leh-ladakh-bike-trip-srinagar'],
                ['Nubra–Turtuk–Hanle', '/packages/nubra-turtuk-hanle-circuit'],
                ['Manali to Leh', '/packages/manali-leh-bike-trip'],
                ['Zanskar Valley', '/packages/zanskar-valley-bike-expedition'],
                ['Umling La Expedition', '/packages'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 style={{ fontWeight: 700, color: '#fff', marginBottom: '16px', fontSize: '14px' }}>Company</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[['About Us','/about'],['All Packages','/packages'],['Our Bikes','/bikes'],['Group Tours','/packages?isGroupTour=true'],['Custom Trips','/custom-trip'],['Blog','/blogs'],['Gallery','/gallery'],['Reviews','/reviews'],['FAQ','/faq'],['Contact','/contact']].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontWeight: 700, color: '#fff', marginBottom: '16px', fontSize: '14px' }}>Contact Us</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a href="tel:+919419999876" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>
                <Phone size={14} style={{ color: '#1B4FE4', marginTop: '2px', flexShrink: 0 }} />+91 94199 99876
              </a>
              <a href="mailto:info@welcometoladakh.com" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>
                <Mail size={14} style={{ color: '#1B4FE4', marginTop: '2px', flexShrink: 0 }} />info@welcometoladakh.com
              </a>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                <MapPin size={14} style={{ color: '#1B4FE4', marginTop: '2px', flexShrink: 0 }} />
                <span>1st Floor, D Manzil, Zangsti<br/>Near Main Branch, SBI Bank<br/>Leh, Ladakh — 194101</span>
              </div>
            </div>
            <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {['J&K Tourism', 'ATOI', 'IATO'].map((b) => (
                <span key={b} style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.4)' }}>{b}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>© 2026 Welcome to Ladakh — a business unit of Ladakh Vacation. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            {[['Privacy Policy','/privacy-policy'], ['Terms of Service','/terms'], ['Cancellation Policy','/cancellation-policy']].map(([l, href]) => (
              <Link key={href} href={href} style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', textDecoration: 'none' }}>{l}</Link>
            ))}
          </div>
        </div>
      </div>

      {/* Builder credit — its own strip, deliberately understated but alive */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.25)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', textAlign: 'center' }}>
          <span className="ltx-credit-dot" />
          <span style={{ fontSize: '12.5px', letterSpacing: '0.04em', color: 'rgba(255,255,255,0.45)' }}>
            Designed, built &amp; ridden into shape by{' '}
            <a href="https://shahid.co.in" target="_blank" rel="noopener noreferrer" className="ltx-credit" style={{ textDecoration: 'none' }}>
              Shahid Khan
            </a>
            {' '}— from Srinagar, at 1,585&nbsp;m and climbing.
          </span>
        </div>
      </div>
    </footer>
  )
}
