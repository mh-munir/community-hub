"use client"

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { ApiError, registerUser } from "@/lib/auth-api"
import { Button } from "@/components/ui/button"

const RegisterFormContext = createContext({
  isReady: false,
  isSubmitting: false,
})

function isFormComplete(form: HTMLFormElement) {
  const formData = new FormData(form)
  const selectedProducts = formData.getAll("products")
  return (
    form.checkValidity() &&
    selectedProducts.length === 2 &&
    formData.get("password") === formData.get("confirmPassword")
  )
}

export function RegisterForm({ children }: { children: ReactNode }) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [isReady, setIsReady] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [passwordsMismatch, setPasswordsMismatch] = useState(false)

  useEffect(() => {
    const referralCode = new URLSearchParams(window.location.search).get("ref")
    const form = formRef.current
    const referralInput = form?.elements.namedItem("referralCode")
    if (
      !referralCode ||
      !(referralInput instanceof HTMLInputElement) ||
      referralInput.value
    ) {
      return
    }

    referralInput.value = referralCode.trim().toUpperCase()
  }, [])

  function updateReadiness(form: HTMLFormElement) {
    const formData = new FormData(form)
    const password = String(formData.get("password") ?? "")
    const confirmation = String(formData.get("confirmPassword") ?? "")
    setPasswordsMismatch(
      password.length > 0 &&
        confirmation.length > 0 &&
        password !== confirmation,
    )
    setIsReady(isFormComplete(form))
    setErrorMessage(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    if (!isFormComplete(form)) {
      setIsReady(false)
      setErrorMessage("Check the required fields, passwords, and product selections.")
      return
    }

    setErrorMessage(null)
    setIsSubmitting(true)
    try {
      await registerUser({
        full_name: String(formData.get("fullName") ?? "").trim(),
        phone: String(formData.get("phone") ?? ""),
        referral_code: String(formData.get("referralCode") ?? "").trim() || null,
        password: String(formData.get("password") ?? ""),
        selected_products: formData.getAll("products").map(String),
        privacy_policy_accepted: formData.get("privacyPolicy") === "on",
      })
      router.replace("/dashboard")
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Unable to create your account. Please try again.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <RegisterFormContext.Provider value={{ isReady, isSubmitting }}>
      <form
        className="space-y-4"
        onChange={(event) => updateReadiness(event.currentTarget)}
        onInput={(event) => updateReadiness(event.currentTarget)}
        onSubmit={handleSubmit}
        ref={formRef}
      >
        {children}
        {passwordsMismatch && (
          <p className="text-sm text-red-700">
            Passwords do not match.
          </p>
        )}
        {errorMessage && (
          <p
            aria-live="polite"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
      </form>
    </RegisterFormContext.Provider>
  )
}

export function RegisterSubmitButton() {
  const { isReady, isSubmitting } = useContext(RegisterFormContext)

  return (
    <Button
      className="w-full bg-linear-to-r from-orange-500 to-orange-600 text-white hover:brightness-105 disabled:opacity-70"
      disabled={!isReady || isSubmitting}
      size="lg"
      type="submit"
      variant="secondary"
    >
      {isSubmitting ? "Creating account..." : "Create Account"}
      {!isSubmitting && <ArrowRight aria-hidden="true" />}
    </Button>
  )
}
