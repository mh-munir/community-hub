"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, LockKeyhole } from "lucide-react"
import {
  hasShareAndEarnEligibility,
  getReferralSummary,
  type ReferralSummary,
} from "@/lib/commerce-api"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function ShareAndEarnPage() {
  const [summary, setSummary] = useState<ReferralSummary | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void getReferralSummary()
      .then((result) => {
        if (active) setSummary(result)
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Share and Earn eligibility could not be loaded.",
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

  const hasEligibilityData = hasShareAndEarnEligibility(summary)
  const isEnabled =
    hasEligibilityData && summary.share_and_earn_enabled

  return (
    <section aria-labelledby="share-and-earn-title">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#EA6925]">Community Hub</p>
        <h1
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
          id="share-and-earn-title"
        >
          Share and Earn
        </h1>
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

      <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
        <CardHeader className="flex flex-row items-center gap-3 px-5 pt-5 sm:px-6">
          <span
            className={`grid size-11 place-items-center rounded-xl ${
              isEnabled
                ? "bg-[#FFF1E8] text-[#EA6925]"
                : "bg-[#f1f3f0] text-[#7b857d]"
            }`}
          >
            {isEnabled ? (
              <CheckCircle2 aria-hidden="true" className="size-5" />
            ) : (
              <LockKeyhole aria-hidden="true" className="size-5" />
            )}
          </span>
          <CardTitle className="text-lg font-bold text-[#2c3b30]">
            {isEnabled
              ? "Share and Earn is unlocked"
              : hasEligibilityData
                ? "Unlock Share and Earn"
                : "Eligibility unavailable"}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 sm:px-6">
          {isLoading ? (
            <p aria-live="polite" className="text-sm leading-6 text-[#758078]">
              Checking your referral activation progress...
            </p>
          ) : hasEligibilityData ? (
            <>
              <p className="text-sm leading-6 text-[#758078]">
                {isEnabled
                  ? "Your direct referrals have met the activation requirement. You are ready to Share and Earn."
                  : `Activate at least ${summary.required_activated_direct_referrals} direct referrals to unlock Share and Earn. Invite them with your referral code, and make sure each completes an Activation Plan approved by an administrator.`}
              </p>
              <p className="mt-4 text-sm font-semibold text-[#35433a]">
                Activated direct referrals:{" "}
                {summary.activated_direct_referrals} of{" "}
                {summary.required_activated_direct_referrals}
              </p>
              <div
                aria-label={`${summary.activated_direct_referrals} of ${summary.required_activated_direct_referrals} approved direct activations`}
                aria-valuemax={summary.required_activated_direct_referrals}
                aria-valuemin={0}
                aria-valuenow={Math.min(
                  summary.activated_direct_referrals,
                  summary.required_activated_direct_referrals,
                )}
                className="mt-2 h-2 overflow-hidden rounded-full bg-[#edf0ec]"
                role="progressbar"
              >
                <div
                  className={`h-full rounded-full ${
                    isEnabled ? "bg-[#EA6925]" : "bg-[#8aa88c]"
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      (summary.activated_direct_referrals /
                        summary.required_activated_direct_referrals) *
                        100,
                    )}%`,
                  }}
                />
              </div>
            </>
          ) : (
            <p className="text-sm leading-6 text-[#758078]" role="status">
              Eligibility details could not be loaded. Please try again later.
            </p>
          )}
          <Link
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#EA6925] hover:text-[#C65315]"
            href="/dashboard"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to overview
          </Link>
        </CardContent>
      </Card>
    </section>
  )
}
