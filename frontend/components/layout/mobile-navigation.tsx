"use client"

import Link from "next/link"
import Image from "next/image"
import {
  ClipboardList,
  House,
  Info,
  Lightbulb,
  LogIn,
  Menu,
  ShoppingCart,
  UserRoundPlus,
} from "lucide-react"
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
import {
  resolveHomepageAsset,
  type HomepageContent,
} from "@/lib/site-content"

export function MobileNavigation({
  brand,
  navigation,
}: {
  brand: HomepageContent["brand"]
  navigation: HomepageContent["navigation"]
}) {
  const links = [
    {
      href: "#home",
      label: navigation.home,
      icon: House,
      iconClass: "bg-[#e6efff] text-[#3156a6]",
    },
    {
      href: "#activation-plan",
      label: navigation.activation,
      icon: ClipboardList,
      iconClass: "bg-[#e5f8ee] text-[#17834c]",
    },
    {
      href: "#how-it-works",
      label: navigation.how_it_works,
      icon: Lightbulb,
      iconClass: "bg-[#fff0dc] text-[#d17b08]",
    },
    {
      href: "#about",
      label: navigation.about,
      icon: Info,
      iconClass: "bg-[#eee9ff] text-[#7252c7]",
    },
    {
      href: "#shop",
      label: navigation.shop,
      icon: ShoppingCart,
      iconClass: "bg-[#e5f8ee] text-[#17834c]",
    },
  ]

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          aria-label="Open navigation menu"
          className="size-12 rounded-none border border-primary bg-transparent text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary/10 hover:text-primary focus-visible:ring-primary/40"
          size="icon"
          variant="ghost"
        >
          <Menu aria-hidden="true" className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent
        className="overflow-hidden rounded-r-3xl border-0 bg-white p-5 shadow-2xl sm:p-6 lg:hidden"
        side="left"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-8 z-0 size-36 rounded-bl-[100%] bg-linear-to-br from-amber-300 via-orange-400 to-orange-500"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-7 -right-8 z-0 size-28 rounded-bl-[100%] bg-white/90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-8 z-0 h-28 w-44 rounded-tr-[100%] bg-linear-to-tr from-amber-300 via-orange-300 to-orange-500 opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -left-8 z-0 h-20 w-36 rounded-tr-[100%] bg-white/75"
        />

        <SheetTitle className="sr-only">Community Hub navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Navigate Community Hub or open your account.
        </SheetDescription>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col pt-5">
          <div className="border-b border-[#e2e8f0] pb-4 pr-9">
            <SheetClose asChild>
              <SectionAnchor
                aria-label="Community Hub home"
                className="inline-flex max-w-full items-center"
                href="#home"
              >
                <Image
                  alt={brand.logo_alt}
                  className="h-auto w-40 object-contain sm:w-44"
                  height={887}
                  priority
                  src={resolveHomepageAsset(brand.logo_url)}
                  width={1774}
                  unoptimized
                />
              </SectionAnchor>
            </SheetClose>
          </div>

          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1.5 py-4"
          >
            {links.map(({ href, label, icon: Icon, iconClass }) => (
              <SheetClose asChild key={href}>
                <SectionAnchor
                  className="flex items-center gap-3 rounded-xl px-1.5 py-1.5 text-sm font-medium text-[#17264a] transition-colors hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  href={href}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-xl ${iconClass}`}
                  >
                    <Icon aria-hidden="true" className="size-[18px]" />
                  </span>
                  {label}
                </SectionAnchor>
              </SheetClose>
            ))}
          </nav>

          <div className="mt-auto grid gap-2.5 border-t border-[#e2e8f0] pt-4">
            <SheetClose asChild>
              <Button
                asChild
                className="h-10 w-full justify-center rounded-none border-[#263b79] text-[#17264a] hover:bg-[#f4f6fb]"
                variant="outline"
              >
                <Link href="/login">
                  <LogIn aria-hidden="true" />
                  {navigation.login}
                </Link>
              </Button>
            </SheetClose>
            <SheetClose asChild>
              <Button
                asChild
                className="h-10 w-full justify-center rounded-none bg-linear-to-r from-[#ff982b] to-[#f35b0b] text-white shadow-sm hover:brightness-105"
              >
                <Link href="/register">
                  <UserRoundPlus aria-hidden="true" />
                  {navigation.signup}
                </Link>
              </Button>
            </SheetClose>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
