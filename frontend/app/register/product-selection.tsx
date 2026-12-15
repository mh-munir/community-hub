"use client"

import { useState } from "react"
import Image from "next/image"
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
          <p className="mt-1 font-semibold text-emerald-700">৳ {discount}</p>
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

          return (
            <label
              className="flex min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-border/70 px-3 py-2 transition-colors hover:border-primary/40 has-checked:border-primary/50 has-checked:bg-primary/5 has-disabled:cursor-not-allowed has-disabled:opacity-50"
              htmlFor={`product-${index}`}
              key={name}
            >
              <input
                checked={isSelected}
                className="size-4 shrink-0 accent-primary"
                disabled={!isSelected && selectedProducts.length === 2}
                id={`product-${index}`}
                name="products"
                onChange={(event) => {
                  const isChecked = event.currentTarget.checked
                  setSelectedProducts((current) => {
                    if (!isChecked) {
                      return current.filter((product) => product !== name)
                    }

                    if (current.length === 2) return current
                    return [...current, name]
                  })
                }}
                type="checkbox"
                value={name}
              />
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
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
