import type { ReactNode } from "react"
import Link from "next/link"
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
import { registrationProducts } from "@/components/home/shop-products"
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
const benefits: {
  icon: LucideIcon
  title: string
  description: string
}[] = [
  {
    icon: Sprout,
    title: "Room to Grow",
    description:
      "Explore ways to learn, contribute, and grow through a shared community.",
  },
  {
    icon: UsersRound,
    title: "Strong Community",
    description:
      "Connect with people who share ideas and encourage one another.",
  },
  {
    icon: LifeBuoy,
    title: "Peer Support",
    description:
      "Share knowledge and encourage one another through shared learning.",
  },
  {
    icon: Compass,
    title: "Flexible Growth",
    description:
      "Find a pace for participation that feels right for your goals.",
  },
]

export function BenefitsSection() {
  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          centered
          description="A place to connect, learn, and take meaningful steps forward—together."
          eyebrow="Built around people"
          title="A community for your next chapter."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, description }) => (
            <Card
              className="group border-border/70 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none"
              key={title}
            >
              <CardHeader className="gap-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#e9f6eb] text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon aria-hidden="true" className="size-6" />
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
          ))}
        </div>
      </div>
    </section>
  )
}
const reasons = [
  {
    icon: LockKeyhole,
    title: "A welcoming place",
    description:
      "Find a community space designed around connection, shared learning, and positive initiatives.",
  },
  {
    icon: Globe2,
    title: "Broader perspectives",
    description:
      "Share ideas with people from different backgrounds and learn from one another.",
  },
  {
    icon: Target,
    title: "Growth at your pace",
    description:
      "Set personal goals and take steady steps supported by community and learning.",
  },
]

export function AboutSection() {
  return (
    <section className="bg-[#f7fbf7] py-14 sm:py-20 lg:py-24" id="about">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_0.85fr_1fr] lg:gap-10 lg:px-8">
        <div>
          <SectionHeading
            description="Community Hub brings people, ideas, and positive initiatives together. We believe progress is stronger when people learn and move forward together."
            eyebrow="Why choose us?"
            title="Your Growth, Our Priority."
          />
          <Button asChild className="mt-7" variant="outline">
            <Link href="#how-it-works">
              Learn More
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center"
        >
          <div className="absolute inset-4 rounded-[35%] bg-linear-to-br from-[#ddf3e0] via-white to-[#fff3d8] shadow-inner" />
          <div className="absolute inset-12 rounded-full border border-dashed border-primary/20" />
          <div className="relative grid size-40 place-items-center rounded-full border border-white bg-white/90 text-primary shadow-xl shadow-green-900/10 sm:size-48">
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
          {reasons.map(({ icon: Icon, title, description }) => (
            <div className="flex gap-4" key={title}>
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
          ))}
        </div>
      </div>
    </section>
  )
}

const steps = [
  {
    number: "01",
    icon: UsersRound,
    title: "Create Your Account",
    description: "Start by joining the community when registration is available.",
  },
  {
    number: "02",
    icon: HeartHandshake,
    title: "Share the Opportunity",
    description: "Share what you learn and invite others to explore the community.",
  },
  {
    number: "03",
    icon: Globe2,
    title: "Grow Your Network",
    description: "Build genuine connections through collaboration and shared ideas.",
  },
  {
    number: "04",
    icon: Target,
    title: "Achieve Your Goals",
    description: "Keep learning and take progress one thoughtful step at a time.",
  },
]

