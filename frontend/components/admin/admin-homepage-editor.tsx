"use client"

import { useEffect, useState, type FormEvent, type ReactNode } from "react"
import Image from "next/image"
import {
  BadgeDollarSign,
  CheckCircle2,
  HeartHandshake,
  ImagePlus,
  LayoutTemplate,
  ListChecks,
  Save,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react"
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
  type HomepageFeature,
} from "@/lib/site-content"

function EditorField({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  min,
  step,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  type?: string
  min?: string
  step?: string
  placeholder?: string
}) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#667269]">
        {label}
      </span>
      {multiline ? (
        <textarea
          className="min-h-28 w-full rounded-xl border border-[#dfe6df] bg-[#fbfcfb] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#a1aaa2] focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required
          value={value}
        />
      ) : (
        <Input
          className="h-11 rounded-xl border-[#dfe6df] bg-[#fbfcfb] placeholder:text-[#a1aaa2] focus:bg-white"
          min={min}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required
          step={step}
          type={type}
          value={value}
        />
      )}
    </label>
  )
}

function EditorSection({
  title,
  children,
  number,
  description,
  icon: Icon,
  sectionId,
}: {
  title: string
  children: ReactNode
  number?: string
  description?: string
  icon?: LucideIcon
  sectionId?: string
}) {
  return (
    <Card
      className="scroll-mt-28 rounded-2xl border-[#e6ebe5] shadow-sm"
      id={sectionId}
    >
      <CardHeader className="border-b border-[#edf0ec] pb-5">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#FFF1E8] text-primary">
            {Icon ? <Icon aria-hidden="true" className="size-5" /> : <LayoutTemplate aria-hidden="true" className="size-5" />}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {number && (
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  Section {number}
                </span>
              )}
            </div>
            <CardTitle className="mt-1 font-heading text-lg text-[#26392b]">
              {title}
            </CardTitle>
            {description && (
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[#758078]">
                {description}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 py-5">{children}</CardContent>
    </Card>
  )
}

export function AdminHomepageEditor() {
  const [content, setContent] = useState<HomepageContent | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function loadContent() {
    setErrorMessage(null)
    setIsLoading(true)
    try {
      setContent(await getAdminHomepage())
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load homepage content.",
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    getAdminHomepage()
      .then((result) => {
        if (active) setContent(result)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load homepage content.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function updateHero<K extends keyof HomepageContent["hero"]>(
    key: K,
    value: HomepageContent["hero"][K],
  ) {
    setContent((current) =>
      current ? { ...current, hero: { ...current.hero, [key]: value } } : current,
    )
  }

  function updateBenefits<K extends keyof Pick<
    HomepageContent["benefits"],
    "eyebrow" | "title" | "description"
  >>(key: K, value: HomepageContent["benefits"][K]) {
    setContent((current) =>
      current
        ? {
            ...current,
            benefits: { ...current.benefits, [key]: value },
          }
        : current,
    )
  }

  function updateBenefit(
    index: number,
    key: "title" | "description",
    value: string,
  ) {
    setContent((current) =>
      current
        ? {
            ...current,
            benefits: {
              ...current.benefits,
              items: current.benefits.items.map((item, itemIndex) =>
                itemIndex === index ? { ...item, [key]: value } : item,
              ),
            },
          }
        : current,
    )
  }

  function updateActivation<K extends keyof HomepageContent["activation"]>(
    key: K,
    value: HomepageContent["activation"][K],
  ) {
    setContent((current) =>
      current
        ? {
            ...current,
            activation: { ...current.activation, [key]: value },
          }
        : current,
    )
  }

  function updateHighlight(index: number, value: string) {
    setContent((current) =>
      current
        ? {
            ...current,
            activation: {
              ...current.activation,
              highlights: current.activation.highlights.map((item, itemIndex) =>
                itemIndex === index ? value : item,
              ),
            },
          }
        : current,
    )
  }

  function updateHowItWorks<K extends keyof Pick<
    HomepageContent["how_it_works"],
    "eyebrow" | "title" | "description"
  >>(key: K, value: HomepageContent["how_it_works"][K]) {
    setContent((current) =>
      current
        ? {
            ...current,
            how_it_works: { ...current.how_it_works, [key]: value },
          }
        : current,
    )
  }

  function updateStep(index: number, key: "title" | "description", value: string) {
    setContent((current) =>
      current
        ? {
            ...current,
            how_it_works: {
              ...current.how_it_works,
              steps: current.how_it_works.steps.map((step, stepIndex) =>
                stepIndex === index ? { ...step, [key]: value } : step,
              ),
            },
          }
        : current,
    )
  }

  function updateAbout<K extends keyof Pick<
    HomepageContent["about"],
    "eyebrow" | "title" | "description" | "button_label"
  >>(key: K, value: HomepageContent["about"][K]) {
    setContent((current) =>
      current
        ? { ...current, about: { ...current.about, [key]: value } }
        : current,
    )
  }

  function updateReason(
    index: number,
    key: "title" | "description",
    value: string,
  ) {
    setContent((current) =>
      current
        ? {
            ...current,
            about: {
              ...current.about,
              reasons: current.about.reasons.map((reason, itemIndex) =>
                itemIndex === index ? { ...reason, [key]: value } : reason,
              ),
            },
          }
        : current,
    )
  }

  function updateShop<K extends keyof HomepageContent["shop"]>(
    key: K,
    value: HomepageContent["shop"][K],
  ) {
    setContent((current) =>
      current ? { ...current, shop: { ...current.shop, [key]: value } } : current,
    )
  }

  function updateFeatureList(
    section: "benefits" | "about",
    updater: (items: HomepageFeature[]) => HomepageFeature[],
  ) {
    setContent((current) => {
      if (!current) return current
      if (section === "benefits") {
        return {
          ...current,
          benefits: { ...current.benefits, items: updater(current.benefits.items) },
        }
      }
      return {
        ...current,
        about: { ...current.about, reasons: updater(current.about.reasons) },
      }
    })
  }

  async function uploadImage(
    key: "image_url",
    file: File | undefined,
  ) {
    if (!content || !file) return
    setErrorMessage(null)
    setNotice(null)
    setUploadingImage(key)
    try {
      const uploaded = await uploadAdminImage(file)
      if (key === "image_url") updateHero("image_url", uploaded.url)
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to upload the image.",
      )
    } finally {
      setUploadingImage(null)
    }
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!content) return
    setErrorMessage(null)
    setNotice(null)
    setIsSaving(true)
    try {
      setContent(await saveAdminHomepage(content))
      setNotice("Homepage content saved.")
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save homepage content.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  function addFeature(section: "benefits" | "about") {
    updateFeatureList(section, (items) => [
      ...items,
      { icon: "sprout", title: "", description: "" },
    ])
  }

  function removeFeature(section: "benefits" | "about", index: number) {
    updateFeatureList(section, (items) =>
      items.filter((_, itemIndex) => itemIndex !== index),
    )
  }

  if (isLoading) {
    return (
      <p className="py-12 text-center text-sm text-[#758078]" role="status">
        Loading homepage content...
      </p>
    )
  }

  if (!content) {
    return (
      <div className="space-y-4">
        {errorMessage && (
          <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {errorMessage}
          </p>
        )}
        <Button onClick={() => void loadContent()} type="button" variant="outline">
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Website content</p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#26392b]">
            Home Page Content
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
            Edit each public homepage section below. Changes appear on the homepage after saving.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          <CheckCircle2 aria-hidden="true" className="size-3.5" />
          Database connected
        </div>
      </section>

      {errorMessage && (
        <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {errorMessage}
        </p>
      )}
      {notice && (
        <p className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </p>
      )}

      <form className="grid items-start gap-5 xl:grid-cols-[210px_minmax(0,1fr)]" onSubmit={saveContent}>
        <aside className="rounded-2xl border border-[#e6ebe5] bg-white p-3 xl:sticky xl:top-5">
          <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#929c93]">
            Page sections
          </p>
          <nav className="space-y-1">
            {[
              ["hero", "01", "Hero"],
              ["benefits", "02", "Benefits"],
              ["activation", "03", "Activation Plan"],
              ["how-it-works", "04", "How It Works"],
              ["about", "05", "About Us"],
              ["shop", "06", "Our Shop"],
            ].map(([id, number, label]) => (
              <a
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#667269] transition hover:bg-[#f7f8f6] hover:text-primary"
                href={`#homepage-${String(id)}`}
                key={String(id)}
              >
                <span className="grid size-7 place-items-center rounded-lg bg-[#f4f6f3] text-[10px] text-primary">
                  {String(number)}
                </span>
                {String(label)}
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-5">
        <EditorSection
          title="Hero section"
          number="01"
          description="The first banner visitors see, including badge, headline, buttons, image, and key statistics."
          icon={LayoutTemplate}
          sectionId="homepage-hero"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <EditorField
              label="Badge"
              onChange={(value) => updateHero("badge", value)}
              value={content.hero.badge}
            />
            <EditorField
              label="Tagline"
              onChange={(value) => updateHero("tagline", value)}
              value={content.hero.tagline}
            />
            <EditorField
              label="Heading first line"
              onChange={(value) => updateHero("title_lead", value)}
              value={content.hero.title_lead}
            />
            <EditorField
              label="Heading highlighted line"
              onChange={(value) => updateHero("title_highlight", value)}
              value={content.hero.title_highlight}
            />
            <EditorField
              label="Primary button"
              onChange={(value) => updateHero("primary_button", value)}
              value={content.hero.primary_button}
            />
            <EditorField
              label="Secondary button"
              onChange={(value) => updateHero("secondary_button", value)}
              value={content.hero.secondary_button}
            />
            <EditorField
              label="Hero image alternative text"
              onChange={(value) => updateHero("image_alt", value)}
              value={content.hero.image_alt}
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Hero image upload</span>
              <Input
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  void uploadImage("image_url", event.target.files?.[0])
                  event.currentTarget.value = ""
                }}
                type="file"
              />
            </label>
          </div>
          <div className="relative aspect-video max-w-xl overflow-hidden bg-[#f5f7f5]">
            <Image
              alt={content.hero.image_alt}
              className="object-contain p-3"
              fill
              sizes="(min-width: 1280px) 576px, 100vw"
              src={resolveHomepageAsset(content.hero.image_url)}
              unoptimized
            />
          </div>
          {uploadingImage === "image_url" && (
            <p className="text-sm text-[#758078]" role="status">Uploading hero image...</p>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            {content.hero.stats_labels.map((label, index) => (
              <EditorField
                key={index}
                label={`Statistic ${index + 1} label`}
                onChange={(value) => {
                  const statsLabels = [...content.hero.stats_labels] as [
                    string,
                    string,
                    string,
                  ]
                  statsLabels[index] = value
                  updateHero("stats_labels", statsLabels)
                }}
                value={label}
              />
            ))}
          </div>
        </EditorSection>

        <EditorSection
          title="Benefits section"
          number="02"
          description="The community benefits shown as cards in the middle of the homepage."
          icon={Sparkles}
          sectionId="homepage-benefits"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <EditorField
              label="Eyebrow"
              onChange={(value) => updateBenefits("eyebrow", value)}
              value={content.benefits.eyebrow}
            />
            <EditorField
              label="Heading"
              onChange={(value) => updateBenefits("title", value)}
              value={content.benefits.title}
            />
            <EditorField
              label="Description"
              onChange={(value) => updateBenefits("description", value)}
              value={content.benefits.description}
              multiline
            />
          </div>
          <div className="space-y-4">
            {content.benefits.items.map((item, index) => (
              <div className="grid gap-3 rounded-xl border border-[#e6ebe5] bg-[#fbfcfb] p-4 md:grid-cols-[1fr_2fr_auto]" key={index}>
                <EditorField
                  label={`Benefit ${index + 1} title`}
                  onChange={(value) => updateBenefit(index, "title", value)}
                  value={item.title}
                />
                <EditorField
                  label={`Benefit ${index + 1} description`}
                  onChange={(value) => updateBenefit(index, "description", value)}
                  value={item.description}
                  multiline
                />
                <Button
                  disabled={content.benefits.items.length <= 1}
                  onClick={() => removeFeature("benefits", index)}
                  type="button"
                  variant="outline"
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              disabled={content.benefits.items.length >= 8}
              onClick={() => addFeature("benefits")}
              type="button"
              variant="outline"
            >
              Add benefit
            </Button>
          </div>
        </EditorSection>

        <EditorSection
          title="Activation Plan"
          number="03"
          description="Activation headline, price, support highlights, notes, and product call-to-action."
          icon={BadgeDollarSign}
          sectionId="homepage-activation"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <EditorField
              label="Eyebrow"
              onChange={(value) => updateActivation("eyebrow", value)}
              value={content.activation.eyebrow}
            />
            <EditorField
              label="Price label"
              onChange={(value) => updateActivation("price_label", value)}
              value={content.activation.price_label}
            />
            <EditorField
              label="Heading first line"
              onChange={(value) => updateActivation("title_lead", value)}
              value={content.activation.title_lead}
            />
            <EditorField
              label="Heading highlighted line"
              onChange={(value) => updateActivation("title_highlight", value)}
              value={content.activation.title_highlight}
            />
            <EditorField
              label="Activation price (BDT)"
              min="0.01"
              onChange={(value) => updateActivation("price", value)}
              step="0.01"
              type="number"
              value={content.activation.price}
            />
            <EditorField
              label="Product badge"
              onChange={(value) => updateActivation("product_badge", value)}
              value={content.activation.product_badge}
            />
            <EditorField
              label="Product button"
              onChange={(value) => updateActivation("product_button", value)}
              value={content.activation.product_button}
            />
            <EditorField
              label="Description"
              onChange={(value) => updateActivation("description", value)}
              value={content.activation.description}
              multiline
            />
            <EditorField
              label="Activation note"
              onChange={(value) => updateActivation("note", value)}
              value={content.activation.note}
              multiline
            />
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium">Plan highlights</p>
            {content.activation.highlights.map((highlight, index) => (
              <div className="flex items-end gap-3 rounded-xl border border-[#e6ebe5] bg-[#fbfcfb] p-3" key={index}>
                <div className="flex-1">
                  <EditorField
                    label={`Highlight ${index + 1}`}
                    onChange={(value) => updateHighlight(index, value)}
                    value={highlight}
                  />
                </div>
                <Button
                  disabled={content.activation.highlights.length <= 1}
                  onClick={() =>
                    updateActivation(
                      "highlights",
                      content.activation.highlights.filter(
                        (_, itemIndex) => itemIndex !== index,
                      ),
                    )
                  }
                  type="button"
                  variant="outline"
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              disabled={content.activation.highlights.length >= 8}
              onClick={() =>
                updateActivation("highlights", [
                  ...content.activation.highlights,
                  "",
                ])
              }
              type="button"
              variant="outline"
            >
              Add highlight
            </Button>
          </div>
        </EditorSection>

        <EditorSection
          title="How It Works"
          number="04"
          description="The step-by-step journey shown to explain how members participate."
          icon={ListChecks}
          sectionId="homepage-how-it-works"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <EditorField
              label="Eyebrow"
              onChange={(value) => updateHowItWorks("eyebrow", value)}
              value={content.how_it_works.eyebrow}
            />
            <EditorField
              label="Heading"
              onChange={(value) => updateHowItWorks("title", value)}
              value={content.how_it_works.title}
            />
            <EditorField
              label="Description"
              onChange={(value) => updateHowItWorks("description", value)}
              value={content.how_it_works.description}
              multiline
            />
          </div>
          <div className="space-y-4">
            {content.how_it_works.steps.map((step, index) => (
              <div className="grid gap-3 rounded-xl border border-[#e6ebe5] bg-[#fbfcfb] p-4 md:grid-cols-2" key={index}>
                <EditorField
                  label={`Step ${index + 1} title`}
                  onChange={(value) => updateStep(index, "title", value)}
                  value={step.title}
                />
                <EditorField
                  label={`Step ${index + 1} description`}
                  onChange={(value) => updateStep(index, "description", value)}
                  value={step.description}
                  multiline
                />
                <Button
                  className="md:col-span-2 md:justify-self-start"
                  disabled={content.how_it_works.steps.length <= 1}
                  onClick={() =>
                    setContent((current) =>
                      current
                        ? {
                            ...current,
                            how_it_works: {
                              ...current.how_it_works,
                              steps: current.how_it_works.steps.filter(
                                (_, itemIndex) => itemIndex !== index,
                              ),
                            },
                          }
                        : current,
                    )
                  }
                  type="button"
                  variant="outline"
                >
                  Remove step
                </Button>
              </div>
            ))}
            <Button
              disabled={content.how_it_works.steps.length >= 8}
              onClick={() =>
                setContent((current) =>
                  current
                    ? {
                        ...current,
                        how_it_works: {
                          ...current.how_it_works,
                          steps: [
                            ...current.how_it_works.steps,
                            { title: "", description: "" },
                          ],
                        },
                      }
                    : current,
                )
              }
              type="button"
              variant="outline"
            >
              Add step
            </Button>
          </div>
        </EditorSection>

        <EditorSection
          title="About Us"
          number="05"
          description="The about-copy, button, and supporting reasons displayed in this section."
          icon={HeartHandshake}
          sectionId="homepage-about"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <EditorField
              label="Eyebrow"
              onChange={(value) => updateAbout("eyebrow", value)}
              value={content.about.eyebrow}
            />
            <EditorField
              label="Heading"
              onChange={(value) => updateAbout("title", value)}
              value={content.about.title}
            />
            <EditorField
              label="Description"
              onChange={(value) => updateAbout("description", value)}
              value={content.about.description}
              multiline
            />
            <EditorField
              label="Button"
              onChange={(value) => updateAbout("button_label", value)}
              value={content.about.button_label}
            />
          </div>
          <div className="space-y-4">
            {content.about.reasons.map((reason, index) => (
              <div className="grid gap-3 rounded-xl border border-[#e6ebe5] bg-[#fbfcfb] p-4 md:grid-cols-[1fr_2fr_auto]" key={index}>
                <EditorField
                  label={`Reason ${index + 1} title`}
                  onChange={(value) => updateReason(index, "title", value)}
                  value={reason.title}
                />
                <EditorField
                  label={`Reason ${index + 1} description`}
                  onChange={(value) => updateReason(index, "description", value)}
                  value={reason.description}
                  multiline
                />
                <Button
                  disabled={content.about.reasons.length <= 1}
                  onClick={() => removeFeature("about", index)}
                  type="button"
                  variant="outline"
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              disabled={content.about.reasons.length >= 8}
              onClick={() => addFeature("about")}
              type="button"
              variant="outline"
            >
              Add reason
            </Button>
          </div>
        </EditorSection>

        <EditorSection
          title="Our Shop"
          number="06"
          description="Heading and introductory copy displayed above the shop product carousel."
          icon={ShoppingBag}
          sectionId="homepage-shop"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <EditorField
              label="Eyebrow"
              onChange={(value) => updateShop("eyebrow", value)}
              value={content.shop.eyebrow}
            />
            <EditorField
              label="Heading"
              onChange={(value) => updateShop("title", value)}
              value={content.shop.title}
            />
            <EditorField
              label="Description"
              onChange={(value) => updateShop("description", value)}
              value={content.shop.description}
              multiline
            />
          </div>
        </EditorSection>

        <div className="sticky bottom-4 z-10 flex items-center justify-end rounded-2xl border border-[#e6ebe5] bg-white/95 p-3 shadow-lg backdrop-blur">
          <span className="mr-auto hidden pl-2 text-xs text-[#758078] sm:block">
            Save changes to update the live homepage
          </span>
          <Button
            className="min-w-44 rounded-xl"
            disabled={isSaving || uploadingImage !== null}
            type="submit"
          >
            <Save aria-hidden="true" />
            {isSaving ? "Saving changes..." : "Save homepage content"}
          </Button>
          {uploadingImage !== null && (
            <span className="sr-only" role="status">
              <ImagePlus aria-hidden="true" /> Uploading image
            </span>
          )}
        </div>
        </div>
      </form>
    </div>
  )
}
