import Link from "next/link"
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  Heart,
  Sparkles,
  UsersRound,
  UserRound,
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function HeroSection() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_80%_15%,rgba(220,252,231,0.8),transparent_35%),linear-gradient(180deg,#ffffff,#f8fcf8)]"
      id="home"
    >
      <div className="pointer-events-none absolute -top-32 -right-32 -z-10 size-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 -left-40 -z-10 size-96 rounded-full bg-amber-200/20 blur-3xl" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <Badge className="mb-6 gap-2 rounded-full border border-primary/15 bg-white px-4 py-2 text-sm font-medium text-primary shadow-sm">
            <Sparkles aria-hidden="true" className="size-4" />
            Welcome to Community Hub
          </Badge>
          <h1 className="font-heading text-5xl font-extrabold leading-[1.1] tracking-tight text-[#272323] sm:text-6xl xl:text-[64px]">
            <span className="block">Building a Brighter</span>
            <span className="block text-primary">Future, Together.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            A place to connect, exchange ideas, and take positive steps forward
            with a community.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="default">
              <Link href="#activation-plan">
                Join Our Community
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-3" aria-hidden="true">
              <Avatar className="border-2 border-white bg-[#e6f5e8] ring-2 ring-white">
                <AvatarFallback className="bg-[#e6f5e8] text-[#288343]">
                  <UserRound className="size-4" />
                </AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white bg-[#fff3df] ring-2 ring-white">
                <AvatarFallback className="bg-[#fff3df] text-[#b77b1a]">
                  <UserRound className="size-4" />
                </AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white bg-[#e8f2fb] ring-2 ring-white">
                <AvatarFallback className="bg-[#e8f2fb] text-[#4380ab]">
                  <UserRound className="size-4" />
                </AvatarFallback>
              </Avatar>
            </div>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              A welcoming space to learn, connect, and share ideas.
            </p>
          </div>
        </div>

        <div
          aria-label="Illustration of people connecting and growing together"
          className="relative mx-auto aspect-square w-full max-w-135"
          role="img"
        >
          <div className="absolute inset-[8%] rounded-full bg-linear-to-br from-[#e7f6e8] via-white to-[#edf8e9] shadow-[inset_0_0_0_1px_rgba(53,168,82,0.1)]" />
          <div className="absolute inset-[16%] rounded-full border border-primary/10" />
          <div className="absolute inset-[25%] rounded-full border border-dashed border-primary/20" />
          <div className="absolute top-[12%] right-[17%] size-16 rounded-full bg-linear-to-br from-amber-200 to-amber-400 shadow-lg shadow-amber-200/50" />
          <div className="absolute bottom-[18%] left-[12%] size-5 rounded-full bg-[#81c784]" />
          <div className="absolute top-[34%] right-[8%] size-3 rounded-full bg-[#67b7c8]" />
          <div className="absolute bottom-[24%] right-[13%] size-4 rounded-full bg-amber-400" />

          <div className="absolute top-1/2 left-1/2 flex size-[42%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-[42%] border border-white/80 bg-white/80 shadow-2xl shadow-green-900/10 backdrop-blur">
            <div className="grid size-24 place-items-center rounded-full bg-linear-to-br from-[#e3f5e5] to-[#f8f8dc] text-primary sm:size-28">
              <UsersRound aria-hidden="true" className="size-12 sm:size-14" strokeWidth={1.5} />
            </div>
            <p className="mt-4 text-center text-xs font-medium text-muted-foreground sm:text-sm">
              People first
            </p>
            <p className="mt-1 text-center font-heading text-base font-bold text-[#276d3b] sm:text-lg">
              Better, together
            </p>
          </div>

          <Card className="absolute top-[17%] left-[1%] flex-row items-center gap-3 rounded-2xl border-white/80 bg-white/95 p-3 shadow-xl shadow-green-900/10 sm:p-4">
            <span className="grid size-10 place-items-center rounded-xl bg-[#eaf7eb] text-primary">
              <Heart aria-hidden="true" className="size-5" />
            </span>
            <span className="text-sm font-semibold text-foreground">
              A supportive community
            </span>
          </Card>

          <Card className="absolute right-[1%] bottom-[15%] flex-row items-center gap-3 rounded-2xl border-white/80 bg-white/95 p-3 shadow-xl shadow-green-900/10 sm:p-4">
            <span className="grid size-10 place-items-center rounded-xl bg-[#fff5e3] text-[#b77b1a]">
              <ArrowDownRight aria-hidden="true" className="size-5 -rotate-45" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-foreground">
                Shared progress
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                One step at a time
              </span>
            </span>
          </Card>

          <div className="absolute top-[6%] left-[48%] grid size-9 place-items-center rounded-full bg-white text-amber-500 shadow-md">
            <Sparkles aria-hidden="true" className="size-4" />
          </div>
          <div className="absolute bottom-[10%] left-[48%] grid size-8 place-items-center rounded-full bg-white text-primary shadow-md">
            <Check aria-hidden="true" className="size-4" />
          </div>
        </div>
      </div>
    </section>
  )
}
