"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/cn";

export function SiteHeader({ children, homeHref = "/" }: { children?: ReactNode; homeHref?: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-20">
      {/* Blurring what scrolls underneath is too much work for many phones, so they get a near-solid bar. */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-16 border-b border-line bg-canvas/95 sm:bg-canvas/80 sm:backdrop-blur-md transition-opacity duration-300 ease-soft",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        className={cn(
          "relative mx-auto flex h-20 max-w-5xl items-center justify-between gap-4 px-4 transition-transform duration-300 ease-soft sm:px-6",
          scrolled && "-translate-y-2",
        )}
      >
        <Link
          href={homeHref}
          className={cn(
            "origin-left rounded-chip transition-transform duration-300 ease-soft",
            scrolled && "scale-90",
          )}
        >
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {children}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
