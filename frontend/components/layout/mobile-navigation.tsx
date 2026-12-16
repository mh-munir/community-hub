"use client"

import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SectionAnchor } from "@/components/layout/section-anchor"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const links = [
  { href: "#home", label: "Home" },
  { href: "#activation-plan", label: "Activation Plan" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#about", label: "About Us" },
  { href: "#shop", label: "Our Shop" },
]

export function MobileNavigation() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          aria-label="Open navigation menu"
          size="icon"
          variant="ghost"
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="lg:hidden">
        <div className="pr-10">
          <SheetTitle>Community Hub</SheetTitle>
          <SheetDescription className="mt-1">
            Connect, learn, and grow together.
          </SheetDescription>
        </div>
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
          {links.map((link) => (
            <SheetClose asChild key={link.href}>
              <SectionAnchor
                className="rounded-lg px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={link.href}
              >
                {link.label}
              </SectionAnchor>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto grid gap-3">
          <Button asChild variant="outline">
            <SheetClose asChild>
              <Link href="/login">Log In</Link>
            </SheetClose>
          </Button>
          <Button asChild>
            <SheetClose asChild>
              <Link href="/register">Sign Up</Link>
            </SheetClose>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
