"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  Package,
  Share2,
  ShoppingBag,
  Sprout,
  UserRound,
  Wallet,
} from "lucide-react"
import { ApiError, getCurrentUser, logoutUser, type UserProfile } from "@/lib/auth-api"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    description: "Your community, all in one place",
    icon: LayoutDashboard,
  },
  {
    label: "My products",
    href: "/dashboard/products",
    description: "Products linked to your membership",
    icon: Package,
  },
  {
    label: "Referrals",
    href: "/dashboard/referrals",
    description: "Share your link and track generation earnings",
    icon: Network,
  },
  {
    label: "My Hub",
    href: "/dashboard/my-hub",
    description: "View your member details and downline network",
    icon: Network,
  },
  {
    label: "Share and Earn",
    href: "/dashboard/share-and-earn",
    description: "Open your Share and Earn page",
    icon: Share2,
  },
  {
    label: "My orders",
    href: "/dashboard/orders",
    description: "Place orders and track payment reviews",
    icon: ShoppingBag,
  },
  {
    label: "My profile",
    href: "/dashboard/profile",
    description: "Your private account information",
    icon: UserRound,
  },
]

type DashboardContextValue = {
  user: UserProfile | null
  isLoading: boolean
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function useDashboardContext() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error("Dashboard pages must be rendered inside DashboardShell.")
  }
  return context
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

