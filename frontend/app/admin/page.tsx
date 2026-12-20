"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Clock3,
  Crown,
  PackageCheck,
  ShoppingBasket,
  UsersRound,
  WalletCards,
  XCircle,
} from "lucide-react"
import { useAdminContext } from "@/components/admin/admin-shell"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getAdminOverview, type AdminOverview } from "@/lib/admin-api"

function formatTaka(amount: string) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return "Unavailable"
  return `৳${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function AdminOverviewPage() {
  const { admin } = useAdminContext()
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  async function loadOverview() {
    setErrorMessage(null)
    setIsLoading(true)
    try {
      setOverview(await getAdminOverview())
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load admin overview.",
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    getAdminOverview()
      .then((result) => {
        if (active) setOverview(result)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load admin overview.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const metrics = [
    {
      label: "Total members",
      value: isLoading ? "Loading..." : overview?.total_users.toLocaleString("en-BD") ?? "Unavailable",
      icon: UsersRound,
      detail: "Registered member accounts",
    },
    {
      label: "Activation sales",
      value: isLoading ? "Loading..." : overview?.total_activation_sales.toLocaleString("en-BD") ?? "Unavailable",
      icon: BadgeCheck,
      detail: isLoading
        ? "Loading approved sales"
        : formatTaka(overview?.activation_sales_value ?? "0"),
    },
    {
      label: "Total CHP",
      value: isLoading ? "Loading..." : overview?.total_chp.toLocaleString("en-BD") ?? "Unavailable",
      icon: Crown,
      detail: "Approved CHP accounts",
    },
    {
      label: "CHP investment",
      value: isLoading
        ? "Loading..."
        : formatTaka(overview?.total_chp_investment ?? "0"),
      icon: WalletCards,
      detail: "Approved activation payments",
    },
    {
      label: "Shop products",
      value: isLoading ? "Loading..." : overview?.shop_products.toLocaleString("en-BD") ?? "Unavailable",
      icon: ShoppingBasket,
      detail: isLoading
        ? "Loading active products"
        : `${formatTaka(overview?.shop_product_sales_value ?? "0")} sales`,
    },
    {
      label: "Total investment",
      value: isLoading
        ? "Loading..."
        : formatTaka(overview?.total_investment ?? "0"),
      icon: PackageCheck,
      detail: "Active catalog purchase cost",
    },
    {
      label: "Pending orders",
      value: isLoading ? "Loading..." : overview?.pending_orders.toLocaleString("en-BD") ?? "Unavailable",
      icon: Clock3,
      detail: "Awaiting payment review",
    },
    {
      label: "Approved orders",
      value: isLoading ? "Loading..." : overview?.approved_orders.toLocaleString("en-BD") ?? "Unavailable",
      icon: BadgeCheck,
      detail: "Payment verified",
    },
    {
      label: "Rejected orders",
      value: isLoading ? "Loading..." : overview?.rejected_orders.toLocaleString("en-BD") ?? "Unavailable",
      icon: XCircle,
      detail: "Not approved",
    },
  ]

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border border-[#e6ebe5] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-sm font-semibold text-primary">
            Welcome, {admin.full_name}
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#26392b]">
            Operations overview
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
            Review member activity and payment decisions using live information
            from the Community Hub database.
          </p>
        </div>
        <Button asChild className="shrink-0">
          <Link href="/admin/orders">
            Review orders
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>

      {errorMessage && (
        <div
          className="flex flex-col gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <span>{errorMessage}</span>
          <Button onClick={() => void loadOverview()} type="button" variant="outline">
            Retry
          </Button>
        </div>
      )}

      <section
        aria-label="Community Hub administration metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {metrics.map(({ label, value, icon: Icon, detail }) => (
          <Card
            className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]"
            key={label}
          >
            <CardContent className="flex min-h-32 items-start justify-between gap-4 p-5">
              <div>
                <p className="text-sm font-medium text-[#758078]">{label}</p>
                <p className="mt-3 font-heading text-2xl font-bold text-[#26392b]">
                  {value}
                </p>
                <p className="mt-2 text-xs text-[#8a958c]">{detail}</p>
              </div>
              <span className="grid size-10 shrink-0 place-items-center bg-[#FFF1E8] text-primary">
                <Icon aria-hidden="true" className="size-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]">
          <CardHeader className="border-b border-[#edf0ec] px-5 py-5">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <CircleDollarSign aria-hidden="true" className="size-5 text-primary" />
              Approved order value
            </CardTitle>
            <CardDescription>
              Total value of orders approved after payment verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-heading text-3xl font-extrabold text-[#26392b]">
              {isLoading
                ? "Loading..."
                : overview
                  ? formatTaka(overview.approved_order_value)
                  : "Unavailable"}
            </p>
            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              href="/admin/orders"
            >
              Open order review
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>

        {admin.role === "super_admin" && (
          <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]">
            <CardHeader className="border-b border-[#edf0ec] px-5 py-5">
              <CardTitle className="text-lg font-bold">Admin access</CardTitle>
              <CardDescription>
                Manage staff accounts and their ability to access the admin
                panel.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#667269]">
                {isLoading
                  ? "Loading active accounts..."
                  : `${overview?.active_admins ?? "Unavailable"} active admin accounts`}
              </p>
              <Button asChild variant="outline">
                <Link href="/admin/team">
                  Manage admin team
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
