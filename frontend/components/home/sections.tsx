import type { ReactNode } from "react"
import Image from "next/image"
import {
  ArrowRight,
  Compass,
  Gift,
  Globe2,
  Headphones,
  HeartHandshake,
  Info,
  Lightbulb,
  LifeBuoy,
  LockKeyhole,
  ShieldCheck,
  Sprout,
  Target,
  UsersRound,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { SectionAnchor } from "@/components/layout/section-anchor"
import {
  resolveHomepageAsset,
  type HomepageFeature,
  type ManagedProduct,
} from "@/lib/site-content"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string
  title: ReactNode
  description?: string
  centered?: boolean
}) {
  return (
    <div className={centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="font-heading text-base font-bold text-secondary-foreground sm:text-lg">
        {eyebrow}
      </p>
      <h2 className="mt-4 font-heading text-3xl font-bold leading-tight tracking-tight text-[#202c24] sm:text-4xl lg:text-[42px]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
          {description}
        </p>
      )}
    </div>
  )
}
const featureIcons: Record<HomepageFeature["icon"], LucideIcon> = {
  sprout: Sprout,
  users: UsersRound,
  support: LifeBuoy,
  compass: Compass,
  lock: LockKeyhole,
  globe: Globe2,
  target: Target,
  heart: HeartHandshake,
  lightbulb: Lightbulb,
}

