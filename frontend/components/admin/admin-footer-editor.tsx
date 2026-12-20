"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  getAdminHomepage,
  saveAdminHomepage,
} from "@/lib/admin-api"
import type { HomepageContent } from "@/lib/site-content"

export function AdminFooterEditor() {
  const [content, setContent] = useState<HomepageContent | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getAdminHomepage()
      .then((result) => {
        if (active) setContent(result)
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to load footer content.",
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function updateFooter<K extends keyof HomepageContent["footer"]>(
    key: K,
    value: HomepageContent["footer"][K],
  ) {
    setContent((current) =>
      current ? { ...current, footer: { ...current.footer, [key]: value } } : current,
    )
  }

  async function saveFooter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!content) return
    setErrorMessage(null)
    setNotice(null)
    setIsSaving(true)
    try {
      setContent(await saveAdminHomepage(content))
      setNotice("Footer content saved.")
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save footer content.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <p className="py-12 text-center text-sm text-[#758078]" role="status">Loading footer content...</p>
  }

  if (!content) {
    return (
      <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
        {errorMessage ?? "Footer content is unavailable."}
      </p>
    )
  }

  const footerFields: Array<
    [keyof HomepageContent["footer"], string]
  > = [
    ["description", "Footer description"],
    ["social_note", "Social media note"],
    ["quick_links_heading", "Quick links heading"],
    ["programme_heading", "Programme heading"],
    ["programme_name", "Programme name"],
    ["programme_description", "Programme description"],
    ["programme_secondary_name", "Second programme name"],
    ["copyright_text", "Copyright text"],
    ["tagline", "Footer tagline"],
  ]

  return (
    <div className="space-y-5">
      <section>
        <p className="text-sm font-semibold text-primary">Website footer</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-[#26392b]">Footer Content</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          Manage the descriptions, links, programme names, and copyright text shown in the public footer.
        </p>
      </section>
      {errorMessage && <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{errorMessage}</p>}
      {notice && <p className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      <Card className="rounded-none border-[#e6ebe5]">
        <CardHeader><CardTitle className="font-heading text-lg">Footer</CardTitle></CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={saveFooter}>
            <div className="grid gap-4 md:grid-cols-2">
              {footerFields.map(([key, label]) => (
                <label className="block space-y-1.5" key={key}>
                  <span className="text-sm font-medium">{label}</span>
                  <Input
                    onChange={(event) => updateFooter(key, event.target.value)}
                    required
                    value={content.footer[key]}
                  />
                </label>
              ))}
            </div>
            <Button disabled={isSaving} type="submit">
              <Save aria-hidden="true" />
              {isSaving ? "Saving..." : "Save footer content"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
