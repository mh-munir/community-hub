"use client"

import { AdminProductManager } from "@/components/admin/admin-product-manager"

export default function AdminShopProductsPage() {
  return (
    <AdminProductManager
      category="shop"
      description="Manage the products shown in Our Shop and available for customer orders."
      title="Our Shop Products"
    />
  )
}
