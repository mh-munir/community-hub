"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import { ImagePlus, Package, Pencil, Plus, Save, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  updateAdminProduct,
  uploadAdminImage,
  type AdminProductPayload,
} from "@/lib/admin-api"
import {
  resolveHomepageAsset,
  type ManagedProduct,
} from "@/lib/site-content"

type ProductFormState = Omit<AdminProductPayload, "category"> & {
  price: string
}

function emptyForm(): ProductFormState {
  return {
    name: "",
    description: "",
    price: "",
    cost_price: "",
    discount_amount: "0",
    image_url: "",
    image_url_2: "",
    sort_order: 0,
    is_active: true,
  }
}

function formatPrice(price: string) {
  const amount = Number(price)
  return Number.isFinite(amount)
    ? `৳ ${amount.toLocaleString("en-BD", { minimumFractionDigits: 2 })}`
    : "Price unavailable"
}

function formatTaka(amount: number) {
  return amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function calculateProfit(
  sellingPrice: string,
  discountAmount: string,
  costPrice: string,
) {
  const price = Number(sellingPrice)
  const discount = Number(discountAmount)
  const cost = Number(costPrice)
  if (![price, discount, cost].every(Number.isFinite)) return null
  return Math.max(price - discount, 0) - cost
}

export function AdminProductManager({
  category,
  title,
  description,
}: {
  category: ManagedProduct["category"]
  title: string
  description: string
}) {
  const [products, setProducts] = useState<ManagedProduct[]>([])
  const [form, setForm] = useState<ProductFormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    setErrorMessage(null)
    setIsLoading(true)
    try {
      setProducts(await getAdminProducts(category))
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load products.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [category])

  useEffect(() => {
    let active = true
    getAdminProducts(category)
      .then((result) => {
        if (active) setProducts(result)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load products.",
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [category])

  function updateForm<K extends keyof ProductFormState>(
    key: K,
    value: ProductFormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function editProduct(product: ManagedProduct) {
    setEditingId(product.id)
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      cost_price: product.cost_price,
      discount_amount: product.discount_amount,
      image_url: product.image_url,
      image_url_2: product.image_url_2 ?? "",
      sort_order: product.sort_order,
      is_active: product.is_active,
    })
    setNotice(null)
    setErrorMessage(null)
  }

  function clearForm() {
    setEditingId(null)
    setForm(emptyForm())
  }

  async function handleImageChange(
    file: File | undefined,
    field: "image_url" | "image_url_2" = "image_url",
  ) {
    if (!file) return
    setErrorMessage(null)
    setNotice(null)
    setIsUploading(true)
    try {
      const uploaded = await uploadAdminImage(file)
      updateForm(field, uploaded.url)
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to upload the image.",
      )
    } finally {
      setIsUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setNotice(null)
    setIsSaving(true)
    const payload = {
      ...form,
      price: form.price.trim(),
    }
    try {
      if (editingId === null) {
        await createAdminProduct({ ...payload, category })
        setNotice("Product added to the catalog.")
      } else {
        await updateAdminProduct(editingId, payload)
        setNotice("Product changes saved.")
      }
      clearForm()
      await loadProducts()
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save the product.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function removeProduct(product: ManagedProduct) {
    if (!window.confirm(`Delete "${product.name}" from this catalog?`)) return
    setErrorMessage(null)
    setNotice(null)
    try {
      await deleteAdminProduct(product.id)
      setProducts((current) => current.filter((item) => item.id !== product.id))
      if (editingId === product.id) clearForm()
      setNotice("Product deleted.")
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete the product.",
      )
    }
  }

  return (
    <div className="space-y-5">
      <section>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-primary">Catalog management</p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#26392b]">
              {title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758078]">
              {description}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#e6ebe5] bg-white px-3 py-2 text-xs font-semibold text-[#667269] shadow-sm">
            <span className="size-2 rounded-full bg-emerald-500" />
            {products.filter((product) => product.is_active).length} active
            <span className="text-[#a1aaa2]">/</span>
            {products.length} total
          </div>
        </div>
      </section>

      {errorMessage && (
        <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {errorMessage}
        </p>
      )}
      {notice && (
        <p className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {notice}
        </p>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="rounded-2xl border-[#e6ebe5] shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#edf0ec] pb-4">
            <div>
              <CardTitle className="font-heading text-lg">Catalog products</CardTitle>
              <p className="mt-1 text-xs text-[#758078]">
                Review, edit, publish, or remove products
              </p>
            </div>
            <Button
              disabled={isLoading}
              onClick={() => void loadProducts()}
              type="button"
              variant="outline"
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="py-8 text-center text-sm text-[#758078]" role="status">
                Loading catalog...
              </p>
            ) : products.length === 0 ? (
              <div className="grid min-h-56 place-items-center rounded-xl border-2 border-dashed border-[#dfe6df] bg-[#fafbfa] px-5 text-center">
                <div>
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#FFF1E8] text-primary">
                    <Package aria-hidden="true" className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[#26392b]">
                    No products yet
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-5 text-[#758078]">
                    Upload photos and add the first product using the form.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {products.map((product) => (
                  <article
                    className="group flex gap-3 rounded-xl border border-[#e6ebe5] bg-white p-3 transition-shadow hover:shadow-md"
                    key={product.id}
                  >
                    <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-[#f5f7f5]">
                      <Image
                        alt={product.name}
                        className="object-cover"
                        fill
                        sizes="80px"
                        src={resolveHomepageAsset(product.image_url)}
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold">{product.name}</h3>
                          <p className="mt-1 text-sm font-bold text-primary">
                            {formatPrice(product.price)}
                          </p>
                          {category === "activation" && (
                            <p className="mt-1 text-xs text-[#758078]">
                              Investment: {formatPrice(product.cost_price)}
                            </p>
                          )}
                        </div>
                        <span
                          className={`shrink-0 px-2 py-1 text-[10px] font-semibold uppercase ${
                            product.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {product.is_active ? "Live" : "Hidden"}
                        </span>
                      </div>
                      {product.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#758078]">
                          {product.description}
                        </p>
                      )}
                      {category === "activation" && (
                        <p className={`mt-1 text-xs font-semibold ${
                          Number(product.profit_amount) >= 0
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}>
                          Profit: ৳ {Number(product.profit_amount).toLocaleString("en-BD", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      )}
                      <div className="mt-2 flex gap-2">
                        <Button
                          onClick={() => editProduct(product)}
                          size="sm"
                          type="button"
                          variant="outline"
                        >
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => void removeProduct(product)}
                          size="sm"
                          type="button"
                          variant="outline"
                        >
                          <Trash2 aria-hidden="true" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-[#e6ebe5] shadow-sm xl:sticky xl:top-5">
          <CardHeader className="border-b border-[#edf0ec] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-[#FFF1E8] text-primary">
                {editingId === null ? <Plus aria-hidden="true" className="size-4" /> : <Pencil aria-hidden="true" className="size-4" />}
              </span>
              <div>
                <CardTitle className="font-heading text-lg">
                  {editingId === null ? "Add a product" : "Edit product"}
                </CardTitle>
                <p className="mt-1 text-xs text-[#758078]">
                  {editingId === null
                    ? "Complete the details below"
                    : "Update this product's details"}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              {category === "activation" && (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
                      Step 1
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-[#26392b]">
                      Upload product photos
                    </h3>
                  </div>
                  {category === "activation" && (
                    <div className="border-t border-[#edf0ec] pt-4">
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
                        Step 3
                      </p>
                      <h3 className="mt-1 mb-3 text-sm font-semibold text-[#26392b]">
                        Pricing and profit
                      </h3>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    {[form.image_url, form.image_url_2].map((imageUrl, index) =>
                      imageUrl ? (
                        <div className="relative aspect-square overflow-hidden rounded-xl border border-[#e6ebe5] bg-[#f7f8f6]" key={imageUrl}>
                          <Image
                            alt={`Activation product image ${index + 1} preview`}
                            className="object-contain"
                            fill
                            sizes="(min-width: 1280px) 200px, 50vw"
                            src={resolveHomepageAsset(imageUrl)}
                            unoptimized
                          />
                        </div>
                      ) : (
                        <label
                          className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-[#dce3dc] bg-[#fafbfa] text-center transition-colors hover:border-primary/40 hover:bg-[#fff9f5]"
                          key={`upload-${index}`}
                        >
                          <span className="px-2">
                            <span className="mx-auto grid size-9 place-items-center rounded-full bg-[#FFF1E8] text-primary">
                              <ImagePlus aria-hidden="true" className="size-4" />
                            </span>
                            <span className="mt-2 block text-xs font-semibold">
                              Photo {index + 1}
                            </span>
                            <span className="mt-1 block text-[10px] text-[#758078]">
                              JPEG, PNG or WebP
                            </span>
                          </span>
                          <Input
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(event) => {
                              void handleImageChange(
                                event.target.files?.[0],
                                index === 0 ? "image_url" : "image_url_2",
                              )
                              event.currentTarget.value = ""
                            }}
                            type="file"
                          />
                        </label>
                      ),
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#758078]">
                    <span><strong className="text-[#26392b]">Photo 1:</strong> Required</span>
                    <span><strong className="text-[#26392b]">Photo 2:</strong> Optional</span>
                  </div>
                </div>
              )}
              <div className="border-t border-[#edf0ec] pt-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
                  Step 2
                </p>
                <h3 className="mt-1 mb-3 text-sm font-semibold text-[#26392b]">
                  Product details
                </h3>
                <div className="space-y-3">
                  <label className="block space-y-1.5">
                    <span className="text-sm font-medium">Product name</span>
                    <Input
                      maxLength={120}
                      onChange={(event) => updateForm("name", event.target.value)}
                      placeholder="Example: Botanical Skincare Set"
                      required
                      value={form.name}
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-sm font-medium">Description</span>
                    <textarea
                      className="min-h-20 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15"
                      maxLength={1000}
                      onChange={(event) => updateForm("description", event.target.value)}
                      placeholder="What is included in this product?"
                      value={form.description}
                    />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium">Price (BDT)</span>
                  <Input
                    min="0.01"
                    onChange={(event) => updateForm("price", event.target.value)}
                    required
                    step="0.01"
                    type="number"
                    value={form.price}
                  />
                </label>
                {category === "activation" && (
                  <>
                    <label className="block space-y-1.5">
                      <span className="text-sm font-medium">
                        Purchase Cost / Investment (BDT)
                      </span>
                      <Input
                        min="0"
                        onChange={(event) => updateForm("cost_price", event.target.value)}
                        required
                        step="0.01"
                        type="number"
                        value={form.cost_price}
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-sm font-medium">Discount (BDT)</span>
                      <Input
                        min="0"
                        onChange={(event) =>
                          updateForm("discount_amount", event.target.value)
                        }
                        required
                        step="0.01"
                        type="number"
                        value={form.discount_amount}
                      />
                    </label>
                  </>
                )}
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium">Display order</span>
                  <Input
                    min={0}
                    onChange={(event) =>
                      updateForm("sort_order", Number(event.target.value))
                    }
                    type="number"
                    value={form.sort_order}
                  />
                </label>
              </div>
              {category === "activation" && (
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#e6ebe5] bg-[#f8faf7] p-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#758078]">Investment</p>
                    <p className="mt-1 truncate font-semibold">
                      ৳ {formatTaka(Number(form.cost_price || 0))}
                    </p>
                  </div>
                  <div className="min-w-0 border-x border-[#e6ebe5] px-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#758078]">Sale price</p>
                    <p className="mt-1 truncate font-semibold">
                      ৳ {formatTaka(Math.max(
                        Number(form.price || 0) -
                          Number(form.discount_amount || 0),
                        0,
                      ))}
                    </p>
                  </div>
                  <div className="min-w-0 pl-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#758078]">Profit</p>
                    <p className={`mt-1 truncate font-bold ${
                      (calculateProfit(
                        form.price,
                        form.discount_amount,
                        form.cost_price,
                      ) ?? 0) >= 0
                        ? "text-emerald-700"
                        : "text-red-700"
                    }`}>
                      ৳ {formatTaka(calculateProfit(
                        form.price,
                        form.discount_amount,
                        form.cost_price,
                      ) ?? 0)}
                    </p>
                  </div>
                </div>
              )}
              {category === "shop" && (
                <>
                  <label className="block space-y-1.5">
                    <span className="text-sm font-medium">Product image</span>
                    <span className="flex items-center gap-2">
                      <Input
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) => {
                          void handleImageChange(event.target.files?.[0])
                          event.currentTarget.value = ""
                        }}
                        type="file"
                      />
                    </span>
                    <span className="block text-xs text-[#758078]">
                      JPEG, PNG, or WebP; maximum 5 MB.
                    </span>
                  </label>
                  {form.image_url && (
                    <div className="relative aspect-video overflow-hidden bg-[#f5f7f5]">
                      <Image
                        alt="Product image preview"
                        className="object-contain"
                        fill
                        sizes="(min-width: 1280px) 400px, 100vw"
                        src={resolveHomepageAsset(form.image_url)}
                        unoptimized
                      />
                    </div>
                  )}
                </>
              )}
              <div className="flex items-center justify-between gap-3 border-t border-[#edf0ec] pt-4">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    checked={form.is_active}
                    onChange={(event) => updateForm("is_active", event.target.checked)}
                    type="checkbox"
                  />
                  Publish product
                </label>
                {editingId !== null && (
                  <Button onClick={clearForm} type="button" variant="ghost">
                    <X aria-hidden="true" />
                    Cancel
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={
                    isSaving ||
                    isUploading ||
                    !form.image_url
                  }
                  type="submit"
                >
                  {editingId === null ? <Plus aria-hidden="true" /> : <Save aria-hidden="true" />}
                  {isSaving ? "Saving..." : editingId === null ? "Add product" : "Save changes"}
                </Button>
              </div>
              {isUploading && (
                <p className="text-sm text-[#758078]" role="status">
                  <ImagePlus aria-hidden="true" className="mr-1 inline size-4" />
                  Uploading image...
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
