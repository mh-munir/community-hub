"use client"

import { useCallback, useEffect, useState } from "react"
import {
  Check,
  Clock3,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react"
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
} from "@/lib/admin-api"
import type { AdminPurchaseOrder } from "@/lib/commerce-api"

function formatTaka(amount: string) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return "Unavailable"
  return `৳${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Date unavailable"
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminPurchaseOrder[]>([])
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [workingOrderId, setWorkingOrderId] = useState<number | null>(null)

  const loadOrders = useCallback(async () => {
    setErrorMessage(null)
    setIsLoading(true)
    try {
      setOrders(await getPendingAdminOrders())
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load pending orders.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getPendingAdminOrders()
      .then((result) => {
        if (active) setOrders(result)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load pending orders.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function approve(orderId: number) {
    setErrorMessage(null)
    setNotice(null)
    setWorkingOrderId(orderId)
    try {
      await approveAdminOrder(orderId)
      setOrders((current) => current.filter((order) => order.id !== orderId))
      setNotice(`Order #${orderId} approved and eligible referral rewards credited.`)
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
      await rejectAdminOrder(orderId, reason)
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
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Payments</p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#26392b]">
            Pending order review
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
            Verify each bKash or Nagad transaction in the receiving account
            before approving an order.
          </p>
        </div>
        <Button
          disabled={isLoading}
          onClick={() => void loadOrders()}
          type="button"
          variant="outline"
        >
          <RefreshCw aria-hidden="true" className={isLoading ? "animate-spin" : ""} />
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </section>

      {errorMessage && (
        <p
          aria-live="polite"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      {notice && (
        <p
          aria-live="polite"
          className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          role="status"
        >
          {notice}
        </p>
      )}

      {isLoading && orders.length === 0 ? (
        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]">
          <CardContent className="flex items-center gap-3 p-6 text-sm text-[#758078]">
            <RefreshCw aria-hidden="true" className="size-4 animate-spin" />
            Loading pending orders...
          </CardContent>
        </Card>
      ) : orders.length === 0 ? (
        <Card className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]">
          <CardContent className="px-6 py-12 text-center">
            <span className="mx-auto grid size-12 place-items-center bg-[#f2f6f2] text-[#758078]">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-bold text-[#26392b]">
              No pending orders
            </h3>
            <p className="mt-1 text-sm text-[#758078]">
              New paid orders will appear here when members submit them.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card
              className="rounded-none border-0 bg-white py-0 shadow-sm ring-1 ring-[#e6ebe5]"
              key={order.id}
            >
              <CardHeader className="border-b border-[#edf0ec] px-5 py-4 sm:px-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <CardTitle className="font-heading text-lg font-bold text-[#26392b]">
                      Order #{order.id}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Submitted {formatDate(order.created_at)}
                    </CardDescription>
                  </div>
                  <span className="inline-flex w-fit items-center gap-2 border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold capitalize text-amber-800">
                    <Clock3 aria-hidden="true" className="size-3.5" />
                    {order.order_type.replace("_", " ")} · pending review
                  </span>
                </div>
              </CardHeader>
              <CardContent className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_300px] sm:p-6">
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="border border-[#edf0ec] p-3">
                      <p className="text-xs font-medium text-[#849087]">Member</p>
                      <p className="mt-1 text-sm font-semibold text-[#35433a]">
                        {order.full_name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#758078]">
                        {order.member_id} · {order.phone}
                      </p>
                    </div>
                    <div className="border border-[#edf0ec] p-3">
                      <p className="text-xs font-medium text-[#849087]">
                        Payment details
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#35433a]">
                        {order.payment_method.toUpperCase()} ·{" "}
                        {order.transaction_id}
                      </p>
                      <p className="mt-0.5 text-xs text-[#758078]">
                        Confirm this transaction with the receiving account.
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#849087]">
                      Order items
                    </p>
                    <ul className="mt-2 divide-y divide-[#edf0ec] border-y border-[#edf0ec]">
                      {order.items.map((item, index) => (
                        <li
                          className="flex justify-between gap-4 py-2.5 text-sm"
                          key={`${item.name}-${index}`}
                        >
                          <span className="text-[#526056]">
                            {item.name} <span className="text-[#849087]">× {item.quantity}</span>
                          </span>
                          <span className="shrink-0 font-semibold text-[#35433a]">
                            {formatTaka(
                              (
                                Number(item.unit_price) * item.quantity
                              ).toString(),
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 flex justify-between text-sm font-bold text-[#26392b]">
                      Order total
                      <span className="text-lg text-primary">
                        {formatTaka(order.total_amount)}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 border-t border-[#edf0ec] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                  <label className="space-y-2 text-xs font-semibold text-[#526056]">
                    Rejection reason
                    <Input
                      maxLength={300}
                      onChange={(event) =>
                        setRejectReasons((current) => ({
                          ...current,
                          [order.id]: event.target.value,
                        }))
                      }
                      placeholder="Required if rejecting"
                      value={rejectReasons[order.id] ?? ""}
                    />
                  </label>
                  <div className="mt-auto grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    <Button
                      disabled={workingOrderId !== null}
                      onClick={() => void approve(order.id)}
                      type="button"
                    >
                      <Check aria-hidden="true" />
                      {workingOrderId === order.id ? "Working..." : "Approve order"}
                    </Button>
                    <Button
                      disabled={workingOrderId !== null}
                      onClick={() => void reject(order.id)}
                      type="button"
                      variant="outline"
                    >
                      <X aria-hidden="true" />
                      Reject order
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
