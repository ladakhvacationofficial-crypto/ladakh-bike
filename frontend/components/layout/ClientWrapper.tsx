'use client'
import '@/app/design-skin.css'
import { usePathname } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppFAB from '@/components/ui/WhatsAppFAB'
import MobileBottomNav from '@/components/ui/MobileBottomNav'
import MotionFX from '@/components/fx/MotionFX'
import BikeLoader from '@/components/fx/BikeLoader'
import PromoPopup from '@/components/fx/PromoPopup'

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')

  if (isAdmin) return <>{children}</>

  return (
    <>
      <BikeLoader />
      <MotionFX />
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppFAB />
      <MobileBottomNav />
      <PromoPopup />
    </>
  )
}
