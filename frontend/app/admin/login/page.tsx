import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { AdminLoginForm } from "@/components/admin/admin-login-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f5] px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          aria-label="Community Hub home"
          className="mb-8 inline-flex"
          href="/"
        >
          <Image
            alt="Community Hub"
            className="h-auto w-36"
            height={887}
            priority
            src="/community-hub-logo.png"
            width={1774}
          />
        </Link>
        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]">
          <CardHeader className="border-b border-[#edf0ec] px-6 py-6">
            <div className="mb-3 grid size-11 place-items-center bg-[#FFF1E8] text-primary">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </div>
            <CardTitle className="font-heading text-2xl font-bold text-[#26392b]">
              Administrator sign in
            </CardTitle>
            <p className="text-sm leading-6 text-[#758078]">
              Use your assigned admin email and password to continue.
            </p>
          </CardHeader>
          <CardContent className="px-6 py-6">
            <AdminLoginForm />
          </CardContent>
        </Card>
        <Link
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#667269] hover:text-primary"
          href="/"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Community Hub
        </Link>
      </div>
    </main>
  )
}
