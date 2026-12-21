"use client"

import { Toaster as Sonner } from "sonner"

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      richColors
      closeButton
      className="community-hub-toaster"
      toastOptions={{
        duration: 4000,
        classNames: {
          toast: "font-sans",
          title: "font-heading",
        },
      }}
    />
  )
}
