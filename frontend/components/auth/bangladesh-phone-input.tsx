import { Input } from "@/components/ui/input"

type BangladeshPhoneInputProps = {
  id: string
  name: string
  label: string
  placeholder: string
}

export function BangladeshPhoneInput({
  id,
  name,
  label,
  placeholder,
}: BangladeshPhoneInputProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm font-medium text-foreground"
      >
        +88
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-14 my-auto h-5 border-l border-input"
      />
      <Input
        autoComplete="tel-national"
        aria-label={`${label}, fixed country prefix +88`}
        className="pl-[4.5rem] shadow-none"
        id={id}
        inputMode="tel"
        name={name}
        placeholder={placeholder}
        required
        type="tel"
      />
    </div>
  )
}
