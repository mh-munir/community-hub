import Image from "next/image"
import Link from "next/link"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Separator } from "@/components/ui/separator"

const quickLinks = [
  { href: "#home", label: "Home" },
  { href: "#activation-plan", label: "Activation Plan" },
  { href: "#about", label: "About Us" },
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
                className="h-auto w-36 brightness-0 invert"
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

          <div id="faq">
            <h2 className="font-heading text-sm font-semibold">FAQ</h2>
            <Accordion className="mt-3" collapsible type="single">
              <AccordionItem className="border-white/15" value="activation-plan">
                <AccordionTrigger className="text-left text-sm text-white/80 hover:no-underline">
                  Are activation plan details available?
                </AccordionTrigger>
                <AccordionContent className="text-xs leading-5 text-white/65">
                  Product details and prices haven’t been connected to this app
                  yet.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem className="border-white/15" value="account">
                <AccordionTrigger className="text-left text-sm text-white/80 hover:no-underline">
                  Can I create an account?
                </AccordionTrigger>
                <AccordionContent className="text-xs leading-5 text-white/65">
                  Login and registration routes are not implemented in the
                  current application.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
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
