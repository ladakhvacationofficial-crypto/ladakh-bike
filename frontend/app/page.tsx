import Hero from '@/components/home/Hero'
import StatsBar from '@/components/home/StatsBar'
import MobileHero from '@/components/home/MobileHero'
import MobileBanner from '@/components/home/MobileBanner'
import CategoryCircles from '@/components/home/CategoryCircles'
import FeaturedPackages from '@/components/home/FeaturedPackages'
import PromoBanner from '@/components/home/PromoBanner'
import HomeBanners from '@/components/home/HomeBanners'
import UpcomingDepartures from '@/components/home/UpcomingDepartures'
import BestSellers from '@/components/home/BestSellers'
import WhyUs from '@/components/home/WhyUs'
import Testimonials from '@/components/home/Testimonials'
import Gallery from '@/components/home/Gallery'
import BlogSection from '@/components/home/BlogSection'
import FAQ from '@/components/home/FAQ'
import GovtRecognition from '@/components/home/GovtRecognition'
import LeadCTA from '@/components/home/LeadCTA'

export default function HomePage() {
  return (
    <>
      {/* Mobile: big scrollable blue hero (like JustWravel) */}
      <MobileHero />

      {/* Desktop: dark gradient hero + stats */}
      <Hero />
      <StatsBar />

      {/* Both */}
      <CategoryCircles />
      <FeaturedPackages />
      <HomeBanners />
      <UpcomingDepartures />
      <BestSellers />
      <PromoBanner title="Ride the World's Highest Motorable Road" subtitle="Umling La at 19,024 ft — the ultimate bucket-list ride." price="₹31,500" ctaText="View Nubra–Hanle Circuit" ctaHref="/packages/nubra-turtuk-hanle-circuit" bgGradient="linear-gradient(135deg, #0A1628 0%, #1B3A8C 100%)" tag="EXCLUSIVE EXPEDITION" />
      <WhyUs />
      <Testimonials />
      <PromoBanner title="Can't Find Your Dates? Build a Custom Trip" subtitle="Solo, couple, or corporate group — fully customised itineraries." ctaText="Plan Custom Trip" ctaHref="/custom-trip" bgGradient="linear-gradient(135deg, #c2410c 0%, #FF6B35 100%)" align="center" tag="CUSTOMIZED TOURS" />
      <Gallery />
      <BlogSection />
      <FAQ />
      <GovtRecognition />
      <LeadCTA />
    </>
  )
}
