import { SiteFooter } from "@/components/layout/site-footer"
import { SiteNavbar } from "@/components/layout/site-navbar"
import {
  AboutSection,
  BenefitsSection,
  HowItWorksSection,
  ActivationPlanSection,
  StatisticsSection,
} from "@/components/home/sections"
import { HeroSection } from "@/components/home/hero-section"
import { OurShopSection } from "@/components/home/our-shop-section"

export default function Home() {
  return (
    <>
      <SiteNavbar />
      <main>
        <HeroSection />
        <BenefitsSection />
        <ActivationPlanSection />
        <HowItWorksSection />
        <AboutSection />
        <OurShopSection />
        <StatisticsSection />
      </main>
      <SiteFooter />
    </>
  )
}
