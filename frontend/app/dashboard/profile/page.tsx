"use client"

import {
  BadgeCheck,
  CalendarDays,
  Hash,
  Phone,
  UserRound,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useDashboardContext } from "@/components/dashboard/dashboard-shell"
import {
  formatMemberDate,
  formatMemberId,
  getMemberInitials,
} from "@/lib/member-utils"

export default function DashboardProfilePage() {
  const { user, isLoading } = useDashboardContext()

  return (
    <section aria-labelledby="profile-title">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#43824e]">Your account</p>
        <h1
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
          id="profile-title"
        >
          My profile
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          Your account information is private and visible only to you.
        </p>
      </div>

      {isLoading ? (
        <Card className="rounded-2xl border-0 bg-white py-0 shadow-[0_4px_18px_-12px_rgba(30,52,36,0.24)] ring-1 ring-[#e9eee8]">
          <CardContent className="p-6">
            <p aria-live="polite" className="text-sm text-[#849087]">
              Loading your profile...
            </p>
          </CardContent>
        </Card>
      ) : user ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <Card className="rounded-2xl border-0 bg-white py-0 shadow-[0_4px_18px_-12px_rgba(30,52,36,0.24)] ring-1 ring-[#e9eee8]">
            <CardContent className="flex flex-col items-center px-6 py-9 text-center">
              <span className="grid size-20 place-items-center rounded-full bg-[#eaf6ed] font-heading text-2xl font-bold text-[#278344]">
                {getMemberInitials(user.full_name)}
              </span>
              <h2 className="mt-4 font-heading text-xl font-bold text-[#2c3b30]">
                {user.full_name}
              </h2>
              <p className="mt-1 text-sm text-[#849087]">Community member</p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#eaf6ed] px-3.5 py-2 text-sm font-bold text-[#278344]">
                <Hash aria-hidden="true" className="size-4" />
                {formatMemberId(user.id)}
              </span>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 bg-white py-0 shadow-[0_4px_18px_-12px_rgba(30,52,36,0.24)] ring-1 ring-[#e9eee8]">
            <CardHeader className="border-b border-[#edf0ec] px-5 py-5 sm:px-6">
              <CardTitle className="text-lg font-bold text-[#2c3b30]">
                Account information
              </CardTitle>
              <CardDescription className="mt-1 text-xs leading-5 text-[#849087]">
                Details saved to your private account
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-[#edf0ec] px-5 sm:px-6">
              <div className="flex items-center gap-4 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#edf1ff] text-[#5265b9]">
                  <Hash aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-[#849087]">
                    User ID
                  </span>
                  <span className="mt-1 block font-mono text-sm font-bold text-[#35433a]">
                    {formatMemberId(user.id)}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
                  <UserRound aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-[#849087]">
                    Full name
                  </span>
                  <span className="mt-1 block truncate text-sm font-semibold text-[#35433a]">
                    {user.full_name}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff4dc] text-[#a66a08]">
                  <Phone aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-[#849087]">
                    Phone number
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#35433a]">
                    {user.phone}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f5f8f3] text-[#43824e]">
                  <CalendarDays aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-[#849087]">
                    Member since
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#35433a]">
                    {formatMemberDate(user.created_at, true)}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
                  <BadgeCheck aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-[#849087]">
                    Your referral code
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#35433a]">
                    {user.own_referral_code}
                  </span>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <p className="rounded-xl border border-[#e7ece6] bg-white px-4 py-3 text-sm text-[#758078]">
          Your account details could not be loaded.
        </p>
      )}
    </section>
  )
}
