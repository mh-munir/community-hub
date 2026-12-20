import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { SectionAnchor } from "@/components/layout/section-anchor"
import {
  resolveHomepageAsset,
  type HomepageContent,
} from "@/lib/site-content"

export function SiteFooter({
  brand,
  navigation,
  content,
}: {
  brand: HomepageContent["brand"]
  navigation: HomepageContent["navigation"]
  content: HomepageContent["footer"]
}) {
  const quickLinks = [
    { href: "#home", label: navigation.home },
    { href: "#activation-plan", label: navigation.activation },
    { href: "#about", label: navigation.about },
    { href: "#shop", label: navigation.shop },
  ]

  const programmeLinks = [
    {
      href: "#activation-plan",
      label: content.programme_name,
      description: content.programme_description,
    },
    { href: "#about", label: content.programme_secondary_name },
  ]

  return (
    <footer className="bg-[linear-gradient(110deg,#fffdfa_0%,#fff8f1_45%,#ffefe2_100%)] text-[#202b25]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.2fr]">
          <div>
            <SectionAnchor aria-label="Community Hub home" href="#home">
              <Image
                alt={brand.logo_alt}
                className="h-auto w-36 rounded-md"
                height={887}
                src={resolveHomepageAsset(brand.logo_url)}
                width={1774}
                unoptimized
              />
            </SectionAnchor>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#586681]">
              {content.description}
            </p>
            <p className="mt-5 text-xs text-[#7a8698]">
              {content.social_note}
            </p>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold">
              {content.quick_links_heading}
            </h2>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <SectionAnchor
                    className="text-sm text-[#586681] transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    href={link.href}
                  >
                    {link.label}
                  </SectionAnchor>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold">
              {content.programme_heading}
            </h2>
            <ul className="mt-4 space-y-3">
              {programmeLinks.map((link) => (
                <li key={link.label}>
                  <SectionAnchor
                    className="text-sm text-[#586681] transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    href={link.href}
                  >
                    {link.label}
                    {link.description && (
                      <>
                        {" "}
                        <span>{link.description}</span>
                      </>
                    )}
                  </SectionAnchor>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-9 bg-[#e7d8cb]" />
        <div className="flex flex-col gap-2 text-xs text-[#7a8698] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {content.copyright_text}</span>
          <span>{content.tagline}</span>
        </div>
      </div>
    </footer>
  )
}
