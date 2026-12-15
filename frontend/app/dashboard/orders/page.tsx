"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { CircleDollarSign, Clock3, PackageCheck, ShoppingBag } from "lucide-react"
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
  createPurchaseOrder,
  getMyPurchaseOrders,
  getStoreConfig,
  type PurchaseOrder,
  type StoreConfig,
} from "@/lib/commerce-api"

function formatTaka(amount: string | number) {
  const value = Number(amount)
  return `৳${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

function getStatusLabel(status: PurchaseOrder["status"]) {
  if (status === "approved") return "Approved"
  if (status === "rejected") return "Rejected"
  return "Pending review"
}

export default function DashboardOrdersPage() {
  const [config, setConfig] = useState<StoreConfig | null>(null)
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [orderType, setOrderType] = useState<"activation" | "shop">("activation")
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [paymentMethod, setPaymentMethod] = useState<"bkash" | "nagad">("bkash")
  const [transactionId, setTransactionId] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function refreshOrders() {
    const result = await getMyPurchaseOrders()
    setOrders(result)
  }

  useEffect(() => {
    let active = true
    void Promise.all([getStoreConfig(), getMyPurchaseOrders()])
      .then(([storeConfig, memberOrders]) => {
        if (!active) return
        setConfig(storeConfig)
        setOrders(memberOrders)
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to load orders.",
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

  const selectedItems = useMemo(
    () =>
      Object.entries(quantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([name, quantity]) => ({ name, quantity })),
    [quantities],
  )
  const amount = useMemo(() => {
    if (!config) return 0
    if (orderType === "activation") return Number(config.activation_price)
    return selectedItems.reduce(
      (total, item) =>
        total + Number(config.shop_products[item.name] ?? 0) * item.quantity,
      0,
    )
  }, [config, orderType, selectedItems])
  const paymentNumber =
    paymentMethod === "bkash" ? config?.bkash_number : config?.nagad_number

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)
    if (!config || !paymentNumber) {
      setErrorMessage("The selected payment method is not configured yet.")
      return
    }
    if (orderType === "shop" && selectedItems.length === 0) {
      setErrorMessage("Select at least one shop product.")
      return
    }
    if (!transactionId.trim()) {
      setErrorMessage("Enter the transaction ID from your payment receipt.")
      return
    }

    setIsSubmitting(true)
    try {
      const order = await createPurchaseOrder({
        order_type: orderType,
        items: orderType === "shop" ? selectedItems : [],
        payment_method: paymentMethod,
        transaction_id: transactionId.trim(),
      })
      await refreshOrders()
      setTransactionId("")
      setSuccessMessage(
        `Order #${order.id} was submitted for manual payment review.`,
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to submit the order.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="orders-title">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#43824e]">Purchases</p>
        <h1
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#26392b] sm:text-4xl"
          id="orders-title"
        >
          My orders
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
          Submit an activation or shop order after paying to the configured
          bKash or Nagad number. Orders are reviewed manually.
        </p>
      </div>

      {errorMessage && (
        <p
          aria-live="polite"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p
          aria-live="polite"
          className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          role="status"
        >
          {successMessage}
        </p>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="px-5 pt-5 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2c3b30]">
              <ShoppingBag aria-hidden="true" className="size-5 text-[#43824e]" />
              Submit a paid order
            </CardTitle>
            <CardDescription>
              The server calculates the final price from its product catalog.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5 sm:px-6">
            {isLoading ? (
              <p aria-live="polite" className="text-sm text-[#849087]">
                Loading payment and product details...
              </p>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <fieldset className="grid gap-3 sm:grid-cols-2">
                  <legend className="mb-2 text-sm font-semibold text-[#526056]">
                    Purchase type
                  </legend>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e3eae2] p-3.5">
                    <input
                      checked={orderType === "activation"}
                      className="mt-1 accent-[#278344]"
                      name="orderType"
                      onChange={() => setOrderType("activation")}
                      type="radio"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[#35433a]">
                        Activation Plan
                      </span>
                      <span className="mt-1 block text-xs text-[#758078]">
                        {formatTaka(config?.activation_price ?? "350")}
                      </span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e3eae2] p-3.5">
                    <input
                      checked={orderType === "shop"}
                      className="mt-1 accent-[#278344]"
                      name="orderType"
                      onChange={() => setOrderType("shop")}
                      type="radio"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[#35433a]">
                        Shop products
                      </span>
                      <span className="mt-1 block text-xs text-[#758078]">
                        Choose products below
                      </span>
                    </span>
                  </label>
                </fieldset>

                {orderType === "shop" && (
                  <fieldset className="space-y-2">
                    <legend className="mb-2 text-sm font-semibold text-[#526056]">
                      Products and quantities
                    </legend>
                    {Object.entries(config?.shop_products ?? {}).map(
                      ([name, price]) => (
                        <label
                          className="flex items-center gap-3 rounded-lg border border-[#edf0ec] px-3 py-2.5"
                          key={name}
                        >
                          <input
                            checked={(quantities[name] ?? 0) > 0}
                            className="size-4 accent-[#278344]"
                            onChange={(event) =>
                              setQuantities((current) => ({
                                ...current,
                                [name]: event.target.checked
                                  ? Math.max(current[name] ?? 0, 1)
                                  : 0,
                              }))
                            }
                            type="checkbox"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-[#35433a]">
                              {name}
                            </span>
                            <span className="text-xs text-[#849087]">
                              {formatTaka(price)} each
                            </span>
                          </span>
                          <Input
                            aria-label={`${name} quantity`}
                            className="h-9 w-20"
                            disabled={(quantities[name] ?? 0) === 0}
                            max={20}
                            min={1}
                            onChange={(event) =>
                              setQuantities((current) => ({
                                ...current,
                                [name]: Math.min(
                                  20,
                                  Math.max(1, Number(event.target.value) || 1),
                                ),
                              }))
                            }
                            type="number"
                            value={quantities[name] || ""}
                          />
                        </label>
                      ),
                    )}
                  </fieldset>
                )}

                <div className="rounded-xl bg-[#f5f8f3] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#526056]">
                      Order total
                    </span>
                    <span className="font-heading text-xl font-bold text-[#278344]">
                      {formatTaka(amount)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#758078]">
                    Pay the exact amount to the selected number below. Keep your
                    transaction ID; it is checked manually before approval.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-[#526056]">
                    Payment method
                    <select
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      onChange={(event) =>
                        setPaymentMethod(event.target.value as "bkash" | "nagad")
                      }
                      value={paymentMethod}
                    >
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                    </select>
                  </label>
                  <label className="space-y-2 text-sm font-medium text-[#526056]">
                    Transaction ID
                    <Input
                      autoComplete="off"
                      maxLength={128}
                      onChange={(event) => setTransactionId(event.target.value)}
                      placeholder="Enter payment TrxID"
                      required
                      value={transactionId}
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-[#e5eee4] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#758078]">
                    Send payment to
                  </p>
                  <p className="mt-1 text-base font-bold text-[#35433a]">
                    {paymentNumber || "Payment number is not configured"}
                  </p>
                  {!paymentNumber && (
                    <p className="mt-1 text-xs text-amber-800">
                      The administrator must add the receiving number in the
                      backend environment before orders can be submitted.
                    </p>
                  )}
                  <p className="mt-2 text-xs text-[#758078]">
                    Select “Send Money” and include your member ID in the
                    payment reference, if available.
                  </p>
                </div>

                <Button
                  className="w-full"
                  disabled={isSubmitting || !paymentNumber || amount <= 0}
                  type="submit"
                >
                  <CircleDollarSign aria-hidden="true" />
                  {isSubmitting ? "Submitting..." : "Submit for review"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-[#e9eee8]">
          <CardHeader className="px-5 pt-5 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2c3b30]">
              <Clock3 aria-hidden="true" className="size-5 text-[#43824e]" />
              Order history
            </CardTitle>
            <CardDescription>
              Wallet rewards are credited only after manual approval.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5 sm:px-6">
            {isLoading ? (
              <p className="text-sm text-[#849087]">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <p className="rounded-lg bg-[#f8faf7] p-4 text-sm text-[#758078]">
                You have not submitted any orders yet.
              </p>
            ) : (
              orders.map((order) => (
                <article
                  className="rounded-xl border border-[#edf0ec] p-4"
                  key={order.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <PackageCheck
                        aria-hidden="true"
                        className="size-4 text-[#43824e]"
                      />
                      <h2 className="text-sm font-bold text-[#35433a]">
                        Order #{order.id}
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#f3f6f1] px-2.5 py-1 text-xs font-semibold text-[#526056]">
                      {getStatusLabel(order.status)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs capitalize text-[#758078]">
                    {order.order_type} · {order.payment_method} ·{" "}
                    {order.transaction_id}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#278344]">
                    {formatTaka(order.total_amount)}
                  </p>
                  <p className="mt-1 text-xs text-[#849087]">
                    Submitted {formatDate(order.created_at)}
                  </p>
                  {order.review_note && (
                    <p className="mt-2 rounded-md bg-red-50 p-2 text-xs text-red-800">
                      Review note: {order.review_note}
                    </p>
                  )}
                </article>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