export function BenefitsSection({
  content,
}: {
  content: {
    eyebrow: string
    title: string
    description: string
    items: HomepageFeature[]
  }
}) {
  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          centered
          description={content.description}
          eyebrow={content.eyebrow}
          title={content.title}
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {content.items.map(({ icon, title, description }, index) => {
            const Icon = featureIcons[icon]
            return (
              <Card
                className="group rounded-none border-border/70 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none"
                key={`${title}-${index}`}
              >
                <CardHeader className="gap-4">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#FFF1E8] text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <Icon aria-hidden="true" className="size-8" />
                  </span>
                  <CardTitle className="text-lg font-semibold text-[#26372a]">
                    {title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
export function AboutSection({
  content,
}: {
  content: {
    eyebrow: string
    title: string
    description: string
    button_label: string
    reasons: HomepageFeature[]
  }
}) {
  return (
    <section className="bg-[#FFF9F5] py-14 sm:py-20 lg:py-24" id="about">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_0.85fr_1fr] lg:gap-10 lg:px-8">
        <div>
          <SectionHeading
            description={content.description}
            eyebrow={content.eyebrow}
            title={content.title}
          />
          <Button asChild className="mt-7" variant="outline">
            <SectionAnchor href="#how-it-works">
              {content.button_label}
              <ArrowRight aria-hidden="true" />
            </SectionAnchor>
          </Button>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center"
        >
          <div className="absolute inset-4 rounded-[35%] bg-linear-to-br from-[#FFE8D9] via-white to-[#fff3d8] shadow-inner" />
          <div className="absolute inset-12 rounded-full border border-dashed border-primary/20" />
          <div className="relative grid size-40 place-items-center rounded-full border border-white bg-white/90 text-primary shadow-xl shadow-orange-900/10 sm:size-48">
            <HeartHandshake className="size-20" strokeWidth={1.35} />
          </div>
          <span className="absolute top-[15%] right-[19%] grid size-12 place-items-center rounded-2xl bg-white text-amber-500 shadow-lg">
            <Lightbulb className="size-6" />
          </span>
          <span className="absolute bottom-[17%] left-[14%] grid size-11 place-items-center rounded-2xl bg-white text-primary shadow-lg">
            <UsersRound className="size-5" />
          </span>
        </div>

        <div className="space-y-6">
          {content.reasons.map(({ icon, title, description }, index) => {
            const Icon = featureIcons[icon]
            return (
              <div className="flex gap-4" key={`${title}-${index}`}>
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-border/70">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="font-heading text-base font-semibold text-[#26372a]">
                    {title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
const stepIcons: LucideIcon[] = [UsersRound, HeartHandshake, Globe2, Target]

export function HowItWorksSection({
  content,
}: {
  content: {
    eyebrow: string
    title: string
    description: string
    steps: Array<{ title: string; description: string }>
  }
}) {
  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24" id="how-it-works">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          centered
          description={content.description}
          eyebrow={content.eyebrow}
          title={content.title}
        />
        <div className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-primary/20 lg:block" />
          {content.steps.map(({ title, description }, index) => {
            const Icon = stepIcons[index % stepIcons.length] ?? Target
            return (
              <div className="relative flex flex-col items-center text-center" key={`${title}-${index}`}>
                <span className="relative z-10 grid size-14 place-items-center rounded-full border-4 border-white bg-[#FFF1E8] text-primary shadow-sm ring-1 ring-primary/15">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <span className="mt-5 text-xs font-bold tracking-[0.18em] text-primary">
                  STEP {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-heading text-lg font-semibold text-[#26372a]">
                  {title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const activationHighlightIcons: LucideIcon[] = [ShieldCheck, Zap, Headphones]

export function ActivationPlanSection({
  content,
  products,
}: {
  content: {
    eyebrow: string
    title_lead: string
    title_highlight: string
    description: string
    highlights: string[]
    price_label: string
    price: string
    note: string
    product_badge: string
    product_button: string
  }
  products: ManagedProduct[]
}) {
  return (
    <section
      className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#FFF8F3_55%,#FFF6F0_100%)] py-14 sm:py-20"
      id="activation-plan"
    >
      <div className="pointer-events-none absolute -top-32 left-[28%] -z-10 size-80 rounded-full bg-orange-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-36 bottom-0 -z-10 size-96 rounded-full bg-orange-100/70 blur-3xl" />
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8 lg:px-8">
        <div className="relative z-10">
          <p className="inline-flex items-center gap-2 font-heading text-base font-bold text-secondary-foreground sm:text-lg">
            <Zap aria-hidden="true" className="size-4 fill-current" />
            {content.eyebrow}
          </p>
          <h2 className="mt-5 font-heading text-3xl font-extrabold leading-[1.05] tracking-tight text-[#202c38] sm:text-5xl">
            {content.title_lead}
            <span className="block text-primary">{content.title_highlight}</span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-[#344054] sm:text-base">
            {content.description}
          </p>

          <ul className="mt-5 space-y-2" aria-label="Activation plan highlights">
            {content.highlights.map((label, index) => {
              const Icon =
                activationHighlightIcons[index % activationHighlightIcons.length] ??
                ShieldCheck
              return (
                <li className="flex items-center gap-3" key={`${label}-${index}`}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-orange-100 text-orange-700">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="text-sm font-medium text-[#344054]">
                    {label}
                  </span>
                </li>
              )
            })}
          </ul>

          <Card className="mt-4 overflow-hidden rounded-none border-orange-100 bg-linear-to-br from-orange-100 via-orange-50 to-white py-0 shadow-sm">
            <CardContent className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <div>
                <p className="text-sm font-semibold text-[#344054]">
                  {content.price_label}
                </p>
                <p className="mt-1 font-heading text-4xl font-extrabold leading-none text-orange-700 sm:text-5xl">
                  ৳ {Number(content.price).toLocaleString("en-BD", { maximumFractionDigits: 2 })}
                </p>
              </div>
              <span className="grid size-18 shrink-0 place-items-center rounded-full bg-white/80 text-orange-600 shadow-sm sm:size-20">
                <Gift aria-hidden="true" className="size-10 sm:size-12" />
              </span>
            </CardContent>
          </Card>

          <div className="mt-4 flex gap-3 rounded-none border border-orange-100 bg-white/80 p-4">
            <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-orange-700" />
            <p className="text-xs leading-5 text-[#344054]">
              {content.note}
            </p>
          </div>
        </div>

        <ul className="space-y-3" aria-label="Activation plan products">
          {products.length === 0 ? (
            <li className="border border-dashed border-orange-200 bg-white/80 px-5 py-10 text-center text-sm text-[#667085]">
              No activation products are available right now.
            </li>
          ) : products.map((product) => (
            <li key={product.id}>
              <Card className="rounded-none border border-orange-100/80 bg-white/95 py-0">
                <CardContent className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-3 sm:flex sm:gap-4 sm:p-5">
                  <Image
                    alt={product.name}
                    className="size-20 shrink-0 rounded-none object-cover sm:size-24"
                    height={96}
                    sizes="96px"
                    src={resolveHomepageAsset(product.image_url)}
                    width={96}
                    unoptimized
                  />
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                      {content.product_badge}
                    </p>
                    <CardTitle className="mt-2 font-heading text-lg font-bold text-[#26372a]">
                      {product.name}
                    </CardTitle>
                    {product.description && (
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">
                        {product.description}
                      </p>
                    )}
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-4 border-t border-border/70 pt-3 sm:col-span-1 sm:ml-2 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="text-xs text-muted-foreground">Price</p>
                      <p className="font-heading text-xl font-bold text-orange-700">
                        ৳ {product.effective_price}
                      </p>
                    </div>
                    <Button
                      className="h-8 rounded-full border-orange-300 px-4 text-xs text-orange-700"
                      disabled
                      size="sm"
                      variant="outline"
                    >
                      {content.product_button}
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