function formatTaka(balance: string | undefined) {
  if (balance === undefined) return "৳—"

  const amount = Number(balance)
  if (!Number.isFinite(amount)) return "৳—"

  return `৳${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    let isCurrent = true

    void getCurrentUser()
      .then((profile) => {
        if (isCurrent) setUser(profile)
      })
      .catch((error: unknown) => {
        if (!isCurrent) return
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login")
          return
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load your dashboard. Please try again.",
        )
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [router])

  async function handleLogout() {
    setErrorMessage(null)
    setIsLoggingOut(true)
    try {
      await logoutUser()
      router.replace("/login")
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again.",
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  const activePage =
    navigation.find((item) => item.href === pathname) ?? navigation[0]
  const walletBalance = user
    ? formatTaka(user.wallet_balance)
    : isLoading
      ? "Loading..."
      : "৳—"

  return (
    <DashboardContext.Provider value={{ user, isLoading }}>
      <div className="min-h-screen bg-[#f6f8f5]">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-65 flex-col border-r border-[#e7ece6] bg-white lg:flex">
          <Link className="flex items-center gap-3 px-6 py-7" href="/">
            <span className="grid size-10 place-items-center rounded-2xl bg-[#eaf6ed] text-[#278344]">
              <Sprout aria-hidden="true" className="size-5" />
            </span>
            <span className="font-heading text-lg font-bold tracking-tight text-[#23372a]">
              Community Hub
            </span>
          </Link>

          <p className="px-6 pb-3 pt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#929c93]">
            Workspace
          </p>
          <nav aria-label="Dashboard navigation" className="space-y-1 px-3">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = item.href === activePage.href
              return (
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#eaf6ed] text-[#278344]"
                      : "text-[#667269] hover:bg-[#f5f7f4] hover:text-[#26392b]"
                  }`}
                  href={item.href}
                  key={item.href}
                >
                  <Icon aria-hidden="true" className="size-4.5" />
                  {item.label}
                  {isActive && (
                    <span className="ml-auto size-1.5 rounded-full bg-[#35a852]" />
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto p-4">
            <div className="rounded-2xl bg-[#f4f8f2] p-4">
              <span className="grid size-9 place-items-center rounded-xl bg-white text-[#278344] shadow-sm">
                <Sprout aria-hidden="true" className="size-4" />
              </span>
              <p className="mt-3 text-sm font-bold text-[#2c3c30]">
                Grow together
              </p>
              <p className="mt-1 text-xs leading-5 text-[#758078]">
                Discover ideas and opportunities across the community.
              </p>
              <Link
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#278344] hover:text-[#1f6935]"
                href="/"
              >
                Explore Community
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
            <Button
              className="mt-3 w-full justify-start gap-3 px-3.5 text-[#68746a]"
              disabled={isLoggingOut}
              onClick={handleLogout}
              type="button"
              variant="ghost"
            >
              <LogOut aria-hidden="true" />
              {isLoggingOut ? "Logging out..." : "Log out"}
            </Button>
          </div>
        </aside>

        <div className="lg:pl-65">
          <header className="sticky top-0 z-20 flex h-18 items-center justify-between border-b border-[#e7ece6] bg-white/95 px-5 backdrop-blur">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  aria-label="Open dashboard navigation"
                  className="mr-1 lg:hidden"
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent
                className="w-65 border-r border-[#e7ece6] p-0"
                side="left"
              >
                <div className="flex items-center gap-3 border-b border-[#e7ece6] px-5 py-5 pr-14">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#eaf6ed] text-[#278344]">
                    <Sprout aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <SheetTitle className="text-base text-[#23372a]">
                      Community Hub
                    </SheetTitle>
                    <SheetDescription className="mt-1 text-xs">
                      Dashboard navigation
                    </SheetDescription>
                  </div>
                </div>
                <p className="px-6 pb-3 pt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#929c93]">
                  Workspace
                </p>
                <nav aria-label="Mobile dashboard navigation" className="space-y-1 px-3">
                  {navigation.map((item) => {
                    const Icon = item.icon
                    const isActive = item.href === activePage.href
                    return (
                      <SheetClose asChild key={item.href}>
                        <Link
                          aria-current={isActive ? "page" : undefined}
                          className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors ${
                            isActive
                              ? "bg-[#eaf6ed] text-[#278344]"
                              : "text-[#667269] hover:bg-[#f5f7f4] hover:text-[#26392b]"
                          }`}
                          href={item.href}
                        >
                          <Icon aria-hidden="true" className="size-4.5" />
                          {item.label}
                        </Link>
                      </SheetClose>
                    )
                  })}
                </nav>
                <div className="mt-auto p-4">
                  <SheetClose asChild>
                    <Button
                      className="w-full justify-start gap-3 px-3.5 text-[#68746a]"
                      disabled={isLoggingOut}
                      onClick={handleLogout}
                      type="button"
                      variant="ghost"
                    >
                      <LogOut aria-hidden="true" />
                      {isLoggingOut ? "Logging out..." : "Log out"}
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <Link className="flex items-center gap-2.5 lg:hidden" href="/">
              <span className="grid size-9 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
                <Sprout aria-hidden="true" className="size-5" />
              </span>
              <span className="font-heading text-sm font-bold text-[#23372a]">
                Community Hub
              </span>
            </Link>
            <div className="hidden lg:block">
              <p className="text-sm font-semibold text-[#334238]">
                {activePage.label}
              </p>
              <p className="mt-0.5 text-xs text-[#8a958c]">
                {activePage.description}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <span
                aria-label={`Wallet balance ${walletBalance}`}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f5f8f3] px-3 text-[#43824e]"
                role="group"
              >
                <Wallet aria-hidden="true" className="size-4.5" />
                <span className="text-sm font-bold tabular-nums">
                  {walletBalance}
                </span>
              </span>
              <span className="grid size-10 place-items-center rounded-full bg-[#eaf6ed] text-sm font-bold text-[#278344]">
                {user ? (
                  getInitials(user.full_name)
                ) : (
                  <UserRound aria-hidden="true" className="size-4" />
                )}
              </span>
              <Button
                aria-label={isLoggingOut ? "Logging out" : "Log out"}
                className="lg:hidden"
                disabled={isLoggingOut}
                onClick={handleLogout}
                size="icon"
                type="button"
                variant="ghost"
              >
                <LogOut aria-hidden="true" />
              </Button>
            </div>
          </header>

          <main className="w-full px-5 py-6 sm:py-8 lg:py-10">
            {errorMessage && (
              <p
                aria-live="polite"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                role="alert"
              >
                {errorMessage}
              </p>
            )}
            {children}
            <footer className="pb-2 pt-8 text-center text-xs text-[#98a198]">
              Community Hub · Building a brighter future together
            </footer>
          </main>
        </div>
      </div>
    </DashboardContext.Provider>
  )
}
