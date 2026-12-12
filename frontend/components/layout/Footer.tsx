'use client'
import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="expedition-footer text-white">
      <div className="section-pad" style={{ maxWidth: '1280px', margin: '0 auto', padding: '48px 32px 32px' }}>
        <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '32px', marginBottom: '40px' }}>

          {/* Brand */}
          <div>
            <Link href="/" className="expedition-logo">
              <img src="/logo.png" alt="Welcome to Ladakh" />
            </Link>
            <p style={{ fontSize: '13px', color: 'var(--expedition-on-dark-muted)', lineHeight: 1.7, marginBottom: '16px' }}>
              Leh-based bike trip experts. Riding the world&apos;s highest roads since 2015.
            </p>
            <p style={{ fontSize: '11px', color: 'rgba(232,163,61,0.85)', marginBottom: '16px', fontWeight: 600 }}>
              A business unit of Ladakh Vacation
            </p>
          </div>

          {/* Popular Trips */}
          <div>
            <h4 style={{ fontWeight: 700, color: '#fff', marginBottom: '16px', fontSize: '14px' }}>Popular Trips</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                ['Srinagar to Leh Bike Trip', '/packages/srinagar-leh-manali-expedition'],
                ['Nubra and Turtuk', '/packages?category=nubra'],
                ['Manali to Leh', '/packages?search=Manali'],
                ['Zanskar Valley', '/packages?category=zanskar'],
                ['Umling La Expedition', '/packages/umling-la-bike-expedition'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} style={{ fontSize: '13px', color: 'var(--expedition-on-dark-muted)', textDecoration: 'none' }}>{label}</Link>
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
                  <Link href={href} style={{ fontSize: '13px', color: 'var(--expedition-on-dark-muted)', textDecoration: 'none' }}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontWeight: 700, color: '#fff', marginBottom: '16px', fontSize: '14px' }}>Contact Us</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a href="tel:+919419999876" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'var(--expedition-on-dark-muted)', textDecoration: 'none' }}>
                <Phone size={14} style={{ color: 'var(--expedition-sunlight)', marginTop: '2px', flexShrink: 0 }} />+91 94199 99876
              </a>
              <a href="mailto:info@welcometoladakh.com" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'var(--expedition-on-dark-muted)', textDecoration: 'none' }}>
                <Mail size={14} style={{ color: 'var(--expedition-sunlight)', marginTop: '2px', flexShrink: 0 }} />info@welcometoladakh.com
              </a>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'var(--expedition-on-dark-muted)' }}>
                <MapPin size={14} style={{ color: 'var(--expedition-sunlight)', marginTop: '2px', flexShrink: 0 }} />
                <span>1st Floor, D Manzil, Zangsti<br/>Near Main Branch, SBI Bank<br/>Leh, Ladakh — 194101</span>
              </div>
            </div>
            <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {['J&K Tourism', 'ATOI', 'IATO'].map((b) => (
                <span key={b} style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.15)', color: 'var(--expedition-on-dark-muted)' }}>{b}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <p style={{ fontSize: '12px', color: 'var(--expedition-on-dark-muted)' }}>© 2026 Welcome to Ladakh — a business unit of Ladakh Vacation. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            {[['Privacy Policy','/privacy-policy'], ['Terms of Service','/terms'], ['Cancellation Policy','/cancellation-policy']].map(([l, href]) => (
              <Link key={href} href={href} style={{ fontSize: '12px', color: 'var(--expedition-on-dark-muted)', textDecoration: 'none' }}>{l}</Link>
            ))}
          </div>
        </div>
      </div>

      {/* Builder credit — its own strip, deliberately understated but alive */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.25)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', textAlign: 'center' }}>
          <span className="ltx-credit-dot" />
          <span style={{ fontSize: '12.5px', letterSpacing: '0.04em', color: 'var(--expedition-on-dark-muted)' }}>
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
