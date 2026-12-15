import { apiRequest } from "@/lib/auth-api"

export type ReferralGeneration = {
  generation: number
  member_count: number
  earnings: string
}

export type ReferralSummary = {
  referral_code: string
  direct_referrals: number
  total_earnings: string
  generations: ReferralGeneration[]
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
