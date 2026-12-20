import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MobileNavigation } from "@/components/layout/mobile-navigation"
import { SectionAnchor } from "@/components/layout/section-anchor"
import {
  resolveHomepageAsset,
  type HomepageContent,
} from "@/lib/site-content"

export function SiteNavbar({
  brand,
  navigation,
}: {
  brand: HomepageContent["brand"]
  navigation: HomepageContent["navigation"]
}) {
  const links = [
    { href: "#home", label: navigation.home },
    { href: "#activation-plan", label: navigation.activation },
    { href: "#how-it-works", label: navigation.how_it_works },
    { href: "#about", label: navigation.about },
    { href: "#shop", label: navigation.shop },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <SectionAnchor
          aria-label="Community Hub home"
          className="shrink-0"
          href="#home"
        >
          <Image
            alt={brand.logo_alt}
            className="h-auto w-24 sm:w-36"
            height={887}
            priority
            src={resolveHomepageAsset(brand.logo_url)}
            width={1774}
            unoptimized
          />
        </SectionAnchor>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex lg:gap-2"
        >
          {links.map((link, index) => (
            <SectionAnchor
              aria-current={index === 0 ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-primary lg:px-4 ${
                index === 0 ? "text-primary" : "text-muted-foreground"
              }`}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </SectionAnchor>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button asChild className="rounded-none" size="default" variant="outline">
            <Link href="/login">{navigation.login}</Link>
          </Button>
          <Button asChild className="rounded-none" size="default">
            <Link href="/register">
              {navigation.signup}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="lg:hidden">
          <MobileNavigation brand={brand} navigation={navigation} />
        </div>
      </div>
    </header>
  )
}
