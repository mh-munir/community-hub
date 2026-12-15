"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { loginUser } from "@/lib/auth-api"
import { Button } from "@/components/ui/button"

export function LoginForm({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    try {
      await loginUser({
        phone: String(formData.get("mobile") ?? ""),
        password: String(formData.get("password") ?? ""),
      })
      router.replace("/dashboard")
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {children}
      {errorMessage && (
        <p
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      <Button
        className="w-full bg-linear-to-r from-green-600 to-emerald-500 text-white hover:brightness-105 disabled:opacity-70"
        disabled={isSubmitting}
        size="lg"
        type="submit"
        variant="secondary"
      >
        {isSubmitting ? "Logging in..." : "Log In"}
        {!isSubmitting && <ArrowRight aria-hidden="true" />}
      </Button>
    </form>
  )
}
