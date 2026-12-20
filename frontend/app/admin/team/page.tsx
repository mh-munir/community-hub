"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { RefreshCw, ShieldCheck, UserPlus, UsersRound } from "lucide-react"
import { useAdminContext } from "@/components/admin/admin-shell"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  createAdmin,
  getAdminTeam,
  setAdminActive,
  type AdminProfile,
} from "@/lib/admin-api"

export default function AdminTeamPage() {
  const { admin: currentAdmin } = useAdminContext()
  const [admins, setAdmins] = useState<AdminProfile[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [workingAdminId, setWorkingAdminId] = useState<number | null>(null)

  const loadTeam = useCallback(async () => {
    setErrorMessage(null)
    setIsLoading(true)
    try {
      setAdmins(await getAdminTeam())
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load admin accounts.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getAdminTeam()
      .then((result) => {
        if (active) setAdmins(result)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load admin accounts.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setNotice(null)
    setIsCreating(true)
    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const newAdmin = await createAdmin({
        full_name: String(formData.get("full_name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      })
      setAdmins((current) => [newAdmin, ...current])
      setNotice(`Admin access created for ${newAdmin.email}.`)
      form.reset()
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create admin access.",
      )
    } finally {
      setIsCreating(false)
    }
  }

  async function toggleAdminAccess(target: AdminProfile) {
    setErrorMessage(null)
    setNotice(null)
    setWorkingAdminId(target.id)
    try {
      const updated = await setAdminActive(target.id, !target.is_active)
      setAdmins((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      setNotice(
        updated.is_active
          ? `${updated.email} can now sign in.`
          : `Admin access for ${updated.email} has been revoked.`,
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update admin access.",
      )
    } finally {
      setWorkingAdminId(null)
    }
  }

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm font-semibold text-primary">Access control</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-[#26392b]">
          Admin team
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          Create staff accounts and revoke access when someone no longer needs
          to manage Community Hub.
        </p>
      </section>

      {errorMessage && (
        <p
          aria-live="polite"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      {notice && (
        <p
          aria-live="polite"
          className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          role="status"
        >
          {notice}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]">
          <CardHeader className="border-b border-[#edf0ec] px-5 py-5">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <UserPlus aria-hidden="true" className="size-5 text-primary" />
              Grant admin access
            </CardTitle>
            <CardDescription>
              New accounts can review orders. Use a unique email and an initial
              password of at least 12 characters.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form className="space-y-4" onSubmit={handleCreate}>
              <label className="block space-y-2 text-sm font-semibold text-[#35433a]">
                Full name
                <Input
                  autoComplete="name"
                  maxLength={120}
                  name="full_name"
                  placeholder="Administrator name"
                  required
                />
              </label>
              <label className="block space-y-2 text-sm font-semibold text-[#35433a]">
                Admin email
                <Input
                  autoComplete="email"
                  maxLength={254}
                  name="email"
                  placeholder="admin@company.com"
                  required
                  type="email"
                />
              </label>
              <label className="block space-y-2 text-sm font-semibold text-[#35433a]">
                Initial password
                <Input
                  autoComplete="new-password"
                  minLength={12}
                  name="password"
                  placeholder="At least 12 characters"
                  required
                  type="password"
                />
              </label>
              <p className="text-xs leading-5 text-[#758078]">
                Share the initial password with the administrator through a
                secure channel. Passwords are never displayed after creation.
              </p>
              <Button className="w-full sm:w-auto" disabled={isCreating} type="submit">
                <UserPlus aria-hidden="true" />
                {isCreating ? "Creating account..." : "Create admin account"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]">
          <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-[#edf0ec] px-5 py-5">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-bold">
                <UsersRound aria-hidden="true" className="size-5 text-primary" />
                Admin accounts
              </CardTitle>
              <CardDescription>
                Deactivated administrators lose access immediately, including
                their existing sessions.
              </CardDescription>
            </div>
            <Button
              aria-label="Refresh admin accounts"
              disabled={isLoading}
              onClick={() => void loadTeam()}
              size="icon"
              type="button"
              variant="outline"
            >
              <RefreshCw
                aria-hidden="true"
                className={isLoading ? "animate-spin" : ""}
              />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <p className="px-5 py-8 text-sm text-[#758078]" role="status">
                Loading admin accounts...
              </p>
            ) : admins.length === 0 ? (
              <p className="px-5 py-8 text-sm text-[#758078]">
                No admin accounts are available.
              </p>
            ) : (
              <ul className="divide-y divide-[#edf0ec]">
                {admins.map((item) => (
                  <li
                    className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    key={item.id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#35433a]">
                        {item.full_name}
                        {item.id === currentAdmin.id && (
                          <span className="ml-2 text-xs font-medium text-[#758078]">
                            You
                          </span>
                        )}
                      </p>
                      <p className="mt-1 truncate text-sm text-[#758078]">
                        {item.email}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold capitalize text-primary">
                        <ShieldCheck aria-hidden="true" className="size-3.5" />
                        {item.role.replace("_", " ")}
                        <span className="text-[#849087]">·</span>
                        {item.is_active ? "Active" : "Disabled"}
                      </p>
                    </div>
                    {item.role === "admin" && (
                      <Button
                        disabled={workingAdminId !== null}
                        onClick={() => void toggleAdminAccess(item)}
                        type="button"
                        variant={item.is_active ? "outline" : "secondary"}
                      >
                        {workingAdminId === item.id
                          ? "Updating..."
                          : item.is_active
                            ? "Revoke access"
                            : "Restore access"}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
