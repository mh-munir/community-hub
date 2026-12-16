import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MobileNavigation } from "@/components/layout/mobile-navigation"
import { SectionAnchor } from "@/components/layout/section-anchor"

const links = [
  { href: "#home", label: "Home" },
  { href: "#activation-plan", label: "Activation Plan" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#about", label: "About Us" },
  { href: "#shop", label: "Our Shop" },
]

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <SectionAnchor
          aria-label="Community Hub home"
          className="shrink-0"
          href="#home"
        >
          <Image
            alt="Community Hub"
            className="h-auto w-24 sm:w-36"
            height={74}
            priority
            src="/community-hub-logo.png"
            width={210}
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
            <Link href="/login">Log In</Link>
          </Button>
          <Button asChild className="rounded-none" size="default">
            <Link href="/register">
              Sign Up
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="lg:hidden">
          <MobileNavigation />
        </div>
      </div>
    </header>
  )
}
