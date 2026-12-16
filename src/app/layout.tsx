import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion-provider";
import { SiteFooter } from "@/components/site-footer";
import { siteUrl } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "SantaCircle", template: "%s | SantaCircle" },
  description: "Run a Secret Santa from your group chat. Share one link, draw names, and keep it secret.",
  openGraph: { type: "website", siteName: "SantaCircle" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#141716" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The theme script sets the class before React hydrates, so the attribute is allowed to differ.
    <html lang="en" data-scroll-behavior="smooth" className={gabarito.variable} suppressHydrationWarning>
      <head>
        <script>{themeScript}</script>
      </head>
      <body className="flex min-h-dvh flex-col font-sans text-base leading-relaxed antialiased">
        <MotionProvider>{children}</MotionProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
