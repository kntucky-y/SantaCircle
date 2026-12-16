"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Picks up new people and the draw while the page is being looked at. */
export function LiveRefresh({ everySeconds = 10 }: { everySeconds?: number }) {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(refresh, everySeconds * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [everySeconds, router]);

  return null;
}
