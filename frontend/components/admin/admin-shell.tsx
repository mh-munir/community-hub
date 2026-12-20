"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDown,
  ClipboardCheck,
  FileText,
  FolderCog,
  LayoutDashboard,
  LogOut,
  PanelBottom,
  PanelTop,
  Package,
  ShoppingBag,
  ShieldCheck,
  UsersRound,
} from "lucide-react"
import { ApiError } from "@/lib/auth-api"
import {
  getCurrentAdmin,
  logoutAdmin,
  type AdminProfile,
} from "@/lib/admin-api"
import { Button } from "@/components/ui/button"

type AdminContextValue = {
  admin: AdminProfile
  logout: () => Promise<void>
  isLoggingOut: boolean
}

const AdminContext = createContext<AdminContextValue | null>(null)

const navigation = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/activation-products", label: "Activation Products", icon: Package },
  { href: "/admin/shop-products", label: "Our Shop Products", icon: ShoppingBag },
  { href: "/admin/orders", label: "Order review", icon: ClipboardCheck },
  { href: "/admin/team", label: "Admin team", icon: UsersRound, superAdmin: true },
]

const contentNavigation = [
  { href: "/admin/content", label: "Home Page Content", icon: FileText },
  { href: "/admin/header", label: "Header Content", icon: PanelTop },
  { href: "/admin/footer", label: "Footer Content", icon: PanelBottom },
]

