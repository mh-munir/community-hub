"use client"

import { useState } from "react"
import { Eye, EyeOff, KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type PasswordFieldProps = {
  autoComplete?: "current-password" | "new-password"
  id: string
  minLength?: number
  name: string
  placeholder: string
  label: string
}

export function PasswordField({
  autoComplete = "new-password",
  id,
  name,
  minLength,
  placeholder,
  label,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="relative">
      <KeyRound
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        autoComplete={autoComplete}
        aria-label={label}
        className="pr-12 pl-11 shadow-none"
        id={id}
        minLength={minLength}
        name={name}
        placeholder={placeholder}
        required
        type={isVisible ? "text" : "password"}
      />
      <Button
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
        className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => setIsVisible((visible) => !visible)}
        size="icon"
        type="button"
        variant="ghost"
      >
        {isVisible ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </Button>
    </div>
  )
}
