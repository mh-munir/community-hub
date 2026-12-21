import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./globals.css";
import { SectionAnchorHandler } from "@/components/layout/section-anchor";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Community Hub | Building a Brighter Future Together",
  description:
    "A place to connect people, share ideas, and grow meaningful initiatives together.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className="scroll-smooth motion-reduce:scroll-auto"
      data-scroll-behavior="smooth"
      lang="en"
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <SectionAnchorHandler />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