export function useAdminContext() {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error("Admin pages must be rendered inside AdminShell.")
  }
  return context
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [admin, setAdmin] = useState<AdminProfile | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [contentMenuOpen, setContentMenuOpen] = useState(
    ["/admin/content", "/admin/header", "/admin/footer"].includes(pathname),
  )

  useEffect(() => {
    let active = true
    void getCurrentAdmin()
      .then((profile) => {
        if (active) setAdmin(profile)
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/admin/login")
          return
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to verify your administrator session.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [refreshKey, router])

  useEffect(() => {
    if (admin && pathname === "/admin/team" && admin.role !== "super_admin") {
      router.replace("/admin")
    }
  }, [admin, pathname, router])

  async function handleLogout() {
    setErrorMessage(null)
    setIsLoggingOut(true)
    try {
      await logoutAdmin()
      router.replace("/admin/login")
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to log out.",
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  if (isLoading || (admin && pathname === "/admin/team" && admin.role !== "super_admin")) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f7f5] px-4">
        <p className="text-sm font-medium text-[#758078]" role="status">
          Verifying administrator access...
        </p>
      </main>
    )
  }

  if (!admin) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f7f5] px-4">
        <div className="max-w-lg text-center">
          <p className="text-sm text-red-700" role="alert">
            {errorMessage ?? "Redirecting to admin sign in..."}
          </p>
          {errorMessage && (
            <Button
              className="mt-4"
              onClick={() => {
                setErrorMessage(null)
                setIsLoading(true)
                setRefreshKey((current) => current + 1)
              }}
              type="button"
            >
              Retry
            </Button>
          )}
        </div>
      </main>
    )
  }

  const contentSectionActive = [
    "/admin/content",
    "/admin/header",
    "/admin/footer",
  ].includes(pathname)
  const contentMenuExpanded = contentMenuOpen || contentSectionActive
  const contextValue = { admin, logout: handleLogout, isLoggingOut }
  const pageTitle =
    [
      ...navigation,
      ...contentNavigation,
    ].find((item) => item.href === pathname)?.label ?? "Administration"

  return (
    <AdminContext.Provider value={contextValue}>
      <div className="min-h-screen bg-[#f5f7f5] text-[#26392b]">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-[#e6ebe5] bg-white lg:flex">
          <Link
            aria-label="Community Hub admin home"
            className="flex items-center border-b border-[#edf0ec] px-6 py-5"
            href="/admin"
          >
            <Image
              alt="Community Hub"
              className="h-auto w-36"
              height={887}
              priority
              src="/community-hub-logo.png"
              width={1774}
            />
          </Link>
          <p className="px-6 pb-3 pt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-[#929c93]">
            Administration
          </p>
          <nav aria-label="Admin navigation" className="space-y-1 px-3">
            {navigation
              .filter((item) => item.href === "/admin")
              .map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href
                return (
                  <Link
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 border-l-2 px-3.5 py-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? "border-primary bg-[#FFF1E8]/60 text-primary"
                        : "border-transparent text-[#667269] hover:bg-[#f5f7f4] hover:text-[#26392b]"
                    }`}
                    href={href}
                    key={href}
                  >
                    <Icon aria-hidden="true" className="size-4.5" />
                    {label}
                  </Link>
                )
              })}
            {navigation
              .filter((item) => item.href !== "/admin")
              .filter((item) => !item.superAdmin || admin.role === "super_admin")
              .map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href
                return (
                  <Link
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 border-l-2 px-3.5 py-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? "border-primary bg-[#FFF1E8]/60 text-primary"
                        : "border-transparent text-[#667269] hover:bg-[#f5f7f4] hover:text-[#26392b]"
                    }`}
                    href={href}
                    key={href}
                  >
                    <Icon aria-hidden="true" className="size-4.5" />
                    {label}
                  </Link>
                )
              })}
            <div className="pt-1">
              <button
                aria-expanded={contentMenuExpanded}
                className={`flex w-full items-center gap-3 border-l-2 px-3.5 py-3 text-sm font-semibold transition-colors ${
                  ["/admin/content", "/admin/header", "/admin/footer"].includes(pathname)
                    ? "border-primary bg-[#FFF1E8]/60 text-primary"
                    : "border-transparent text-[#667269] hover:bg-[#f5f7f4] hover:text-[#26392b]"
                }`}
                onClick={() => setContentMenuOpen((open) => !open)}
                type="button"
              >
                <FolderCog aria-hidden="true" className="size-4.5" />
                <span className="flex-1 text-left">Content Management</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 transition-transform ${
                    contentMenuExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>
              {contentMenuExpanded && (
                <div className="mt-1 space-y-1 border-l border-[#e6ebe5] ml-5 pl-2">
                  {contentNavigation.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname === href
                    return (
                      <Link
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-2.5 px-2.5 py-2.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? "text-primary"
                            : "text-[#667269] hover:text-[#26392b]"
                        }`}
                        href={href}
                        key={href}
                      >
                        <Icon aria-hidden="true" className="size-3.5" />
                        {label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          </nav>
          <div className="mt-auto border-t border-[#edf0ec] p-4">
            <p className="truncate text-sm font-semibold">{admin.full_name}</p>
            <p className="mt-1 truncate text-xs text-[#758078]">{admin.email}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold capitalize text-primary">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              {admin.role.replace("_", " ")}
            </p>
            <Button
              className="mt-4 w-full justify-start gap-2"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              type="button"
              variant="outline"
            >
              <LogOut aria-hidden="true" />
              {isLoggingOut ? "Signing out..." : "Sign out"}
            </Button>
          </div>
        </aside>

        <div className="lg:pl-64">
          <header className="border-b border-[#e6ebe5] bg-white px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Community Hub
                </p>
                <h1 className="mt-1 font-heading text-lg font-bold sm:text-xl">
                  {pageTitle}
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold">{admin.full_name}</p>
                  <p className="text-xs capitalize text-[#758078]">
                    {admin.role.replace("_", " ")}
                  </p>
                </div>
                <Button
                  aria-label="Sign out"
                  className="lg:hidden"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  size="icon"
                  type="button"
                  variant="outline"
                >
                  <LogOut aria-hidden="true" />
                </Button>
              </div>
            </div>
            <nav
              aria-label="Mobile admin navigation"
              className="mt-4 flex gap-2 overflow-x-auto lg:hidden"
            >
              {navigation
                .filter((item) => !item.superAdmin || admin.role === "super_admin")
                .map(({ href, label }) => (
                  <Link
                    aria-current={pathname === href ? "page" : undefined}
                    className={`shrink-0 border px-3 py-2 text-xs font-semibold ${
                      pathname === href
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-[#e6ebe5] text-[#667269]"
                    }`}
                    href={href}
                    key={href}
                  >
                    {label}
                  </Link>
                ))}
            </nav>
          </header>
          {errorMessage && (
            <p
              className="mx-5 mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              role="alert"
            >
              {errorMessage}
            </p>
          )}
          <main className="px-5 py-6 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </AdminContext.Provider>
  )
}