export function HowItWorksSection() {
  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24" id="how-it-works">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          centered
          description="A simple path for building connections and making steady progress."
          eyebrow="How it works"
          title="Small steps. Shared progress."
        />
        <div className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-primary/20 lg:block" />
          {steps.map(({ number, icon: Icon, title, description }) => (
            <div className="relative flex flex-col items-center text-center" key={number}>
              <span className="relative z-10 grid size-14 place-items-center rounded-full border-4 border-white bg-[#e9f6eb] text-primary shadow-sm ring-1 ring-primary/15">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <span className="mt-5 text-xs font-bold tracking-[0.18em] text-primary">
                STEP {number}
              </span>
              <h3 className="mt-2 font-heading text-lg font-semibold text-[#26372a]">
                {title}
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const activationHighlights: {
  icon: LucideIcon
  label: string
}[] = [
  { icon: ShieldCheck, label: "Plan Overview" },
  { icon: Zap, label: "Easy Activation Process" },
  { icon: Headphones, label: "24/7 Support" },
]

export function ActivationPlanSection() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#f4fcf6_55%,#effbf2_100%)] py-14 sm:py-20"
      id="activation-plan"
    >
      <div className="pointer-events-none absolute -top-32 left-[28%] -z-10 size-80 rounded-full bg-emerald-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-36 bottom-0 -z-10 size-96 rounded-full bg-green-100/70 blur-3xl" />
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8 lg:px-8">
        <div className="relative z-10">
          <p className="inline-flex items-center gap-2 font-heading text-base font-bold text-secondary-foreground sm:text-lg">
            <Zap aria-hidden="true" className="size-4 fill-current" />
            Activation Plan
          </p>
          <h2 className="mt-5 font-heading text-3xl font-extrabold leading-[1.05] tracking-tight text-[#202c38] sm:text-5xl">
            Our Activation
            <span className="block text-primary">Plan</span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-[#344054] sm:text-base">
            Review the activation plan details and pricing.
          </p>

          <ul className="mt-5 space-y-2" aria-label="Activation plan highlights">
            {activationHighlights.map(({ icon: Icon, label }) => (
              <li className="flex items-center gap-3" key={label}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-green-100 text-green-700">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="text-sm font-medium text-[#344054]">
                  {label}
                </span>
              </li>
            ))}
          </ul>

          <Card className="mt-4 overflow-hidden border-green-100 bg-linear-to-br from-green-100 via-emerald-50 to-white py-0 shadow-sm">
            <CardContent className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <div>
                <p className="text-sm font-semibold text-[#344054]">
                  Activation Price
                </p>
                <p className="mt-1 font-heading text-4xl font-extrabold leading-none text-green-700 sm:text-5xl">
                  ৳ 350
                </p>
              </div>
              <span className="grid size-18 shrink-0 place-items-center rounded-full bg-white/80 text-green-600 shadow-sm sm:size-20">
                <Gift aria-hidden="true" className="size-10 sm:size-12" />
              </span>
            </CardContent>
          </Card>

          <div className="mt-4 flex gap-3 rounded-2xl border border-green-100 bg-white/80 p-4">
            <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-green-700" />
            <p className="text-xs leading-5 text-[#344054]">
              Demo images and prices are for preview only. Activation is not
              connected yet.
            </p>
          </div>
        </div>

        <ul className="space-y-3" aria-label="Activation plan demo products">
          {registrationProducts.map(({ image, price }, index) => (
            <li key={image}>
              <Card className="border border-emerald-100/80 bg-white/95 py-0">
                <CardContent className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-3 sm:flex sm:gap-4 sm:p-5">
                  <Image
                    alt={`Demo product ${index + 1}`}
                    className="size-20 shrink-0 rounded-2xl object-cover sm:size-24"
                    height={96}
                    sizes="96px"
                    src={image}
                    width={96}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Demo Product
                    </p>
                    <CardTitle className="mt-2 font-heading text-lg font-bold text-[#26372a]">
                      Product {String(index + 1).padStart(2, "0")}
                    </CardTitle>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-4 border-t border-border/70 pt-3 sm:col-span-1 sm:ml-2 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="text-xs text-muted-foreground">Price</p>
                      <p className="font-heading text-xl font-bold text-green-700">
                        ৳ {price}
                      </p>
                    </div>
                    <Button
                      className="h-8 rounded-full border-green-300 px-4 text-xs text-green-700"
                      disabled
                      size="sm"
                      variant="outline"
                    >
                      View Details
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

const metricLabels = ["Active Members", "Countries", "Community Experience"]

export function StatisticsSection() {
  return (
    <section className="bg-[#f7fbf7] py-14 sm:py-20" aria-labelledby="community-stats">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-heading text-base font-bold text-secondary-foreground sm:text-lg">
            Community statistics
          </p>
          <h2
            className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#202c24] sm:text-4xl"
            id="community-stats"
          >
            Growing with intention.
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Live membership and activity data isn’t connected to this app yet.
            These metrics will appear when verified data is available.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {metricLabels.map((label) => (
            <Card className="border-border/70 bg-white text-center shadow-sm" key={label}>
              <CardContent className="py-7">
                <p className="font-heading text-3xl font-bold text-primary">—</p>
                <p className="mt-2 text-sm font-medium text-muted-foreground">
                  {label}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
