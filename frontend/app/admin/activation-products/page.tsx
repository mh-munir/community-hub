"use client"

import { AdminProductManager } from "@/components/admin/admin-product-manager"

export default function AdminActivationProductsPage() {
  return (
    <AdminProductManager
      category="activation"
      description="Manage the products offered in the activation plan and registration flow."
      title="Activation Products"
    />
  )
}
