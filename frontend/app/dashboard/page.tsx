"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Copy,
  Network,
  Package,
  ShoppingBag,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { useDashboardContext } from "@/components/dashboard/dashboard-shell"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  getMyPurchaseOrders,
  getReferralSummary,
  type PurchaseOrder,
  type ReferralSummary,
} from "@/lib/commerce-api"
import { formatMemberDate } from "@/lib/member-utils"

function formatTaka(amount: string | undefined) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return "৳—"

  return `৳${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function getOrderStatusStyles(status: PurchaseOrder["status"]) {
  if (status === "approved") return "bg-[#eaf6ed] text-[#278344]"
  if (status === "rejected") return "bg-red-50 text-red-700"
  return "bg-[#fff4dc] text-[#a66a08]"
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string
  value: string
  detail: string
  icon: LucideIcon
}) {
  return (
    <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#758078]">{label}</p>
          <p className="mt-2 truncate font-heading text-2xl font-bold text-[#2c3b30]">
            {value}
          </p>
          <p className="mt-1 text-xs text-[#8a958c]">{detail}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { user, isLoading: isProfileLoading } = useDashboardContext()
  const [referralSummary, setReferralSummary] = useState<ReferralSummary | null>(
    null,
  )
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [ordersLoaded, setOrdersLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copyNotice, setCopyNotice] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const isOverviewLoading =
    isProfileLoading || (user !== null && isLoading)

  useEffect(() => {
    if (isProfileLoading || !user) return

    let active = true

    void Promise.allSettled([getReferralSummary(), getMyPurchaseOrders()])
      .then(([referralResult, ordersResult]) => {
        if (!active) return
        const failures: string[] = []

        if (referralResult.status === "fulfilled") {
          setReferralSummary(referralResult.value)
        } else {
          failures.push(
            referralResult.reason instanceof Error
              ? referralResult.reason.message
              : "Referral information could not be loaded.",
          )
        }

        if (ordersResult.status === "fulfilled") {
          setOrders(ordersResult.value)
          setOrdersLoaded(true)
        } else {
          failures.push(
            ordersResult.reason instanceof Error
              ? ordersResult.reason.message
              : "Order information could not be loaded.",
          )
        }

        if (failures.length > 0) setErrorMessage(failures.join(" "))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isProfileLoading, refreshKey, user])

  const referralCode =
    referralSummary?.referral_code ?? user?.own_referral_code
  const referralLink = useMemo(() => {
    if (!referralCode || typeof window === "undefined") return ""
    return `${window.location.origin}/register?ref=${encodeURIComponent(referralCode)}`
  }, [referralCode])

  async function copyReferralLink() {
    if (!referralLink) return
    setCopyNotice(null)
    try {
      await navigator.clipboard.writeText(referralLink)
      setCopyNotice("Referral link copied.")
    } catch {
      setCopyNotice("Copy was unavailable. Open Referrals to copy your link.")
    }
  }

  function retryOverview() {
    setErrorMessage(null)
    setIsLoading(true)
    setRefreshKey((current) => current + 1)
  }

  const totalTeamMembers =
    referralSummary?.generations.reduce(
      (total, generation) => total + generation.member_count,
      0,
    ) ?? 0
  const pendingOrders = orders.filter(
    (order) => order.status === "pending_review",
  ).length
  const recentOrders = orders.slice(0, 3)

  return (
    <section aria-labelledby="overview-title">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#43824e]">
            Your account at a glance
          </p>
          <h1
            className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
            id="overview-title"
          >
            Welcome{user ? `, ${user.full_name}` : ""}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
            Review your wallet, membership, referral network, and recent orders
            from one place.
          </p>
        </div>
        <Link
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#278344] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1f6935]"
          href="/dashboard/profile"
        >
          View profile
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {errorMessage && (
        <div
          aria-live="polite"
          className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <p>Some overview information could not be loaded: {errorMessage}</p>
          <button
            className="w-fit rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-semibold text-amber-900 hover:bg-amber-100"
            onClick={retryOverview}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#278344]"
          href="/dashboard/referrals"
        >
          <MetricCard
            detail="From approved referral orders · Open referrals"
            icon={CheckCircle2}
            label="Referral earnings"
            value={
              isOverviewLoading
                ? "Loading..."
                : formatTaka(referralSummary?.total_earnings)
            }
          />
        </Link>
        <Link
          className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#278344]"
          href="/dashboard/my-hub"
        >
          <Card className="h-full rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8] transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-start justify-between gap-3 p-5">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-[#758078]">
                  My Hub
                </span>
                <span className="mt-2 block truncate font-heading text-2xl font-bold text-[#2c3b30]">
                  {isOverviewLoading
                    ? "Loading..."
                    : referralSummary
                      ? totalTeamMembers.toLocaleString("en-BD")
                      : "—"}
                </span>
                <span className="mt-1 block text-xs text-[#8a958c]">
                  Total team members · Open page
                </span>
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
                <Network aria-hidden="true" className="size-5" />
              </span>
            </CardContent>
          </Card>
        </Link>
        <MetricCard
          detail="Awaiting manual review"
          icon={Clock3}
          label="Pending orders"
          value={
            isOverviewLoading
              ? "Loading..."
              : ordersLoaded
                ? String(pendingOrders)
                : "—"
          }
        />
        <Link
          className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#278344]"
          href="/dashboard/share-and-earn"
        >
          <Card className="h-full rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8] transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-start justify-between gap-3 p-5">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-[#758078]">
                  Share and Earn
                </span>
                <span className="mt-2 block truncate font-heading text-2xl font-bold text-[#2c3b30]">
                  {isOverviewLoading
                    ? "Loading..."
                    : formatTaka(referralSummary?.total_earnings)}
                </span>
                <span className="mt-1 block text-xs text-[#8a958c]">
                  Referral earnings · Open page
                </span>
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
                <Wallet aria-hidden="true" className="size-5" />
              </span>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#edf0ec] px-5 py-5 sm:px-6">
            <div>
              <CardTitle className="text-lg font-bold text-[#2c3b30]">
                Referral link
              </CardTitle>
              <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
                Invite new members and track your generation rewards
              </CardDescription>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
              <Network aria-hidden="true" className="size-5" />
            </span>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#849087]">Share this link</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                aria-label="Your referral link"
                className="min-w-0 flex-1 rounded-lg border border-[#dfe7df] bg-[#f8faf7] px-3 py-2.5 text-sm text-[#405045] outline-none focus:border-[#43824e] focus:ring-2 focus:ring-[#43824e]/15"
                readOnly
                value={referralLink}
              />
              <button
                aria-label="Copy referral link"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#dfe7df] px-3 py-2.5 text-sm font-semibold text-[#43824e] transition-colors hover:bg-[#f5f8f3] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!referralLink}
                onClick={copyReferralLink}
                type="button"
              >
                <Copy aria-hidden="true" className="size-4" />
                Copy
              </button>
            </div>
            {copyNotice && (
              <p aria-live="polite" className="mt-2 text-xs text-[#43824e]">
                {copyNotice}
              </p>
            )}
            <Link
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#278344] hover:text-[#1f6935]"
              href="/dashboard/referrals"
            >
              Open referral details
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#edf0ec] px-5 py-5 sm:px-6">
            <div>
              <CardTitle className="text-lg font-bold text-[#2c3b30]">
                Membership products
              </CardTitle>
              <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
                {isProfileLoading
                  ? "Loading your products..."
                  : user
                    ? `${user.selected_products.length} selected for your membership`
                    : "Membership information unavailable"}
              </CardDescription>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff4dc] text-[#a66a08]">
              <Package aria-hidden="true" className="size-5" />
            </span>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            {isProfileLoading ? (
              <p aria-live="polite" className="text-sm text-[#849087]">
                Loading your products...
              </p>
            ) : user?.selected_products.length ? (
              <ul className="space-y-2">
                {user.selected_products.map((product, index) => (
                  <li
                    className="flex items-center gap-3 rounded-xl bg-[#f8faf7] px-3 py-3"
                    key={`${product}-${index}`}
                  >
                    <Package aria-hidden="true" className="size-4 text-[#43824e]" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#35433a]">
                      {product}
                    </span>
                    <span className="text-xs font-medium text-[#43824e]">
                      Selected
                    </span>
                  </li>
                ))}
              </ul>
            ) : user ? (
              <p className="text-sm text-[#849087]">No products in your membership.</p>
            ) : (
              <p className="text-sm text-[#849087]">
                Your membership products could not be loaded.
              </p>
            )}
            <Link
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#278344] hover:text-[#1f6935]"
              href="/dashboard/products"
            >
              View products
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#edf0ec] px-5 py-5 sm:px-6">
            <div>
              <CardTitle className="text-lg font-bold text-[#2c3b30]">
                Recent orders
              </CardTitle>
              <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
                Latest purchases and payment review status
              </CardDescription>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#edf1ff] text-[#5265b9]">
              <ShoppingBag aria-hidden="true" className="size-5" />
            </span>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            {isOverviewLoading ? (
              <p aria-live="polite" className="text-sm text-[#849087]">
                Loading your orders...
              </p>
            ) : !ordersLoaded ? (
              <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                Order information could not be loaded.
              </p>
            ) : recentOrders.length > 0 ? (
              <ul className="space-y-3">
                {recentOrders.map((order) => (
                  <li
                    className="flex items-center gap-3 rounded-xl border border-[#edf0ec] p-3"
                    key={order.id}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#f5f8f3] text-[#43824e]">
                      <ShoppingBag aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-[#35433a]">
                        Order #{order.id} · {order.order_type}
                      </span>
                      <span className="mt-1 block text-xs text-[#849087]">
                        {formatMemberDate(order.created_at, true)}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block text-sm font-bold text-[#35433a]">
                        {formatTaka(order.total_amount)}
                      </span>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${getOrderStatusStyles(order.status)}`}
                      >
                        {order.status === "pending_review"
                          ? "Pending"
                          : order.status === "approved"
                            ? "Approved"
                            : "Rejected"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl bg-[#f8faf7] p-4 text-sm text-[#758078]">
                No orders submitted yet.
              </div>
            )}
            <Link
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#278344] hover:text-[#1f6935]"
              href="/dashboard/orders"
            >
              View all orders
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5 rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#edf0ec] px-5 py-5 sm:px-6">
          <div>
            <CardTitle className="text-lg font-bold text-[#2c3b30]">
              Referral generations
            </CardTitle>
            <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
              Team size and your verified earnings at each level
            </CardDescription>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
            <UsersRound aria-hidden="true" className="size-5" />
          </span>
        </CardHeader>
        <CardContent className="overflow-x-auto p-5 sm:p-6">
          <table className="w-full min-w-130 text-left text-sm">
            <thead>
              <tr className="border-b border-[#edf0ec] text-xs uppercase tracking-wide text-[#849087]">
                <th className="py-3 pr-4 font-semibold">Generation</th>
                <th className="py-3 pr-4 font-semibold">Members</th>
                <th className="py-3 font-semibold">Earnings</th>
              </tr>
            </thead>
            <tbody>
              {referralSummary?.generations.map((generation) => (
                <tr
                  className="border-b border-[#f0f3ef] last:border-0"
                  key={generation.generation}
                >
                  <td className="py-3 pr-4 font-semibold text-[#35433a]">
                    Generation {generation.generation}
                  </td>
                  <td className="py-3 pr-4 text-[#667269]">
                    {generation.member_count}
                  </td>
                  <td className="py-3 font-semibold tabular-nums text-[#278344]">
                    {formatTaka(generation.earnings)}
                  </td>
                </tr>
              ))}
              {isOverviewLoading && (
                <tr>
                  <td className="py-4 text-[#849087]" colSpan={3}>
                    Loading referral generations...
                  </td>
                </tr>
              )}
              {!isOverviewLoading && !referralSummary && (
                <tr>
                  <td className="py-4 text-[#849087]" colSpan={3}>
                    Referral generation data is unavailable.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <Link
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#278344] hover:text-[#1f6935]"
            href="/dashboard/referrals"
          >
            Open full referral report
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </CardContent>
      </Card>
    </section>
  )
}
