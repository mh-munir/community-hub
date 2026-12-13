import { SiteFooter } from "@/components/layout/site-footer"
import { SiteNavbar } from "@/components/layout/site-navbar"
import {
  AboutSection,
  BenefitsSection,
  FinalCtaSection,
  HowItWorksSection,
  ActivationPlanSection,
  StatisticsSection,
} from "@/components/home/sections"
import { HeroSection } from "@/components/home/hero-section"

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
        <StatisticsSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </>
  )
}
