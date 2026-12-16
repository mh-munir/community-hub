import { apiRequest } from "@/lib/auth-api"

export type ReferralGeneration = {
  generation: number
  member_count: number
  earnings: string
}

export type DirectReferralActivation = {
  member_id: string
  latest_activation_at: string | null
  expires_at: string | null
  days_remaining: number | null
  is_active: boolean
}

export type ReferralSummary = {
  referral_code: string
  direct_referrals: number
  activation_window_days: number
  direct_referral_activations: DirectReferralActivation[]
  activated_direct_referrals: number
  required_activated_direct_referrals: number
  share_and_earn_enabled: boolean
  total_earnings: string
  generations: ReferralGeneration[]
}

export function hasShareAndEarnEligibility(
  summary: ReferralSummary | null,
): summary is ReferralSummary {
  return (
    summary !== null &&
    typeof summary.activation_window_days === "number" &&
    Number.isInteger(summary.activation_window_days) &&
    summary.activation_window_days > 0 &&
    Array.isArray(summary.direct_referral_activations) &&
    summary.direct_referral_activations.every(
      (activation) =>
        activation !== null &&
        typeof activation === "object" &&
        typeof activation.member_id === "string" &&
        (activation.latest_activation_at === null ||
          typeof activation.latest_activation_at === "string") &&
        (activation.expires_at === null ||
          typeof activation.expires_at === "string") &&
        (activation.days_remaining === null ||
          (typeof activation.days_remaining === "number" &&
            Number.isInteger(activation.days_remaining) &&
            activation.days_remaining >= 0)) &&
        typeof activation.is_active === "boolean",
    ) &&
    typeof summary.activated_direct_referrals === "number" &&
    Number.isInteger(summary.activated_direct_referrals) &&
    summary.activated_direct_referrals >= 0 &&
    typeof summary.required_activated_direct_referrals === "number" &&
    Number.isInteger(summary.required_activated_direct_referrals) &&
    summary.required_activated_direct_referrals > 0 &&
    typeof summary.share_and_earn_enabled === "boolean"
  )
}

export type ReferralNetworkMember = {
  member_id: string
  direct_referrals: number
  children: ReferralNetworkMember[]
}

export type ReferralNetwork = {
  total_team_members: number
  direct_referrals: number
  members: ReferralNetworkMember[]
}

export type StoreConfig = {
  bkash_number: string | null
  nagad_number: string | null
  activation_price: string
  shop_products: Record<string, string>
}

export type PublicStats = {
  total_users: number
  active_users: number
  total_chp_members: number
}

export type PurchaseOrderItem = {
  name: string
  quantity: number
  unit_price: string
  selected_products?: string[]
}

export type PurchaseOrder = {
  id: number
  order_type: "activation" | "shop"
  items: PurchaseOrderItem[]
  total_amount: string
  status: "pending_review" | "approved" | "rejected"
  payment_method: "bkash" | "nagad"
  transaction_id: string
  review_note: string | null
  created_at: string
  reviewed_at: string | null
}

export type AdminPurchaseOrder = PurchaseOrder & {
  user_id: number
  member_id: string
  full_name: string
  phone: string
}

export async function getReferralSummary() {
  return apiRequest<ReferralSummary>("/api/referrals/me")
}

export async function getReferralNetwork() {
  return apiRequest<ReferralNetwork>("/api/referrals/network")
}

export async function getStoreConfig() {
  return apiRequest<StoreConfig>("/api/payments/config")
}

export async function getPublicStats() {
  return apiRequest<PublicStats>("/api/public/stats")
}

export async function getMyPurchaseOrders() {
  return apiRequest<PurchaseOrder[]>("/api/orders/me")
}

export async function createPurchaseOrder(payload: {
  order_type: "activation" | "shop"
  items: Array<{ name: string; quantity: number }>
  payment_method: "bkash" | "nagad"
  transaction_id: string
}) {
  return apiRequest<PurchaseOrder>("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function getPendingAdminOrders(token: string) {
  return apiRequest<AdminPurchaseOrder[]>("/api/admin/orders", {
    headers: { "X-Admin-Token": token },
  })
}

export async function approveAdminOrder(token: string, orderId: number) {
  return apiRequest<AdminPurchaseOrder>(`/api/admin/orders/${orderId}/approve`, {
    method: "POST",
    headers: { "X-Admin-Token": token },
  })
}

export async function rejectAdminOrder(
  token: string,
  orderId: number,
  reason: string,
) {
  return apiRequest<AdminPurchaseOrder>(`/api/admin/orders/${orderId}/reject`, {
    method: "POST",
    headers: { "X-Admin-Token": token },
    body: JSON.stringify({ reason }),
  })
}
