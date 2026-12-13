import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export const metadata: Metadata = {
  title: "Create Account | Community Hub",
  description: "Create your Community Hub account.",
}

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#f7faf7] px-4 py-8 sm:px-6 sm:py-28 lg:px-8 lg:py-14">
      <div className="mx-auto w-full max-w-xl">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          href="/"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Home
        </Link>

        <Card className="border-border/70 bg-white py-0 shadow-sm">
          <CardHeader className="gap-2 px-6 pt-8 sm:px-8 sm:pt-10">
            <Badge className="w-fit rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
              Create your account
            </Badge>
            <CardTitle className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#202c24]">
              Sign up
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              Enter your details to get started with Community Hub.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 px-6 pb-6 sm:px-8 sm:pb-8">
            <form className="space-y-4">
              <div className="space-y-2">
                <label
                  className="text-sm font-medium text-foreground"
                  htmlFor="fullName"
                >
                  Full name
                </label>
                <Input
                  autoComplete="name"
                  id="fullName"
                  name="fullName"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="space-y-2">
                <label
                  className="text-sm font-medium text-foreground"
                  htmlFor="referralCode"
                >
                  Referral code
                </label>
                <Input
                  autoComplete="off"
                  id="referralCode"
                  name="referralCode"
                  placeholder="Enter your referral code"
                  required
                />
              </div>

              <div className="space-y-2">
                <label
                  className="text-sm font-medium text-foreground"
                  htmlFor="phone"
                >
                  Phone number
                </label>
                <Input
                  autoComplete="tel"
                  id="phone"
                  name="phone"
                  placeholder="Enter your phone number"
                  required
                  type="tel"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    className="text-sm font-medium text-foreground"
                    htmlFor="password"
                  >
                    Password
                  </label>
                  <Input
                    autoComplete="new-password"
                    id="password"
                    name="password"
                    placeholder="Create a password"
                    required
                    type="password"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    className="text-sm font-medium text-foreground"
                    htmlFor="confirmPassword"
                  >
                    Confirm password
                  </label>
                  <Input
                    autoComplete="new-password"
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Repeat your password"
                    required
                    type="password"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900">
                Registration is not connected to the backend yet. This preview
                will not create an account.
              </div>

              <Button
                className="w-full bg-linear-to-r from-green-600 to-emerald-500 text-white hover:brightness-105 disabled:opacity-70"
                disabled
                size="lg"
                type="submit"
                variant="secondary"
              >
                Create Account
                <ArrowRight aria-hidden="true" />
              </Button>
            </form>

            <div className="flex items-start gap-3 border-t border-border/70 pt-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e9f6eb] text-primary">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <p className="text-xs leading-5 text-muted-foreground">
                Your information will only be submitted once account
                registration is available.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
