export function formatMemberId(id: number) {
  return `CH${String(id).padStart(2, "0")}`
}

export function formatMemberDate(value: string, long = false) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en", {
    month: long ? "long" : "short",
    day: long ? "numeric" : undefined,
    year: "numeric",
  }).format(date)
}

export function getMemberInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}
