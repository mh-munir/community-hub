"use client"

import { useEffect, useState } from "react"
import { Check, Copy, Link2, Network, Wallet } from "lucide-react"
import { useDashboardContext } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getReferralSummary, type ReferralSummary } from "@/lib/commerce-api"

function formatTaka(amount: string) {
  const value = Number(amount)
  return `৳${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function DashboardReferralsPage() {
  const { user } = useDashboardContext()
  const [summary, setSummary] = useState<ReferralSummary | null>(null)
  const [referralLink, setReferralLink] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void getReferralSummary()
      .then((result) => {
        if (!active) return
        setSummary(result)
        setReferralLink(
          `${window.location.origin}/register?ref=${encodeURIComponent(result.referral_code)}`,
        )
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load your referral summary.",
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function copyReferralLink() {
    if (!referralLink) return
    try {
      await navigator.clipboard.writeText(referralLink)
      setNotice("Referral link copied.")
    } catch (error) {
      setNotice(
        error instanceof Error
          ? "Clipboard access was denied. Copy the link from the field."
          : "Unable to copy the referral link. Copy it from the field.",
      )
    }
  }

  return (
    <section aria-labelledby="referrals-title">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#43824e]">Build your network</p>
        <h1
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
          id="referrals-title"
        >
          Referrals
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          Share your link. Fixed generation rewards are credited to your wallet
          after a qualifying order is manually verified.
        </p>
      </div>

      {errorMessage && (
        <p
          aria-live="polite"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      {notice && (
        <p aria-live="polite" className="mb-5 text-sm font-medium text-[#43824e]">
          {notice}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="px-5 pt-5 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2c3b30]">
              <Link2 aria-hidden="true" className="size-5 text-[#43824e]" />
              Your referral link
            </CardTitle>
            <CardDescription>
              Your code: <strong>{summary?.referral_code ?? user?.own_referral_code ?? "Loading..."}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5 sm:px-6">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                aria-label="Your referral link"
                className="min-w-0 flex-1 rounded-lg border border-[#dfe7df] bg-[#f8faf7] px-3 py-2.5 text-sm text-[#405045] outline-none focus:border-[#43824e] focus:ring-2 focus:ring-[#43824e]/15"
                readOnly
                value={referralLink}
              />
              <Button
                disabled={!referralLink}
                onClick={copyReferralLink}
                type="button"
              >
                {notice === "Referral link copied." ? (
                  <Check aria-hidden="true" />
                ) : (
                  <Copy aria-hidden="true" />
                )}
                Copy link
              </Button>
            </div>
            <p className="text-xs leading-5 text-[#758078]">
              New members can also enter your code during registration. Existing
              members keep their original sponsor.
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardContent className="flex h-full flex-col justify-center p-5 sm:p-6">
            <span className="grid size-11 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
              <Wallet aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-4 text-sm font-medium text-[#758078]">
              Total referral earnings
            </p>
            <p className="mt-1 font-heading text-3xl font-bold text-[#278344]">
              {isLoading ? "Loading..." : formatTaka(summary?.total_earnings ?? "0")}
            </p>
            <p className="mt-2 text-xs text-[#849087]">
              Direct referrals: {summary?.direct_referrals ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5 rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
        <CardHeader className="px-5 pt-5 sm:px-6">
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2c3b30]">
            <Network aria-hidden="true" className="size-5 text-[#43824e]" />
            Generation overview
          </CardTitle>
          <CardDescription>
            Rewards are fixed amounts per approved order, not percentages.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto px-5 pb-5 sm:px-6">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#edf0ec] text-xs uppercase tracking-wide text-[#849087]">
                <th className="py-3 pr-4 font-semibold">Generation</th>
                <th className="py-3 pr-4 font-semibold">Members</th>
                <th className="py-3 font-semibold">Your approved earnings</th>
              </tr>
            </thead>
            <tbody>
              {summary?.generations.map((generation) => (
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
              {isLoading && (
                <tr>
                  <td className="py-4 text-[#849087]" colSpan={3}>
                    Loading generation data...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="mt-5 rounded-2xl border border-[#e5eee4] bg-[#f5f9f3] py-0 shadow-none">
        <CardContent className="p-5">
          <h2 className="text-sm font-bold text-[#35433a]">
            Fixed reward schedule per approved order
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#667269]">
            Generation 1: ৳12 · Generation 2: ৳10 · Generation 3: ৳8 ·
            Generation 4: ৳6 · Generation 5: ৳4 · Generation 6: ৳2 ·
            Generations 7–10: ৳1 each.
          </p>
          <p className="mt-2 text-xs leading-5 text-[#758078]">
            Only paid activation or shop orders that an administrator verifies
            can generate wallet rewards. Registration by itself does not earn a
            commission.
          </p>
        </CardContent>
      </Card>
    </section>
  )
}
