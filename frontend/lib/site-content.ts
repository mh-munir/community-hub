import { apiRequest, getApiBaseUrl } from "@/lib/auth-api"

export type HomepageFeature = {
  icon:
    | "sprout"
    | "users"
    | "support"
    | "compass"
    | "lock"
    | "globe"
    | "target"
    | "heart"
    | "lightbulb"
  title: string
  description: string
}

export type HomepageContent = {
  brand: {
    logo_url: string
    logo_alt: string
  }
  navigation: {
    home: string
    activation: string
    how_it_works: string
    about: string
    shop: string
    login: string
    signup: string
  }
  hero: {
    badge: string
    title_lead: string
    title_highlight: string
    tagline: string
    primary_button: string
    secondary_button: string
    image_url: string
    image_url_2: string | null
    image_alt: string
    stats_labels: [string, string, string]
  }
  benefits: {
    eyebrow: string
    title: string
    description: string
    items: HomepageFeature[]
  }
  activation: {
    eyebrow: string
    title_lead: string
    title_highlight: string
    description: string
    highlights: string[]
    price_label: string
    price: string
    note: string
    product_badge: string
    product_button: string
  }
  how_it_works: {
    eyebrow: string
    title: string
    description: string
    steps: Array<{ title: string; description: string }>
  }
  about: {
    eyebrow: string
    title: string
    description: string
    button_label: string
    reasons: HomepageFeature[]
  }
  shop: {
    eyebrow: string
    title: string
    description: string
  }
  footer: {
    description: string
    social_note: string
    quick_links_heading: string
    programme_heading: string
    programme_name: string
    programme_description: string
    programme_secondary_name: string
    copyright_text: string
    tagline: string
  }
}

export type ManagedProduct = {
  id: number
  category: "activation" | "shop"
  name: string
  description: string
  price: string
  cost_price: string
  discount_amount: string
  effective_price: string
  profit_amount: string
  image_url: string
  image_url_2: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export function resolveHomepageAsset(path: string) {
  return path.startsWith("/media/") ? `${getApiBaseUrl()}${path}` : path
}

export async function getHomepageContent() {
  return apiRequest<HomepageContent>("/api/public/homepage")
}

export async function getPublicProducts(
  category: ManagedProduct["category"],
) {
  return apiRequest<ManagedProduct[]>(
    `/api/public/products?category=${category}`,
  )
}
