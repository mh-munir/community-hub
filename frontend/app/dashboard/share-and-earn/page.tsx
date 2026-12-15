import Link from "next/link"
import { ArrowLeft, Share2 } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function ShareAndEarnPage() {
  return (
    <section aria-labelledby="share-and-earn-title">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#43824e]">Community Hub</p>
        <h1
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
          id="share-and-earn-title"
        >
          Share and Earn
        </h1>
      </div>

      <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
        <CardHeader className="flex flex-row items-center gap-3 px-5 pt-5 sm:px-6">
          <span className="grid size-11 place-items-center rounded-xl bg-[#eaf6ed] text-[#278344]">
            <Share2 aria-hidden="true" className="size-5" />
          </span>
          <CardTitle className="text-lg font-bold text-[#2c3b30]">
            Share and Earn
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 sm:px-6">
          <p className="text-sm leading-6 text-[#758078]">
            This page is ready for the details you want to add.
          </p>
          <Link
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#278344] hover:text-[#1f6935]"
            href="/dashboard"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to overview
          </Link>
        </CardContent>
      </Card>
    </section>
  )
}
