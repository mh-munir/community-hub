"use client"

import {
  useEffect,
  type AnchorHTMLAttributes,
  type MouseEvent as ReactMouseEvent,
} from "react"
import { usePathname, useRouter } from "next/navigation"

function scrollToSection(section: HTMLElement) {
  const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0
  const top = Math.max(
    0,
    section.getBoundingClientRect().top + window.scrollY - headerHeight,
  )
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth"

  window.scrollTo({ top, behavior })
}

function removeHash() {
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${window.location.search}`,
  )
}

type SectionAnchorProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
}

export function SectionAnchor({
  href,
  onClick,
  ...props
}: SectionAnchorProps) {
  const router = useRouter()

  const handleClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      props.target === "_blank" ||
      props.download
    ) {
      return
    }

    const id = href.startsWith("#") ? href.slice(1) : null
    if (!id) return

    const section = document.getElementById(id)
    if (!section) {
      event.preventDefault()
      router.push(`/${href}`)
      return
    }

    event.preventDefault()
    removeHash()
    scrollToSection(section)
  }

  return <a href={href} onClick={handleClick} {...props} />
}

export function SectionAnchorHandler() {
  const pathname = usePathname()

  useEffect(() => {
    const clearCurrentHash = () => {
      const id = window.location.hash.slice(1)
      const section = id ? document.getElementById(id) : null
      if (!section) return

      removeHash()
      scrollToSection(section)
    }

    const timeout = window.setTimeout(clearCurrentHash, 250)
    window.addEventListener("hashchange", clearCurrentHash)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener("hashchange", clearCurrentHash)
    }
  }, [pathname])

  return null
}
