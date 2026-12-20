"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { AdminShell } from "@/components/admin/admin-shell"

export function AdminRouteLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (pathname === "/admin/login") return children
  return <AdminShell>{children}</AdminShell>
}
