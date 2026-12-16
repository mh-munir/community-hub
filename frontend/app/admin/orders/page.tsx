"use client"

import { useState } from "react"
import { Check, RefreshCw, ShieldCheck, X } from "lucide-react"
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
  approveAdminOrder,
  getPendingAdminOrders,
  rejectAdminOrder,
  type AdminPurchaseOrder,
} from "@/lib/commerce-api"

function formatTaka(amount: string) {
  return `৳${Number(amount).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function AdminOrdersPage() {
  const [token, setToken] = useState("")
  const [orders, setOrders] = useState<AdminPurchaseOrder[]>([])
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [workingOrderId, setWorkingOrderId] = useState<number | null>(null)

  async function loadOrders() {
    setErrorMessage(null)
    setNotice(null)
    if (!token.trim()) {
      setErrorMessage("Enter the admin review token configured on the backend.")
      return
    }
    setIsLoading(true)
    try {
      setOrders(await getPendingAdminOrders(token.trim()))
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load pending orders.",
      )
    } finally {
      setIsLoading(false)
    }
  }

  async function approve(orderId: number) {
    setErrorMessage(null)
    setNotice(null)
    setWorkingOrderId(orderId)
    try {
      await approveAdminOrder(token.trim(), orderId)
      setOrders((current) => current.filter((order) => order.id !== orderId))
      setNotice(`Order #${orderId} approved and referral rewards credited.`)
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to approve the order.",
      )
    } finally {
      setWorkingOrderId(null)
    }
  }

  async function reject(orderId: number) {
    const reason = rejectReasons[orderId]?.trim() ?? ""
    if (reason.length < 3) {
      setErrorMessage("Enter a rejection reason of at least 3 characters.")
      return
    }
    setErrorMessage(null)
    setNotice(null)
    setWorkingOrderId(orderId)
    try {
      await rejectAdminOrder(token.trim(), orderId, reason)
      setOrders((current) => current.filter((order) => order.id !== orderId))
      setNotice(`Order #${orderId} rejected.`)
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to reject the order.",
      )
    } finally {
      setWorkingOrderId(null)
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f8f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <p className="text-sm font-semibold text-[#EA6925]">Administration</p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl">
            Order review
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
            Verify the payment in your bKash or Nagad account before approving.
            Approval credits the fixed rewards to eligible uplines.
          </p>
        </div>

        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="px-5 pt-5 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2c3b30]">
              <ShieldCheck aria-hidden="true" className="size-5 text-[#EA6925]" />
              Secure admin access
            </CardTitle>
            <CardDescription>
              The token is sent to the backend for this session and is not saved
              in browser storage.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 px-5 pb-5 sm:flex-row sm:px-6">
            <Input
              autoComplete="off"
              onChange={(event) => setToken(event.target.value)}
              placeholder="Admin review token"
              type="password"
              value={token}
            />
            <Button disabled={isLoading} onClick={loadOrders} type="button">
              <RefreshCw aria-hidden="true" />
              {isLoading ? "Loading..." : "Load pending orders"}
            </Button>
          </CardContent>
        </Card>

        {errorMessage && (
          <p
            aria-live="polite"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
        {notice && (
          <p
            aria-live="polite"
            className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
            role="status"
          >
            {notice}
          </p>
        )}

        <div className="mt-5 space-y-4">
          {orders.map((order) => (
            <Card
              className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]"
              key={order.id}
            >
              <CardContent className="grid gap-5 p-5 lg:grid-cols-[1fr_auto] sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-lg font-bold text-[#2c3b30]">
                      Order #{order.id}
                    </h2>
                    <span className="rounded-full bg-[#f3f6f1] px-2.5 py-1 text-xs font-semibold capitalize text-[#526056]">
                      {order.order_type}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#35433a]">
                    {order.full_name} · {order.member_id} · {order.phone}
                  </p>
                  <p className="mt-1 text-sm text-[#667269]">
                    {order.payment_method.toUpperCase()} TrxID:{" "}
                    <span className="font-mono font-semibold">
                      {order.transaction_id}
                    </span>
                  </p>
                  <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-[#667269]">
                    {order.items.map((item, index) => (
                      <li key={`${item.name}-${index}`}>
                        {item.name} × {item.quantity} (
                        {formatTaka(item.unit_price)})
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-base font-bold text-[#EA6925]">
                    Total {formatTaka(order.total_amount)}
                  </p>
                  <label className="mt-4 block max-w-xl space-y-2 text-xs font-semibold text-[#526056]">
                    Rejection reason
                    <Input
                      maxLength={300}
                      onChange={(event) =>
                        setRejectReasons((current) => ({
                          ...current,
                          [order.id]: event.target.value,
                        }))
                      }
                      placeholder="Required only when rejecting"
                      value={rejectReasons[order.id] ?? ""}
                    />
                  </label>
                </div>
                <div className="flex gap-2 lg:flex-col lg:items-stretch">
                  <Button
                    disabled={workingOrderId !== null}
                    onClick={() => void approve(order.id)}
                    type="button"
                  >
                    <Check aria-hidden="true" />
                    {workingOrderId === order.id ? "Working..." : "Approve"}
                  </Button>
                  <Button
                    disabled={workingOrderId !== null}
                    onClick={() => void reject(order.id)}
                    type="button"
                    variant="outline"
                  >
                    <X aria-hidden="true" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {!isLoading && orders.length === 0 && (
            <p className="rounded-xl border border-[#e7ece6] bg-white px-4 py-6 text-center text-sm text-[#758078]">
              No pending orders loaded.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
