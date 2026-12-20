"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import { Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  getAdminHomepage,
  saveAdminHomepage,
  uploadAdminImage,
} from "@/lib/admin-api"
import {
  resolveHomepageAsset,
  type HomepageContent,
} from "@/lib/site-content"

export function AdminHeaderEditor() {
  const [content, setContent] = useState<HomepageContent | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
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
            error instanceof Error ? error.message : "Unable to load header content.",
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

  function updateBrand<K extends keyof HomepageContent["brand"]>(
    key: K,
    value: HomepageContent["brand"][K],
  ) {
    setContent((current) =>
      current ? { ...current, brand: { ...current.brand, [key]: value } } : current,
    )
  }

  function updateNavigation<K extends keyof HomepageContent["navigation"]>(
    key: K,
    value: HomepageContent["navigation"][K],
  ) {
    setContent((current) =>
      current
        ? { ...current, navigation: { ...current.navigation, [key]: value } }
        : current,
    )
  }

  async function uploadLogo(file: File | undefined) {
    if (!file || !content) return
    setErrorMessage(null)
    setNotice(null)
    setIsUploading(true)
    try {
      const uploaded = await uploadAdminImage(file)
      updateBrand("logo_url", uploaded.url)
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to upload the logo.",
      )
    } finally {
      setIsUploading(false)
    }
  }

  async function saveHeader(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!content) return
    setErrorMessage(null)
    setNotice(null)
    setIsSaving(true)
    try {
      setContent(await saveAdminHomepage(content))
      setNotice("Header content saved.")
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save header content.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <p className="py-12 text-center text-sm text-[#758078]" role="status">Loading header content...</p>
  }

  if (!content) {
    return (
      <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
        {errorMessage ?? "Header content is unavailable."}
      </p>
    )
  }

  const navigationFields: Array<
    [keyof HomepageContent["navigation"], string]
  > = [
    ["home", "Home link"],
    ["activation", "Activation link"],
    ["how_it_works", "How It Works link"],
    ["about", "About link"],
    ["shop", "Shop link"],
    ["login", "Login button"],
    ["signup", "Registration button"],
  ]

  return (
    <div className="space-y-5">
      <section>
        <p className="text-sm font-semibold text-primary">Website header</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-[#26392b]">Header Content</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          Manage the logo and navigation labels shown in the public header.
        </p>
      </section>
      {errorMessage && <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{errorMessage}</p>}
      {notice && <p className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      <Card className="rounded-none border-[#e6ebe5]">
        <CardHeader><CardTitle className="font-heading text-lg">Brand and navigation</CardTitle></CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={saveHeader}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Logo alternative text</span>
                <Input
                  onChange={(event) => updateBrand("logo_alt", event.target.value)}
                  required
                  value={content.brand.logo_alt}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Logo image upload</span>
                <Input
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    void uploadLogo(event.target.files?.[0])
                    event.currentTarget.value = ""
                  }}
                  type="file"
                />
              </label>
            </div>
            <div className="relative h-20 w-48 bg-[#f5f7f5]">
              <Image
                alt={content.brand.logo_alt}
                className="object-contain p-2"
                fill
                sizes="192px"
                src={resolveHomepageAsset(content.brand.logo_url)}
                unoptimized
              />
            </div>
            {isUploading && <p className="text-sm text-[#758078]" role="status">Uploading logo...</p>}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {navigationFields.map(([key, label]) => (
                <label className="block space-y-1.5" key={key}>
                  <span className="text-sm font-medium">{label}</span>
                  <Input
                    onChange={(event) => updateNavigation(key, event.target.value)}
                    required
                    value={content.navigation[key]}
                  />
                </label>
              ))}
            </div>
            <Button disabled={isSaving || isUploading} type="submit">
              <Save aria-hidden="true" />
              {isSaving ? "Saving..." : "Save header content"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
