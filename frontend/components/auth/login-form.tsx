"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { loginUser } from "@/lib/auth-api"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function LoginForm({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    try {
      await loginUser({
        phone: String(formData.get("mobile") ?? ""),
        password: String(formData.get("password") ?? ""),
      })
      toast.success("Logged in successfully.")
      router.replace("/dashboard")
    } catch (error) {
      toast.error(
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
      <Button
        className="w-full bg-linear-to-r from-orange-500 to-orange-600 text-white hover:brightness-105 disabled:opacity-70"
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
