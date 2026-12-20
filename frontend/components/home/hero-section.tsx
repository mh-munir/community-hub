"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  Activity,
  Heart,
  Play,
  UsersRound,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { getPublicStats, type PublicStats } from "@/lib/commerce-api"
import {
  resolveHomepageAsset,
  type HomepageContent,
} from "@/lib/site-content"

export function HeroSection({
  content,
}: {
  content: HomepageContent["hero"]
}) {
  const [stats, setStats] = useState<PublicStats | null>(null)
  const [statsUnavailable, setStatsUnavailable] = useState(false)

  useEffect(() => {
    let active = true
    void getPublicStats()
      .then((result) => {
        if (active) setStats(result)
      })
      .catch((error: unknown) => {
        if (active) {
          setStatsUnavailable(true)
          console.error("Could not load community statistics.", error)
        }
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <section
      className="relative isolate overflow-hidden bg-[#fff9f4] py-10 sm:py-12 lg:py-14"
      id="home"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden size-full xl:block"
        preserveAspectRatio="none"
        viewBox="0 0 1600 760"
      >
        <defs>
          <linearGradient id="hero-orange-wave" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffad24" />
            <stop offset="100%" stopColor="#f04416" />
          </linearGradient>
          <linearGradient id="hero-soft-wave" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#fff8f2" />
            <stop offset="100%" stopColor="#ffddb8" />
          </linearGradient>
          <radialGradient id="hero-image-glow">
            <stop offset="0%" stopColor="#ffdcb7" stopOpacity=".85" />
            <stop offset="75%" stopColor="#ffe8d2" stopOpacity=".45" />
            <stop offset="100%" stopColor="#fff9f4" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-orb">
            <stop offset="0%" stopColor="#ffd948" />
            <stop offset="100%" stopColor="#ff8700" />
          </radialGradient>
          <pattern
            height="19"
            id="hero-dot-pattern"
            patternUnits="userSpaceOnUse"
            width="19"
          >
            <circle cx="3" cy="3" fill="#f28a53" r="2" />
          </pattern>
        </defs>
        <path
          d="M0 0h390c-48 54-107 71-181 59C117 47 64 80 0 145Z"
          fill="url(#hero-soft-wave)"
          opacity=".9"
        />
        <path
          d="M0 0h320c-33 38-84 56-149 46C106 37 53 73 0 119Z"
          fill="url(#hero-orange-wave)"
        />
        <ellipse
          cx="1180"
          cy="340"
          fill="url(#hero-image-glow)"
          rx="420"
          ry="320"
        />
        <ellipse
          cx="850"
          cy="165"
          fill="url(#hero-dot-pattern)"
          opacity=".16"
          rx="260"
          ry="112"
        />
        <ellipse
          cx="1450"
          cy="160"
          fill="url(#hero-dot-pattern)"
          opacity=".62"
          rx="95"
          ry="72"
        />
        <ellipse
          cx="700"
          cy="665"
          fill="url(#hero-dot-pattern)"
          opacity=".38"
          rx="130"
          ry="55"
        />
        <path
          d="M0 653c151-72 250-5 379 37 165 54 278-29 418-72 151-46 260 27 398 62 159 40 280-13 405-87v167H0Z"
          fill="url(#hero-soft-wave)"
        />
        <path
          d="M970 760c138-81 278-27 400-77 99-41 153-103 230-131v208Z"
          fill="#ffd9ad"
          opacity=".9"
        />
        <path
          d="M1092 760c126-58 246-27 356-87 63-34 108-76 152-93v180Z"
          fill="url(#hero-orange-wave)"
        />
        <circle cx="795" cy="102" fill="url(#hero-orb)" r="9" />
        <circle cx="790" cy="368" fill="url(#hero-orb)" r="8" />
        <circle cx="1530" cy="286" fill="#ffc34c" opacity=".8" r="26" />
        <circle cx="870" cy="584" fill="#ffb238" opacity=".75" r="6" />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden xl:hidden"
      >
        <div className="absolute -left-10 -top-12 h-32 w-[76%] rounded-br-[100%] bg-linear-to-br from-orange-500 to-amber-300 opacity-90" />
        <div className="absolute left-3 top-3 h-16 w-36 bg-[radial-gradient(circle,_#f28a53_1.5px,_transparent_1.6px)] bg-size-5 opacity-60" />
        <div className="absolute right-3 top-5 h-16 w-20 bg-[radial-gradient(circle,_#f28a53_1.5px,_transparent_1.6px)] bg-size-5 opacity-55" />
        <div className="absolute left-1/2 top-[28%] size-[min(80vw,460px)] -translate-x-1/2 rounded-full bg-[#ffe4c8] opacity-45 blur-3xl" />
        <div className="absolute -bottom-24 -left-[12%] h-48 w-[124%] rounded-[50%] bg-[#ffefdf]" />
        <div className="absolute -bottom-16 -right-12 h-32 w-[62%] rounded-tl-[100%] bg-linear-to-br from-amber-300 to-orange-500" />
        <div className="absolute -bottom-12 -right-12 h-24 w-[55%] rounded-tl-[100%] bg-[#ffd6a8] opacity-80" />
      </div>
      <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-8 px-4 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-6 md:px-6 lg:grid-cols-2 lg:gap-8 lg:pl-8 lg:pr-0 xl:gap-10 xl:pl-[max(2rem,calc((100%_-_80rem)_/_2_+_2rem))]">
        <div className="order-1 mx-auto w-full max-w-[680px] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 md:mx-0">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[#FFF0DF] text-primary shadow-sm">
              <UsersRound aria-hidden="true" className="size-9" strokeWidth={1.8} />
            </span>
            <span className="inline-flex items-center gap-3 rounded-full bg-[#FFF0DF] px-4 py-3 font-heading text-sm font-bold text-[#e9510c] sm:text-base">
              {content.badge}
              <span aria-hidden="true" className="size-2.5 rounded-full bg-emerald-500" />
            </span>
          </div>
          <div className="relative mx-auto mb-4 aspect-7/5 w-full max-w-[460px] md:hidden">
            <div className="relative size-full motion-safe:animate-[community-hero-float_7s_ease-in-out_infinite]">
              <Image
                alt={content.image_alt}
                className="object-contain drop-shadow-[0_22px_26px_rgba(41,32,28,0.16)]"
                fill
                loading="eager"
                unoptimized
                sizes="(min-width: 640px) 460px, calc(100vw - 2rem)"
                src={resolveHomepageAsset(content.image_url)}
              />
            </div>
          </div>
          <h1 className="font-heading text-[40px] font-extrabold leading-[1.08] tracking-tight text-[#1f2c4a] sm:text-5xl md:text-4xl lg:text-5xl xl:text-6xl 2xl:text-[64px]">
            <span className="block">{content.title_lead}</span>
            <span className="relative block w-fit pb-2 text-transparent bg-linear-to-r from-[#ffad24] via-[#ff751a] to-[#f04416] bg-clip-text">
              {content.title_highlight}
              <span
                aria-hidden="true"
                className="absolute -bottom-2 left-[70%] h-1.5 w-28 -rotate-6 rounded-full bg-amber-400"
              />
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-sm font-medium leading-6 text-[#586681] sm:text-lg sm:leading-7">
            {content.tagline}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button
              asChild
              className="h-12 rounded-none bg-linear-to-r from-[#ffad24] via-[#ff7b18] to-[#f04416] px-6 font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-12px_rgba(240,68,22,0.7)]"
              size="default"
            >
              <Link href="#activation-plan">
                {content.primary_button}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              className="h-12 gap-2 rounded-full px-2 pr-4 text-[#1f2c4a] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              variant="ghost"
            >
              <Link href="#about">
                <span className="grid size-10 place-items-center rounded-full bg-white shadow-md">
                  <Play aria-hidden="true" className="size-4 fill-current" />
                </span>
                {content.secondary_button}
              </Link>
            </Button>
          </div>
          <div aria-live="polite" className="mt-8 w-full max-w-xl">
            <div className="relative grid grid-cols-3">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-2 left-[28%] w-px bg-[#f0dfd3]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-2 left-[62%] w-px bg-[#f0dfd3]"
              />
              {[
                {
                  label: content.stats_labels[0],
                  value: stats?.total_users,
                  icon: UsersRound,
                  iconClass: "text-[#f97316]",
                  markerClass: "bg-[#f59e0b]",
                },
                {
                  label: content.stats_labels[1],
                  value: stats?.active_users,
                  icon: Activity,
                  iconClass: "text-[#16a34a]",
                  markerClass: "bg-[#34d399]",
                },
                {
                  label: content.stats_labels[2],
                  value: stats?.total_chp_members,
                  icon: Heart,
                  iconClass: "text-[#8b45d6]",
                  markerClass: "bg-[#fb7185]",
                },
              ].map(({ label, value, icon: Icon, iconClass, markerClass }, index) => (
                <div
                  className={`flex min-w-0 flex-col items-start py-2 text-left ${
                    index === 0 ? "pr-2 sm:pr-4" : "pl-2 pr-2 sm:pl-4 sm:pr-4"
                  }`}
                  key={label}
                >
                  <span className={`grid size-12 place-items-center rounded-full border border-current/25 bg-transparent sm:size-14 ${iconClass}`}>
                    <Icon aria-hidden="true" className="size-6 sm:size-7" strokeWidth={1.8} />
                  </span>
                  <span className="mt-1 block max-w-full truncate font-heading text-4xl font-extrabold leading-none tracking-tight text-[#1f2c4a] sm:text-5xl">
                    {typeof value === "number"
                      ? value.toLocaleString("en-BD")
                      : statsUnavailable
                        ? "Unavailable"
                        : "Loading"}
                  </span>
                  <span className="mt-1 inline-flex max-w-full items-center gap-1 text-[10px] font-semibold leading-none text-[#586681] sm:text-xs">
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${markerClass}`}
                    />
                    <span className="truncate">{label}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="relative order-2 mx-auto hidden w-full max-w-[720px] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-8 motion-safe:duration-1000 md:block md:mx-0 md:max-w-none">
          <div className="hero-image-enlarged relative md:-ml-[5%] md:w-[105%] xl:-ml-[10%] xl:w-[110%] 2xl:-ml-[20%] 2xl:w-[120%]">
            <div className="relative aspect-7/5 w-full motion-safe:animate-[community-hero-float_7s_ease-in-out_infinite]">
              <Image
                alt={content.image_alt}
                className="object-contain drop-shadow-[0_22px_26px_rgba(41,32,28,0.16)]"
                fill
                loading="eager"
                unoptimized
                sizes="(min-width: 1280px) calc(50vw - 52px), (min-width: 1024px) calc(50vw - 40px), (min-width: 768px) calc(50vw - 44px), (min-width: 640px) calc(100vw - 3rem), calc(100vw - 2rem)"
                src={resolveHomepageAsset(content.image_url)}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden md:block"
              >
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
