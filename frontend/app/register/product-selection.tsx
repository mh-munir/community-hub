"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Checkbox } from "@/components/ui/checkbox"
import { getPublicProducts, resolveHomepageAsset, type ManagedProduct } from "@/lib/site-content"

export function ProductSelection() {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [products, setProducts] = useState<ManagedProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getPublicProducts("activation")
      .then((availableProducts) => {
        if (!active) return
        setProducts(availableProducts)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load activation products.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <fieldset className="space-y-3" disabled={isLoading || errorMessage !== null}>
      {isLoading && (
        <p className="text-sm text-muted-foreground" role="status">
          Loading activation products...
        </p>
      )}
      {errorMessage && (
        <p className="text-sm text-red-700" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {products.map((product) => {
          const { name, image_url, effective_price, id } = product
          const isSelected = selectedProducts.includes(name)

          const isDisabled = !isSelected && selectedProducts.length === 2
          const inputId = `product-${id}`

          return (
            <label
              className={`flex min-w-0 items-center gap-2 rounded-xl border border-border/70 px-3 py-2 transition-colors ${
                isDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer hover:border-primary/40"
              }`}
              htmlFor={inputId}
              key={id}
            >
              <Checkbox
                checked={isSelected}
                disabled={isDisabled}
                id={inputId}
                name="products"
                onCheckedChange={(checked) => {
                  setSelectedProducts((current) => {
                    if (checked !== true) {
                      return current.filter((product) => product !== name)
                    }

                    if (current.length === 2) return current
                    return [...current, name]
                  })
                }}
                value={name}
              />
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <Image
                  alt=""
                  aria-hidden="true"
                  className="size-6 shrink-0 rounded object-cover"
                  height={24}
                  src={resolveHomepageAsset(image_url)}
                  width={24}
                  unoptimized
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                  {name}
                </span>
                <span className="shrink-0 text-xs font-semibold text-primary">
                  ৳ {effective_price}
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
