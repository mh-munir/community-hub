import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Mail, Phone, ShieldCheck } from "lucide-react"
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
  title: "Forgot Password | Community Hub",
  description: "Reset your Community Hub account password.",
}

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-[#f7faf7] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      <div className="mx-auto w-full max-w-xl">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          href="/login"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Log In
        </Link>

        <Card className="border-border/70 bg-white py-0 shadow-sm">
          <CardHeader className="gap-2 px-6 pt-8 sm:px-8 sm:pt-10">
            <Badge className="w-fit rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
              Account recovery
            </Badge>
            <CardTitle className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#202c24] sm:text-3xl">
              Forgot password?
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              Enter the mobile number associated with your account.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 px-6 pb-6 sm:px-8 sm:pb-8">
            <form className="space-y-4">
              <div className="relative">
                <Phone
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  autoComplete="tel"
                  aria-label="Mobile number"
                  className="pl-11 shadow-none"
                  id="mobile"
                  name="mobile"
                  placeholder="Enter your mobile number"
                  required
                  type="tel"
                />
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900">
                Password reset is not connected to the backend yet. No reset
                instructions will be sent.
              </div>

              <Button
                className="w-full bg-linear-to-r from-green-600 to-emerald-500 text-white hover:brightness-105 disabled:opacity-70"
                disabled
                size="lg"
                type="submit"
                variant="secondary"
              >
                Send Reset Link
                <ArrowRight aria-hidden="true" />
              </Button>
            </form>

            <div className="flex items-start gap-3 border-t border-border/70 pt-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e9f6eb] text-primary">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <p className="text-xs leading-5 text-muted-foreground">
                Password recovery will be available once account services are
                connected.
              </p>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Mail aria-hidden="true" className="size-3.5" />
          For now, return to the log in page.
        </p>
      </div>
    </main>
  )
}
