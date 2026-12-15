import Image from "next/image"
import Link from "next/link"
import { Separator } from "@/components/ui/separator"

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
    <footer className="bg-[#173c26] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.2fr]">
          <div>
            <Link aria-label="Community Hub home" href="#home">
              <Image
                alt="Community Hub"
                className="h-auto w-36 rounded-md"
                height={74}
                src="/community-hub-logo.png"
                width={210}
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
              Connect, care, and create a better future—together.
            </p>
            <p className="mt-5 text-xs text-white/55">
              Social media links haven’t been configured yet.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold">Quick Links</h2>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    className="text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    href={link.href}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold">Our Programme</h2>
            <ul className="mt-4 space-y-3">
              {programmeLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    className="text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    href={link.href}
                  >
                    {link.label}
                    {link.description && (
                      <>
                        {" "}
                        <span>{link.description}</span>
                      </>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-9 bg-white/15" />
        <div className="flex flex-col gap-2 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Community Hub. All rights reserved.</span>
          <span>Good things start when we come together.</span>
        </div>
      </div>
    </footer>
  )
}
