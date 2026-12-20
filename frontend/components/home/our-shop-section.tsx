"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardTitle,
} from "@/components/ui/card"
import {
  resolveHomepageAsset,
  type ManagedProduct,
} from "@/lib/site-content"

export function OurShopSection({
  content,
  products,
}: {
  content: { eyebrow: string; title: string; description: string }
  products: ManagedProduct[]
}) {
  const productsTrack = useRef<HTMLDivElement>(null)
  const [isAutoPlaying, setIsAutoPlaying] = useState(false)

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    )
    const updateAutoPlay = () => setIsAutoPlaying(!motionPreference.matches)

    updateAutoPlay()
    motionPreference.addEventListener("change", updateAutoPlay)
    return () => motionPreference.removeEventListener("change", updateAutoPlay)
  }, [])

  function scrollProducts(direction: -1 | 1) {
    const track = productsTrack.current
    if (!track) return

    const firstCard = track.querySelector<HTMLElement>("[data-shop-slide]")
    const secondCard = firstCard?.nextElementSibling
    const slideDistance =
      firstCard && secondCard
        ? secondCard.getBoundingClientRect().left -
          firstCard.getBoundingClientRect().left
        : track.clientWidth * 0.8

    track.scrollBy({
      left: direction * slideDistance,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    })
  }

  useEffect(() => {
    if (!isAutoPlaying) return

    const intervalId = window.setInterval(() => {
      const track = productsTrack.current
      if (!track) return

      const maxScroll = track.scrollWidth - track.clientWidth
      if (maxScroll <= 1) return

      const firstCard = track.querySelector<HTMLElement>("[data-shop-slide]")
      const secondCard = firstCard?.nextElementSibling
      if (!firstCard || !secondCard) return

      const slideDistance =
        secondCard.getBoundingClientRect().left -
        firstCard.getBoundingClientRect().left
      const isAtEnd = track.scrollLeft >= maxScroll - slideDistance / 2

      track.scrollTo({
        left: isAtEnd
          ? 0
          : Math.min(track.scrollLeft + slideDistance, maxScroll),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      })
    }, 4000)

    return () => window.clearInterval(intervalId)
  }, [isAutoPlaying])

  function toggleAutoPlay() {
    setIsAutoPlaying((playing) => !playing)
  }

  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24" id="shop">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="font-heading text-base font-bold text-secondary-foreground sm:text-lg">
              {content.eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold leading-tight tracking-tight text-[#202c24] sm:text-4xl lg:text-[42px]">
              {content.title}
            </h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              {content.description}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              className="sm:hidden"
              aria-label={isAutoPlaying ? "Pause product slider" : "Play product slider"}
              onClick={toggleAutoPlay}
              size="icon-lg"
              variant="outline"
            >
              {isAutoPlaying ? (
                <Pause aria-hidden="true" />
              ) : (
                <Play aria-hidden="true" />
              )}
            </Button>
            <div className="hidden gap-2 sm:flex">
              <Button
                aria-label="Scroll products left"
                onClick={() => scrollProducts(-1)}
                size="icon-lg"
                variant="outline"
              >
                <ArrowLeft aria-hidden="true" />
              </Button>
              <Button
                aria-label={isAutoPlaying ? "Pause product slider" : "Play product slider"}
                onClick={toggleAutoPlay}
                size="icon-lg"
                variant="outline"
              >
                {isAutoPlaying ? (
                  <Pause aria-hidden="true" />
                ) : (
                  <Play aria-hidden="true" />
                )}
              </Button>
              <Button
                aria-label="Scroll products right"
                onClick={() => scrollProducts(1)}
                size="icon-lg"
                variant="outline"
              >
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        <div
          aria-label="Our products"
          aria-live="off"
          className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4 scrollbar-none [&::-webkit-scrollbar]:hidden"
          ref={productsTrack}
          role="region"
          tabIndex={0}
        >
          {products.length === 0 ? (
            <p className="w-full border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
              No shop products are available right now.
            </p>
          ) : products.map((product) => (
            <Card
              className="w-[min(82vw,300px)] shrink-0 snap-start overflow-hidden rounded-none border-border/70 bg-white py-0 shadow-sm [&>img:first-child]:rounded-none sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]"
              data-shop-slide="true"
              key={product.id}
            >
              <Image
                alt={product.name}
                className="aspect-4/3 w-full object-cover"
                height={360}
                sizes="(min-width: 1280px) 290px, (min-width: 1024px) calc((100vw - 124px) / 4), (min-width: 640px) 280px, 82vw"
                src={resolveHomepageAsset(product.image_url)}
                unoptimized
                width={480}
              />
              <CardContent className="space-y-2 p-4">
                <CardTitle className="font-heading text-base font-bold text-[#26372a] sm:text-lg">
                  {product.name}
                </CardTitle>
                {product.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {product.description}
                  </p>
                )}
                <p className="font-heading text-xl font-bold text-orange-700">
                  ৳ {product.effective_price}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
