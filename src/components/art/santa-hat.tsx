import type { ReactNode } from "react";

/** An upturned Santa hat to draw names from. Children sit between the back and front of the brim. */
export function UpturnedHat({ children }: { children?: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-60">
      <svg viewBox="0 0 240 210" className="block w-full overflow-visible" aria-hidden="true">
        <ellipse cx="112" cy="58" rx="84" ry="15" fill="var(--art-red-deep)" />
      </svg>
      <div className="absolute inset-x-0 bottom-[66%] flex justify-center">{children}</div>
      <svg viewBox="0 0 240 210" className="absolute inset-0 w-full overflow-visible" aria-hidden="true">
        <path d="M28 64c6 52 28 96 74 116 30 12 66 10 92-6-18-2-30-12-30-26 18-24 30-54 32-84Z" fill="var(--art-red)" />
        <path d="M140 72c2 42-4 78-38 108 30 12 66 10 92-6-18-2-30-12-30-26 18-24 30-54 32-84Z" fill="var(--art-red-deep)" opacity=".35" />
        <circle cx="203" cy="170" r="19" fill="var(--art-snow)" />
        <path d="M216 157a19 19 0 0 1-24 28 19 19 0 0 0 24-28Z" fill="var(--art-snow-shade)" />
        <path d="M16 54c0-6 4-8 10-6 46 18 126 18 172 0 6-2 10 0 10 6v20c0 6-3 10-9 12-48 18-126 18-174 0-6-2-9-6-9-12Z" fill="var(--art-snow)" />
        <path d="M16 70c0 10 3 14 9 16 48 18 126 18 174 0 6-2 9-6 9-16-50 22-142 22-192 0Z" fill="var(--art-snow-shade)" />
      </svg>
    </div>
  );
}
