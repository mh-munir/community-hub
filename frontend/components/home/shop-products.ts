export type CommunityProduct = {
  name: string
  image: string
  price: number
}

export const registrationProducts: CommunityProduct[] = [
  {
    name: "Botanical Skincare Set",
    image: "/shop-product-01.jpg",
    price: 300,
  },
  {
    name: "Moisturizer & Serum Set",
    image: "/shop-product-02.jpg",
    price: 250,
  },
  {
    name: "Natural Body Care Set",
    image: "/shop-product-03.jpg",
    price: 200,
  },
  {
    name: "Daily Skincare Set",
    image: "/shop-product-04.jpg",
    price: 350,
  },
]

export const shopProducts: CommunityProduct[] = [
  ...registrationProducts,
  {
    name: "Botanical Cleanser Set",
    image: "/shop-product-01.jpg",
    price: 250,
  },
  {
    name: "Hydration Boost Set",
    image: "/shop-product-02.jpg",
    price: 300,
  },
  {
    name: "Natural Care Essentials",
    image: "/shop-product-03.jpg",
    price: 350,
  },
  {
    name: "Everyday Moisturizer Set",
    image: "/shop-product-04.jpg",
    price: 200,
  },
]
