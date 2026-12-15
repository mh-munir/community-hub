import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  Phone,
  ShieldCheck,
  Ticket,
  UserRound,
} from "lucide-react"
import { PasswordField } from "@/components/auth/password-field"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ProductSelection } from "./product-selection"
import { RegisterForm, RegisterSubmitButton } from "./register-form"

export const metadata: Metadata = {
  title: "Create Account | Community Hub",
  description: "Create your Community Hub account.",
}

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#f7faf7] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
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
            <CardTitle className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#202c24] sm:text-3xl">
              Sign up
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              Enter your details to get started with Community Hub.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 px-6 pb-6 sm:px-8 sm:pb-8">
            <RegisterForm>
              <div className="relative">
                <UserRound
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  autoComplete="name"
                  aria-label="Full name"
                  className="pl-11 shadow-none"
                  id="fullName"
                  name="fullName"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="relative">
                <Ticket
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  autoComplete="off"
                  aria-label="Referral code or ID (optional)"
                  className="pl-11 shadow-none"
                  id="referralCode"
                  name="referralCode"
                  placeholder="Referral code or ID (optional)"
                />
              </div>

              <div className="relative">
                <Phone
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  autoComplete="tel"
                  aria-label="Phone number"
                  className="pl-11 shadow-none"
                  id="phone"
                  name="phone"
                  placeholder="Enter your phone number"
                  required
                  type="tel"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <PasswordField
                  id="password"
                  label="Password"
                  minLength={8}
                  name="password"
                  placeholder="Create a password"
                />
                <PasswordField
                  id="confirmPassword"
                  label="Confirm password"
                  minLength={8}
                  name="confirmPassword"
                  placeholder="Repeat your password"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Use at least 8 characters and make sure both password fields match.
              </p>

              <ProductSelection />

              <label
                className="flex cursor-pointer items-start gap-3 text-sm text-foreground"
                htmlFor="privacyPolicy"
              >
                <input
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                  id="privacyPolicy"
                  name="privacyPolicy"
                  required
                  type="checkbox"
                />
                <span>
                  I have read and agree to the Privacy Policy and consent to
                  the processing of my personal information.
                </span>
              </label>

              <RegisterSubmitButton />
            </RegisterForm>

            <div className="flex items-start gap-3 border-t border-border/70 pt-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e9f6eb] text-primary">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <p className="text-xs leading-5 text-muted-foreground">
                Your account details are stored privately and are only
                available to you after you sign in.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
