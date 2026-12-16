"use client"

import { useState } from "react"
import Image from "next/image"
import { Checkbox } from "@/components/ui/checkbox"
import { registrationProducts } from "@/components/home/shop-products"

export function ProductSelection() {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const selectedTotal = registrationProducts.reduce(
    (total, product) =>
      selectedProducts.includes(product.name) ? total + product.price : total,
    0,
  )
  const discount = Math.max(selectedTotal - 350, 0)

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-foreground">
        Select any 2 products
      </legend>
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {selectedProducts.length} of 2 selected
      </p>
      <div
        aria-live="polite"
        className="grid gap-3 rounded-xl border border-primary/15 bg-primary/5 p-4 sm:grid-cols-3"
      >
        <div>
          <p className="text-xs text-muted-foreground">Products total</p>
          <p className="mt-1 font-semibold text-foreground">
            ৳ {selectedTotal}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Your discount</p>
          <p className="mt-1 font-semibold text-orange-700">৳ {discount}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-medium text-primary">Activation offer</p>
          <p className="mt-1 font-heading text-xl font-bold text-primary">
            ৳ 350
          </p>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {registrationProducts.map(({ name, image, price }, index) => {
          const isSelected = selectedProducts.includes(name)

          const isDisabled = !isSelected && selectedProducts.length === 2
          const id = `product-${index}`

          return (
            <label
              className={`flex min-w-0 items-center gap-2 rounded-xl border border-border/70 px-3 py-2 transition-colors ${
                isDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer hover:border-primary/40"
              }`}
              htmlFor={id}
              key={name}
            >
              <Checkbox
                checked={isSelected}
                disabled={isDisabled}
                id={id}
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
                  src={image}
                  width={24}
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                  {name}
                </span>
                <span className="shrink-0 text-xs font-semibold text-primary">
                  ৳ {price}
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
