"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  AboutSection,
  ActivationPlanSection,
  BenefitsSection,
  HowItWorksSection,
} from "@/components/home/sections"
import { HeroSection } from "@/components/home/hero-section"
import { OurShopSection } from "@/components/home/our-shop-section"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteNavbar } from "@/components/layout/site-navbar"
import {
  getHomepageContent,
  getPublicProducts,
  type HomepageContent,
  type ManagedProduct,
} from "@/lib/site-content"

type HomepageData = {
  content: HomepageContent
  activationProducts: ManagedProduct[]
  shopProducts: ManagedProduct[]
}

export function HomepageContentView() {
  const [data, setData] = useState<HomepageData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([
      getHomepageContent(),
      getPublicProducts("activation"),
      getPublicProducts("shop"),
    ])
      .then(([content, activationProducts, shopProducts]) => {
        if (active) setData({ content, activationProducts, shopProducts })
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load homepage content.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  function retryLoading() {
    setIsLoading(true)
    setErrorMessage(null)
    setRefreshKey((current) => current + 1)
  }

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <p className="text-sm text-muted-foreground" role="status">
          Loading homepage...
        </p>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <div className="max-w-md text-center">
          <p className="text-sm text-red-700" role="alert">
            {errorMessage ?? "Homepage content is unavailable."}
          </p>
          <Button
            className="mt-4"
            onClick={retryLoading}
            type="button"
            variant="outline"
          >
            Try again
          </Button>
        </div>
      </main>
    )
  }

  const { content, activationProducts, shopProducts } = data

  return (
    <>
      <SiteNavbar brand={content.brand} navigation={content.navigation} />
      <main>
        <HeroSection content={content.hero} />
        <BenefitsSection content={content.benefits} />
        <ActivationPlanSection
          content={content.activation}
          products={activationProducts}
        />
        <HowItWorksSection content={content.how_it_works} />
        <AboutSection content={content.about} />
        <OurShopSection content={content.shop} products={shopProducts} />
      </main>
      <SiteFooter
        brand={content.brand}
        content={content.footer}
        navigation={content.navigation}
      />
    </>
  )
}
