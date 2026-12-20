"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { loginAdmin } from "@/lib/admin-api"

export function AdminLoginForm() {
  const router = useRouter()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)

    try {
      await loginAdmin({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      })
      router.replace("/admin")
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to sign in.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <label className="block space-y-2 text-sm font-semibold text-[#35433a]">
        Admin email
        <Input
          autoComplete="username"
          className="h-11"
          name="email"
          placeholder="name@company.com"
          required
          type="email"
        />
      </label>
      <label className="block space-y-2 text-sm font-semibold text-[#35433a]">
        Password
        <Input
          autoComplete="current-password"
          className="h-11"
          name="password"
          placeholder="Enter your password"
          required
          type="password"
        />
      </label>
      {errorMessage && (
        <p
          aria-live="polite"
          className="border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      <Button className="h-11 w-full" disabled={isSubmitting} type="submit">
        <ShieldCheck aria-hidden="true" />
        {isSubmitting ? "Signing in..." : "Sign in to admin"}
        {!isSubmitting && <ArrowRight aria-hidden="true" />}
      </Button>
    </form>
  )
}
