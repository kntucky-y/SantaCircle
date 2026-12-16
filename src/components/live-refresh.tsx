"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const SECONDS = 1000;
/** A draw should feel live, but a tab forgotten on a desk shouldn't use up the hosting plan. */
const EVERY = 3 * SECONDS;
const EVERY_WHEN_IDLE = 15 * SECONDS;
const IDLE_AFTER = 15 * 60 * SECONDS;

type Props = {
  /** Answers with the version of the page as it is now. */
  href: string;
  /** The version this page was made from. */
  version: string;
  /** Read out by screen readers when it changes. */
  news?: string;
};

/** Keeps a page up to date while someone is looking at it. It reloads the data only when there is news. */
export function LiveRefresh({ href, version, news }: Props) {
  const router = useRouter();

  useEffect(() => {
    const leaving = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let lastTouch = Date.now();
    const idle = () => Date.now() - lastTouch > IDLE_AFTER;

    async function check() {
      clearTimeout(timer);
      // Coming back to the tab starts the checks again.
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch(href, { cache: "no-store", signal: leaving.signal });
        // A missing circle or an ended session is news too, and the page knows how to show it.
        if (response.status < 500 && (await response.text()) !== version) router.refresh();
      } catch {
        // No connection right now. The next check may get through.
      }
      clearTimeout(timer);
      if (!leaving.signal.aborted) timer = setTimeout(check, idle() ? EVERY_WHEN_IDLE : EVERY);
    }

    function touch() {
      const wasIdle = idle();
      lastTouch = Date.now();
      if (wasIdle) void check();
    }

    function comeBack() {
      lastTouch = Date.now();
      void check();
    }

    timer = setTimeout(check, EVERY);
    const { signal } = leaving;
    document.addEventListener("visibilitychange", comeBack, { signal });
    document.addEventListener("pointerdown", touch, { signal, passive: true });
    document.addEventListener("keydown", touch, { signal });
    return () => {
      leaving.abort();
      clearTimeout(timer);
    };
  }, [href, version, router]);

  return (
    <p role="status" className="sr-only">
      {news}
    </p>
  );
}
