'use client'
import '@/app/design-skin.css'
import { usePathname } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppFAB from '@/components/ui/WhatsAppFAB'
import MobileBottomNav from '@/components/ui/MobileBottomNav'
import MotionFX from '@/components/fx/MotionFX'
import ClimateEngine from '@/components/fx/ClimateEngine'
import BikeLoader from '@/components/fx/BikeLoader'
import PromoPopup from '@/components/fx/PromoPopup'

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')

  if (isAdmin) return <>{children}</>

  return (
    <>
      <BikeLoader />
      {/* Sets data-sky / data-season on <html>; app/climate.css reads them.
          Mounted before MotionFX so the ambient tokens are in place by the
          time the gauge and grain read --glow and --grain-a. */}
      <ClimateEngine />
      <MotionFX />
      <Header />
      <main className={pathname === '/' ? 'public-content' : 'public-content public-content--inner'}>{children}</main>
      <Footer />
      <WhatsAppFAB />
      <MobileBottomNav />
      <PromoPopup />
    </>
  )
}
