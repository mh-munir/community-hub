import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { SectionAnchor } from "@/components/layout/section-anchor"

const quickLinks = [
  { href: "#home", label: "Home" },
  { href: "#activation-plan", label: "Activation Plan" },
  { href: "#about", label: "About Us" },
  { href: "#shop", label: "Our Shop" },
]

const programmeLinks = [
  {
    href: "#activation-plan",
    label: "CHP",
    description: "(Community Hub Partner)",
  },
  { href: "#about", label: "Co-Founder" },
]

export function SiteFooter() {
  return (
    <footer className="bg-[linear-gradient(110deg,#fffdfa_0%,#fff8f1_45%,#ffefe2_100%)] text-[#202b25]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.2fr]">
          <div>
            <SectionAnchor aria-label="Community Hub home" href="#home">
              <Image
                alt="Community Hub"
                className="h-auto w-36 rounded-md"
                height={74}
                src="/community-hub-logo.png"
                width={210}
              />
            </SectionAnchor>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#586681]">
              Connect, care, and create a better future—together.
            </p>
            <p className="mt-5 text-xs text-[#7a8698]">
              Social media links haven’t been configured yet.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold">Quick Links</h2>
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
            <h2 className="font-heading text-sm font-semibold">Our Programme</h2>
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
          <span>© {new Date().getFullYear()} Community Hub. All rights reserved.</span>
          <span>Good things start when we come together.</span>
        </div>
      </div>
    </footer>
  )
}
