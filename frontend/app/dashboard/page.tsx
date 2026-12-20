"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Copy,
  LockKeyhole,
  Network,
  Package,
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
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  hasShareAndEarnEligibility,
  getMyPurchaseOrders,
  getReferralSummary,
  type PurchaseOrder,
  type ReferralSummary,
} from "@/lib/commerce-api"

function formatTaka(amount: string | undefined) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return "৳—"

  return `৳${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatActivationDate(value: string | null) {
  if (!value) return "No approved activation yet"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Activation date unavailable"

  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
  }).format(date)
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
    <Card className="relative h-full min-h-[142px] rounded-none border-0 bg-[linear-gradient(135deg,#ffffff_0%,#fffaf5_55%,#fff1e6_100%)] py-0 shadow-sm ring-1 ring-[#e9eee8]">
      <CardContent className="flex h-full items-start justify-between gap-3 p-5 pb-10">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#758078]">{label}</p>
          <p className="mt-2 truncate font-heading text-2xl font-bold text-[#2c3b30]">
            {value}
          </p>
          <p className="mt-1 text-xs text-[#8a958c]">{detail}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF1E8] text-[#EA6925]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <ArrowRight
          aria-hidden="true"
          className="absolute right-4 bottom-4 size-4 text-[#EA6925]"
        />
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
  const hasEligibilityData = hasShareAndEarnEligibility(referralSummary)
  const shareAndEarnEnabled =
    hasEligibilityData && referralSummary.share_and_earn_enabled
  const activationProgressPercent = hasEligibilityData
    ? Math.min(
        100,
        (referralSummary.activated_direct_referrals /
          referralSummary.required_activated_direct_referrals) *
          100,
      )
    : 0
  const shareAndEarnCard = (
    <Card
      className={`relative h-full min-h-[142px] rounded-none border-0 bg-[linear-gradient(135deg,#ffffff_0%,#fffaf5_55%,#fff1e6_100%)] py-0 shadow-sm ring-1 ring-[#e9eee8] ${
        shareAndEarnEnabled
          ? "transition hover:-translate-y-0.5 hover:shadow-md"
          : "cursor-not-allowed opacity-75"
      }`}
    >
      <CardContent className="flex h-full items-start justify-between gap-3 p-5 pb-10">
        <span className="min-w-0">
          <span className="block text-sm font-medium text-[#758078]">
            Share and Earn
          </span>
          <span className="mt-2 block truncate font-heading text-2xl font-bold text-[#2c3b30]">
            {isOverviewLoading
              ? "Checking..."
              : shareAndEarnEnabled
                ? formatTaka(referralSummary?.total_earnings)
                : hasEligibilityData
                  ? `${referralSummary.activated_direct_referrals} / ${referralSummary.required_activated_direct_referrals}`
                  : "Unavailable"}
          </span>
          <span className="mt-1 block text-xs text-[#8a958c]">
            {isOverviewLoading
              ? "Checking activation progress..."
              : hasEligibilityData
                ? shareAndEarnEnabled
                  ? `${referralSummary.direct_referrals} direct referrals joined`
                  : `${referralSummary.direct_referrals} joined · ${referralSummary.activated_direct_referrals} active in the last ${referralSummary.activation_window_days} days`
                : "Eligibility details are unavailable"}
          </span>
          {!isOverviewLoading &&
            hasEligibilityData &&
            !shareAndEarnEnabled && (
            <span className="mt-1 block text-xs font-medium text-[#758078]">
              Activate at least{" "}
              {referralSummary.required_activated_direct_referrals} direct
              referrals to unlock.
            </span>
            )}
        </span>
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${
            shareAndEarnEnabled
              ? "bg-[#FFF1E8] text-[#EA6925]"
              : "bg-[#f1f3f0] text-[#7b857d]"
          }`}
        >
          {shareAndEarnEnabled ? (
            <Wallet aria-hidden="true" className="size-5" />
          ) : (
            <LockKeyhole aria-hidden="true" className="size-5" />
          )}
        </span>
        <ArrowRight
          aria-hidden="true"
          className="absolute right-4 bottom-4 size-4 text-[#EA6925]"
        />
      </CardContent>
    </Card>
  )

  return (
    <section aria-labelledby="overview-title">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#EA6925]">
            Your account at a glance
          </p>
          <h1
            className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
            id="overview-title"
          >
            Welcome{user ? `, ${user.full_name}` : ""}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
            Review your wallet, membership, and referral network from one place.
          </p>
        </div>
        <Link
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#EA6925] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C65315]"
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
          <Button
            className="w-fit rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-semibold text-amber-900 hover:bg-amber-100"
            onClick={retryOverview}
            type="button"
            variant="outline"
          >
            Retry
          </Button>
        </div>
      )}

      <Card className="relative isolate mb-5 overflow-hidden rounded-3xl border-0 bg-linear-to-br from-white via-[#fbfffc] to-[#FFF6F0] py-0 shadow-sm ring-1 ring-[#FFE8D9]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-[#d9f9e3]/70 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 size-56 rounded-full bg-[#e2f8e9]/70 blur-3xl"
        />
        <CardHeader className="relative flex flex-col gap-4 px-5 pb-3 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:pt-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#FFD7C0] bg-white/90 text-[#EA6925] shadow-sm">
              <CalendarDays aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <CardTitle className="text-base font-extrabold tracking-tight text-[#23372b] sm:text-lg">
                {hasEligibilityData
                  ? `${referralSummary.activation_window_days}-Day First-Line Activation Tracker`
                  : "First-Line Activation Tracker"}
              </CardTitle>
              <CardDescription className="mt-1 text-xs leading-5 text-[#657468]">
                {hasEligibilityData
                  ? `Each direct referral stays active for ${referralSummary.activation_window_days} days from approved activation.`
                  : "Activation window details are unavailable."}
              </CardDescription>
            </div>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#FFE8D9] bg-white/90 px-3.5 py-2 text-xs font-bold text-[#EA6925] shadow-sm">
            <span className="size-2 rounded-full bg-[#20bb61]" />
            {hasEligibilityData
              ? `${referralSummary.activated_direct_referrals} / ${referralSummary.direct_referrals} active`
              : isOverviewLoading
                ? "Loading..."
                : "Unavailable"}
          </span>
        </CardHeader>

        <CardContent className="relative px-5 pb-5 pt-3 sm:px-6 sm:pb-6">
          {isOverviewLoading ? (
            <p aria-live="polite" className="py-8 text-center text-sm text-[#849087]">
              Loading direct referral activation data...
            </p>
          ) : hasEligibilityData ? (
            <div className="grid items-center gap-5 lg:grid-cols-[150px_minmax(0,1fr)_230px] lg:gap-6">
              <div className="flex flex-col items-center justify-center border-b border-[#e6efe7] pb-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
                <div
                  aria-label={`${referralSummary.activated_direct_referrals} of ${referralSummary.required_activated_direct_referrals} required referrals active`}
                  className="grid size-32 place-items-center rounded-full p-1.75 shadow-[0_6px_24px_-16px_rgba(39,131,68,0.65)]"
                  role="img"
                  style={{
                    background: `conic-gradient(#F07A37 ${activationProgressPercent}%, #e2f4e7 ${activationProgressPercent}% 100%)`,
                  }}
                >
                  <div className="grid size-full place-items-center rounded-full bg-white shadow-inner">
                    <div className="text-center">
                      <p className="font-heading text-2xl font-extrabold tracking-tight text-[#23372b]">
                        {referralSummary.activated_direct_referrals} /{" "}
                        {referralSummary.required_activated_direct_referrals}
                      </p>
                      <p className="mt-1 text-[11px] font-medium leading-4 text-[#718074]">
                        Required
                        <br />
                        referrals
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="min-w-0 py-1">
                <div className="relative grid grid-cols-3 gap-1">
                  <span
                    aria-hidden="true"
                    className="absolute left-[17%] right-[17%] top-5 h-px bg-[#dce9df]"
                  />
                  {[
                    "Join Community",
                    "Refer Members",
                    "Get Activated",
                  ].map((step, index) => (
                    <div
                      className="relative z-10 flex min-w-0 flex-col items-center text-center"
                      key={step}
                    >
                      <span className="grid size-10 place-items-center rounded-full border border-[#FFDCC8] bg-[#FFF1E8] text-sm font-extrabold text-[#EA6925] shadow-sm">
                        {index + 1}
                      </span>
                      <span className="mt-2 text-[11px] font-semibold leading-4 text-[#425348] sm:text-xs">
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-center gap-2 rounded-full border border-[#FFE8D9] bg-[#FFF6F0] px-3 py-2.5 text-center text-[11px] font-semibold text-[#526c58] sm:text-xs">
                  <LockKeyhole
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-[#EA6925]"
                  />
                  <span>
                    At least{" "}
                    {referralSummary.required_activated_direct_referrals} active
                    to unlock{" "}
                    <span className="font-extrabold text-[#C65315]">
                      Share and Earn
                    </span>
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#f5e5c4] bg-[#fff9eb]/95 p-3.5 shadow-[0_8px_24px_-20px_rgba(160,105,19,0.5)]">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96733b]">
                  First-line members
                </p>
                {referralSummary.direct_referral_activations.length > 0 ? (
                  <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {referralSummary.direct_referral_activations.map(
                      (activation) => (
                        <li
                          className="rounded-xl border border-[#f1e8d8] bg-white/85 p-3"
                          key={activation.member_id}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                activation.is_active
                                  ? "bg-[#FFF1E8] text-[#C65315]"
                                  : "bg-[#fff0d6] text-[#a75a17]"
                              }`}
                            >
                              {activation.is_active
                                ? "Active"
                                : activation.latest_activation_at
                                  ? "Renewal due"
                                  : "Not activated"}
                            </span>
                            <span className="text-xs font-extrabold text-[#35443a]">
                              {activation.member_id}
                            </span>
                          </div>
                          <p className="mt-2 text-[10px] leading-4 text-[#758078]">
                            Activated:{" "}
                            {formatActivationDate(
                              activation.latest_activation_at,
                            )}
                          </p>
                          {activation.expires_at && (
                            <p className="mt-0.5 text-[10px] leading-4 text-[#758078]">
                              Expires:{" "}
                              {formatActivationDate(activation.expires_at)}
                              {activation.days_remaining !== null &&
                                ` · ${activation.days_remaining} days left`}
                            </p>
                          )}
                          <div
                            aria-label={
                              activation.days_remaining !== null
                                ? `${activation.days_remaining} of ${referralSummary.activation_window_days} days remaining for ${activation.member_id}`
                                : `No activation period started for ${activation.member_id}`
                            }
                            aria-valuemax={referralSummary.activation_window_days}
                            aria-valuemin={0}
                            aria-valuenow={Math.min(
                              activation.days_remaining ?? 0,
                              referralSummary.activation_window_days,
                            )}
                            className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f0eee8]"
                            role="progressbar"
                          >
                            <div
                              className={`h-full rounded-full transition-[width] ${
                                activation.is_active
                                  ? "bg-linear-to-r from-[#91e7a5] to-[#EA6925]"
                                  : "bg-[#d9d7d0]"
                              }`}
                              style={{
                                width: `${
                                  activation.days_remaining !== null
                                    ? Math.min(
                                        100,
                                        (activation.days_remaining /
                                          referralSummary.activation_window_days) *
                                          100,
                                      )
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                        </li>
                      ),
                    )}
                  </ul>
                ) : (
                  <p className="rounded-xl bg-white/80 px-3 py-4 text-center text-xs leading-5 text-[#758078]">
                    No direct referrals have joined with your referral code yet.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[#849087]" role="status">
              Direct referral activation details are unavailable.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          className="block h-full rounded-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6925]"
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
          className="group block h-full rounded-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6925]"
          href="/dashboard/my-hub"
        >
          <Card className="relative h-full min-h-[142px] rounded-none border-0 bg-[linear-gradient(135deg,#ffffff_0%,#fffaf5_55%,#fff1e6_100%)] py-0 shadow-sm ring-1 ring-[#e9eee8] transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex h-full items-start justify-between gap-3 p-5 pb-10">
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
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF1E8] text-[#EA6925]">
                <Network aria-hidden="true" className="size-5" />
              </span>
              <ArrowRight
                aria-hidden="true"
                className="absolute right-4 bottom-4 size-4 text-[#EA6925]"
              />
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
        {shareAndEarnEnabled ? (
          <Link
            className="group block h-full rounded-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6925]"
            href="/dashboard/share-and-earn"
          >
            {shareAndEarnCard}
          </Link>
        ) : (
          <div aria-disabled="true">{shareAndEarnCard}</div>
        )}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#edf0ec] px-5 py-5 sm:px-6">
            <div>
              <CardTitle className="text-lg font-bold text-[#2c3b30]">
                Referral link
              </CardTitle>
              <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
                Invite new members and track your generation rewards
              </CardDescription>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF1E8] text-[#EA6925]">
              <Network aria-hidden="true" className="size-5" />
            </span>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#849087]">Share this link</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <Input
                aria-label="Your referral link"
                className="min-w-0 flex-1 rounded-lg border border-primary bg-[#f8faf7] px-3 py-2.5 text-sm text-[#405045] outline-none focus:border-[#EA6925] focus:ring-2 focus:ring-[#EA6925]/15"
                readOnly
                value={referralLink}
              />
              <Button
                aria-label="Copy referral link"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#dfe7df] px-3 py-2.5 text-sm font-semibold text-[#EA6925] transition-colors hover:bg-[#f5f8f3] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!referralLink}
                onClick={copyReferralLink}
                type="button"
                variant="outline"
              >
                <Copy aria-hidden="true" className="size-4" />
                Copy
              </Button>
            </div>
            {copyNotice && (
              <p aria-live="polite" className="mt-2 text-xs text-[#EA6925]">
                {copyNotice}
              </p>
            )}
            <Link
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#EA6925] hover:text-[#C65315]"
              href="/dashboard/referrals"
            >
              Open referral details
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>

        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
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
                    <Package aria-hidden="true" className="size-4 text-[#EA6925]" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#35433a]">
                      {product}
                    </span>
                    <span className="text-xs font-medium text-[#EA6925]">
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
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#EA6925] hover:text-[#C65315]"
              href="/dashboard/products"
            >
              View products
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>

      </div>

    </section>
  )
}
