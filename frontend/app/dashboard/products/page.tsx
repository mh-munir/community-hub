"use client"

import Link from "next/link"
import { ArrowUpRight, Package, ShoppingBag } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useDashboardContext } from "@/components/dashboard/dashboard-shell"

export default function DashboardProductsPage() {
  const { user, isLoading } = useDashboardContext()

  return (
    <section aria-labelledby="products-title">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#43824e]">Your membership</p>
        <h1
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
          id="products-title"
        >
          My products
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          View the products you selected when you joined Community Hub.
        </p>
      </div>

      <Card className="rounded-2xl border-0 bg-white py-0 shadow-[0_4px_18px_-12px_rgba(30,52,36,0.24)] ring-1 ring-[#e9eee8]">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-[#edf0ec] px-5 py-5 sm:px-6">
          <div>
            <CardTitle className="text-lg font-bold text-[#2c3b30]">
              Selected products
            </CardTitle>
            <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
              {isLoading
                ? "Loading your products..."
                : `${user?.selected_products.length ?? 0} products in your account`}
            </CardDescription>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff4dc] text-[#a66a08]">
            <Package aria-hidden="true" className="size-5" />
          </span>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {isLoading ? (
            <p aria-live="polite" className="py-3 text-sm text-[#849087]">
              Loading your products...
            </p>
          ) : user?.selected_products.length ? (
            <ul className="grid gap-3 md:grid-cols-2">
              {user.selected_products.map((product, index) => (
                <li
                  className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#edf0ec] p-4"
                  key={`${product}-${index}`}
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#f5f8f3] text-[#43824e]">
                    <Package aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-[#35433a]">
                      {product}
                    </span>
                    <span className="mt-1 block text-xs text-[#8a958c]">
                      Selected for your membership
                    </span>
                  </span>
                  <span className="rounded-full bg-[#eaf6ed] px-2.5 py-1 text-[11px] font-semibold text-[#278344]">
                    Selected
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-8 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#f5f8f3] text-[#43824e]">
                <ShoppingBag aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-4 font-semibold text-[#35433a]">
                No selected products yet
              </p>
              <p className="mt-1 text-sm text-[#849087]">
                Visit the shop to explore what Community Hub offers.
              </p>
              <Link
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#278344] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1f6935]"
                href="/#shop"
              >
                Explore the shop
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
