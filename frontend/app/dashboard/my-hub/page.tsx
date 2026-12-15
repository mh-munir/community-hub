"use client"

import { useEffect, useState } from "react"
import {
  ArrowUpRight,
  CalendarDays,
  Hash,
  Network,
  Phone,
  UsersRound,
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
  getReferralNetwork,
  type ReferralNetwork,
  type ReferralNetworkMember,
} from "@/lib/commerce-api"
import { formatMemberDate, formatMemberId } from "@/lib/member-utils"

function DownlineMember({
  member,
  generation,
}: {
  member: ReferralNetworkMember
  generation: number
}) {
  return (
    <li className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#edf0ec] bg-white px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#edf1ff] text-[#5265b9]">
            <Hash aria-hidden="true" className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block font-mono text-sm font-bold text-[#35433a]">
              {member.member_id}
            </span>
            <span className="mt-0.5 block text-xs text-[#849087]">
              Generation {generation}
            </span>
          </span>
        </div>
        <span className="rounded-full bg-[#f5f8f3] px-3 py-1.5 text-xs font-semibold text-[#43824e]">
          {member.direct_referrals.toLocaleString("en-BD")} direct{" "}
          {member.direct_referrals === 1 ? "referral" : "referrals"}
        </span>
      </div>

      {member.children.length > 0 && (
        <ul className="mt-2 space-y-2 border-l border-[#dcebdd] pl-2 sm:pl-4">
          {member.children.map((child) => (
            <DownlineMember
              generation={generation + 1}
              key={child.member_id}
              member={child}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function SummaryCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string
  value: string
  detail: string
  icon: typeof UsersRound
}) {
  return (
    <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <span className="min-w-0">
          <span className="block text-sm font-medium text-[#758078]">{label}</span>
          <span className="mt-2 block font-heading text-2xl font-bold text-[#2c3b30]">
            {value}
          </span>
          <span className="mt-1 block text-xs text-[#8a958c]">{detail}</span>
        </span>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </CardContent>
    </Card>
  )
}

export default function MyHubPage() {
  const { user, isLoading: isProfileLoading } = useDashboardContext()
  const userId = user?.id
  const [network, setNetwork] = useState<ReferralNetwork | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (isProfileLoading || userId === undefined) return

    let active = true
    void getReferralNetwork()
      .then((result) => {
        if (active) setNetwork(result)
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load your referral network.",
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isProfileLoading, userId])

  const isNetworkLoading =
    isProfileLoading || (userId !== undefined && isLoading)

  return (
    <section aria-labelledby="my-hub-title">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#43824e]">Your community</p>
        <h1
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
          id="my-hub-title"
        >
          My Hub
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          View your member details and follow your referral network through
          each generation.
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          detail="Across generations 1–10"
          icon={UsersRound}
          label="Total team members"
          value={
            isNetworkLoading
              ? "Loading..."
              : network?.total_team_members.toLocaleString("en-BD") ?? "—"
          }
        />
        <SummaryCard
          detail="Generation 1"
          icon={Network}
          label="Direct referrals"
          value={
            isNetworkLoading
              ? "Loading..."
              : network?.direct_referrals.toLocaleString("en-BD") ?? "—"
          }
        />
        <SummaryCard
          detail="Up to 10 generations"
          icon={ArrowUpRight}
          label="Network depth"
          value="10"
        />
      </div>

      <Card className="mt-5 rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#edf0ec] px-5 py-5 sm:px-6">
          <div>
            <CardTitle className="text-lg font-bold text-[#2c3b30]">
              Member information
            </CardTitle>
            <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
              Your private account details
            </CardDescription>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#edf1ff] text-[#5265b9]">
            <Hash aria-hidden="true" className="size-5" />
          </span>
        </CardHeader>
        <CardContent className="grid gap-x-6 px-5 sm:grid-cols-2 sm:px-6">
          <div className="flex items-center gap-3 border-b border-[#f0f3ef] py-4">
            <Hash aria-hidden="true" className="size-4 shrink-0 text-[#5265b9]" />
            <span className="min-w-0">
              <span className="block text-xs text-[#849087]">Member ID</span>
              <span className="mt-1 block text-sm font-bold text-[#35433a]">
                {user
                  ? formatMemberId(user.id)
                  : isProfileLoading
                    ? "Loading..."
                    : "—"}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 border-b border-[#f0f3ef] py-4">
            <UsersRound
              aria-hidden="true"
              className="size-4 shrink-0 text-[#43824e]"
            />
            <span className="min-w-0">
              <span className="block text-xs text-[#849087]">Full name</span>
              <span className="mt-1 block truncate text-sm font-semibold text-[#35433a]">
                {user?.full_name ?? (isProfileLoading ? "Loading..." : "—")}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 border-b border-[#f0f3ef] py-4">
            <Phone aria-hidden="true" className="size-4 shrink-0 text-[#a66a08]" />
            <span className="min-w-0">
              <span className="block text-xs text-[#849087]">Phone number</span>
              <span className="mt-1 block truncate text-sm font-semibold text-[#35433a]">
                {user?.phone ?? (isProfileLoading ? "Loading..." : "—")}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 border-b border-[#f0f3ef] py-4">
            <Network
              aria-hidden="true"
              className="size-4 shrink-0 text-[#43824e]"
            />
            <span className="min-w-0">
              <span className="block text-xs text-[#849087]">Referral code</span>
              <span className="mt-1 block text-sm font-semibold text-[#35433a]">
                {user?.own_referral_code ??
                  (isProfileLoading ? "Loading..." : "—")}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 border-b border-[#f0f3ef] py-4">
            <CalendarDays
              aria-hidden="true"
              className="size-4 shrink-0 text-[#43824e]"
            />
            <span className="min-w-0">
              <span className="block text-xs text-[#849087]">Member since</span>
              <span className="mt-1 block text-sm font-semibold text-[#35433a]">
                {user
                  ? formatMemberDate(user.created_at, true)
                  : isProfileLoading
                    ? "Loading..."
                    : "—"}
              </span>
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-5 rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
        <CardHeader className="border-b border-[#edf0ec] px-5 py-5 sm:px-6">
          <CardTitle className="text-lg font-bold text-[#2c3b30]">
            Referral downline
          </CardTitle>
          <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
            Member IDs are grouped under the person who referred them. Each
            count shows that member’s direct referrals in the displayed
            generations.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {isNetworkLoading ? (
            <p aria-live="polite" className="text-sm text-[#849087]">
              Loading your referral network...
            </p>
          ) : network?.members.length ? (
            <ul className="space-y-2">
              {network.members.map((member) => (
                <DownlineMember
                  generation={1}
                  key={member.member_id}
                  member={member}
                />
              ))}
            </ul>
          ) : errorMessage ? (
            <p className="text-sm text-[#849087]">
              Your referral network could not be loaded.
            </p>
          ) : (
            <p className="rounded-xl bg-[#f8faf7] p-4 text-sm text-[#758078]">
              No members have joined your referral network yet.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
