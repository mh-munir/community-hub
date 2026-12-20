import { apiRequest } from "@/lib/auth-api"
import type { AdminPurchaseOrder } from "@/lib/commerce-api"
import type { HomepageContent, ManagedProduct } from "@/lib/site-content"

export type AdminProfile = {
  id: number
  email: string
  full_name: string
  role: "admin" | "super_admin"
  is_active: boolean
  created_at: string
}

export type AdminOverview = {
  total_users: number
  total_activation_sales: number
  activation_sales_value: string
  total_chp: number
  total_chp_investment: string
  shop_products: number
  shop_product_sales_value: string
  total_investment: string
  pending_orders: number
  approved_orders: number
  rejected_orders: number
  approved_order_value: string
  active_admins: number
}

export async function loginAdmin(payload: {
  email: string
  password: string
}) {
  return apiRequest<{ admin: AdminProfile }>("/api/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function getCurrentAdmin() {
  return apiRequest<AdminProfile>("/api/admin/auth/me")
}

export async function logoutAdmin() {
  return apiRequest<{ status: string }>("/api/admin/auth/logout", {
    method: "POST",
  })
}

export async function getAdminOverview() {
  return apiRequest<AdminOverview>("/api/admin/overview")
}

export async function getAdminTeam() {
  return apiRequest<AdminProfile[]>("/api/admin/team")
}

export async function createAdmin(payload: {
  full_name: string
  email: string
  password: string
}) {
  return apiRequest<AdminProfile>("/api/admin/team", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function setAdminActive(adminId: number, isActive: boolean) {
  return apiRequest<AdminProfile>(`/api/admin/team/${adminId}`, {
    method: "PATCH",
    body: JSON.stringify({ is_active: isActive }),
  })
}

export async function getPendingAdminOrders() {
  return apiRequest<AdminPurchaseOrder[]>("/api/admin/orders")
}

export async function approveAdminOrder(orderId: number) {
  return apiRequest<AdminPurchaseOrder>(`/api/admin/orders/${orderId}/approve`, {
    method: "POST",
  })
}

export async function rejectAdminOrder(orderId: number, reason: string) {
  return apiRequest<AdminPurchaseOrder>(`/api/admin/orders/${orderId}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  })
}

export async function getAdminHomepage() {
  return apiRequest<HomepageContent>("/api/admin/homepage")
}

export async function saveAdminHomepage(content: HomepageContent) {
  return apiRequest<HomepageContent>("/api/admin/homepage", {
    method: "PUT",
    body: JSON.stringify(content),
  })
}

export async function getAdminProducts(
  category: ManagedProduct["category"],
) {
  return apiRequest<ManagedProduct[]>(`/api/admin/products?category=${category}`)
}

export type AdminProductPayload = {
  category: ManagedProduct["category"]
  name: string
  description: string
  price: string
  cost_price: string
  discount_amount: string
  image_url: string
  image_url_2: string
  sort_order: number
  is_active: boolean
}

export async function createAdminProduct(payload: AdminProductPayload) {
  return apiRequest<ManagedProduct>("/api/admin/products", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function updateAdminProduct(
  productId: number,
  payload: Omit<AdminProductPayload, "category">,
) {
  return apiRequest<ManagedProduct>(`/api/admin/products/${productId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}

export async function deleteAdminProduct(productId: number) {
  return apiRequest<{ status: string }>(`/api/admin/products/${productId}`, {
    method: "DELETE",
  })
}

export async function uploadAdminImage(file: File) {
  const formData = new FormData()
  formData.set("file", file)
  return apiRequest<{ url: string }>("/api/admin/uploads", {
    method: "POST",
    body: formData,
  })
}
