import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Avatar } from "@/lib/avatars";

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Eyes({ y = 57, gap = 8, r = 2.6, color = "var(--art-ink)" }: { y?: number; gap?: number; r?: number; color?: string }) {
  return (
    <g className="eyes" fill={color}>
      <circle cx={50 - gap} cy={y} r={r} />
      <circle cx={50 + gap} cy={y} r={r} />
    </g>
  );
}

function Cheeks({ y = 64, gap = 14, r = 4 }: { y?: number; gap?: number; r?: number }) {
  return (
    <g fill="var(--art-cheek)">
      <circle cx={50 - gap} cy={y} r={r} />
      <circle cx={50 + gap} cy={y} r={r} />
    </g>
  );
}

function Santa() {
  return (
    <>
      <ellipse cx="50" cy="106" rx="42" ry="28" fill="var(--art-red)" />
      <path d="M23 52C17 80 34 97 50 97s33-17 27-45Z" fill="var(--art-snow)" />
      <ellipse cx="50" cy="56" rx="21" ry="17" fill="var(--art-skin)" />
      <path d="M25 44C25 22 42 9 59 13c17 4 27 18 28 33-5-7-11-9-14-1Z" fill="var(--art-red)" />
      <path d="M73 45c1-12-5-22-14-28 16 4 26 15 28 29-5-7-11-9-14-1Z" fill="var(--art-red-deep)" opacity=".45" />
      <circle cx="87" cy="50" r="6.5" fill="var(--art-snow)" />
      <rect x="20" y="38" width="60" height="12" rx="6" fill="var(--art-snow)" />
      <Eyes y={58} />
      <Cheeks y={65} gap={15} />
      <path d="M50 70c-6-5-14-3-18 3 6 5 14 5 18 0 4 5 12 5 18 0-4-6-12-8-18-3Z" fill="var(--art-snow)" stroke="var(--art-snow-shade)" strokeWidth="1.5" />
      <circle cx="50" cy="65" r="4.2" fill="var(--art-skin-deep)" />
      <path d="M46 80q4 3.5 8 0" stroke="var(--art-red-deep)" strokeWidth="2" {...line} />
    </>
  );
}

function MrsClaus() {
  return (
    <>
      <ellipse cx="50" cy="106" rx="38" ry="26" fill="var(--art-red)" />
      <path d="M38 82q12 10 24 0l-4 12H42Z" fill="var(--art-snow)" />
      <circle cx="50" cy="17" r="12" fill="var(--art-snow)" />
      <circle cx="50" cy="52" r="29" fill="var(--art-snow)" />
      <circle cx="50" cy="59" r="21" fill="var(--art-skin)" />
      <path d="M28 56c2-16 14-21 24-20 12 1 19 9 20 20-8-2-16-6-20-12-5 7-14 11-24 12Z" fill="var(--art-snow)" />
      <path d="M50 28c-4-6-13-6-13 0s9 6 13 0c4 6 13 6 13 0s-9-6-13 0Z" fill="var(--art-green)" />
      <circle cx="50" cy="28" r="3.4" fill="var(--art-red)" />
      <Eyes y={60} gap={9} r={2.4} />
      <g stroke="var(--art-gold-deep)" strokeWidth="2" {...line}>
        <circle cx="41" cy="60" r="7" />
        <circle cx="59" cy="60" r="7" />
        <path d="M48 59q2-1.5 4 0" />
      </g>
      <Cheeks y={69} gap={13} r={3.4} />
      <path d="M45 71q5 5 10 0" stroke="var(--art-red-deep)" strokeWidth="2" {...line} />
    </>
  );
}

function Elf() {
  return (
    <>
      <ellipse cx="50" cy="106" rx="36" ry="26" fill="var(--art-green)" />
      <path d="M28 82l8 10 7-8 7 9 7-9 7 8 8-10Z" fill="var(--art-gold)" />
      <path d="M31 52 8 44c2 13 11 21 24 21ZM69 52l23-8c-2 13-11 21-24 21Z" fill="var(--art-tan)" />
      <path d="M27 54 15 50c2 6 6 9 12 10ZM73 54l12-4c-2 6-6 9-12 10Z" fill="var(--art-tan-deep)" opacity=".6" />
      <circle cx="50" cy="60" r="23" fill="var(--art-tan)" />
      <path d="M27 57c1-11 10-17 23-17s22 6 23 17c-6-1-10-4-12-8-5 5-20 8-34 8Z" fill="var(--art-fur-deep)" />
      <path d="M25 48C28 28 42 14 64 8c-3 12 10 24 11 40Z" fill="var(--art-green)" />
      <path d="M58 48c4-14 1-28 6-40-3 12 10 24 11 40Z" fill="var(--art-green-deep)" opacity=".4" />
      <path d="M22 45q28-9 56 0l-2 9q-26-8-52 0Z" fill="var(--art-red)" />
      <circle cx="65" cy="9" r="5.5" fill="var(--art-gold)" />
      <Eyes y={62} />
      <Cheeks y={69} gap={14} />
      <path d="M43 71q7 7 14 0" stroke="var(--art-ink)" strokeWidth="2.2" {...line} />
    </>
  );
}

function Reindeer() {
  return (
    <>
      <g stroke="var(--art-fur-deep)" strokeWidth="4.5" {...line}>
        <path d="M39 33C33 26 30 17 31 7M33 21 21 15M31 13l9-5" />
        <path d="M61 33c6-7 9-16 8-26M67 21l12-6M69 13l-9-5" />
      </g>
      <path d="M29 45C18 34 10 38 9 43c3 8 12 12 21 10ZM71 45c11-11 19-7 20-2-3 8-12 12-21 10Z" fill="var(--art-fur)" />
      <path d="M26 46c-6-5-11-4-13-2 3 4 8 6 14 6ZM74 46c6-5 11-4 13-2-3 4-8 6-14 6Z" fill="var(--art-fur-light)" />
      <path d="M27 50c0-13 10-21 23-21s23 8 23 21c0 16-9 38-23 38S27 66 27 50Z" fill="var(--art-fur)" />
      <path d="M44 30c2 6 10 6 12 0-3-3-9-3-12 0Z" fill="var(--art-fur-light)" />
      <ellipse cx="50" cy="71" rx="18" ry="15" fill="var(--art-fur-light)" />
      <circle cx="50" cy="64" r="7.5" fill="var(--art-red)" />
      <circle cx="47.5" cy="61.5" r="2" fill="var(--art-snow)" opacity=".8" />
      <Eyes y={50} gap={11} r={3} />
      <path d="M44 76q6 5 12 0" stroke="var(--art-fur-deep)" strokeWidth="2.2" {...line} />
      <ellipse cx="50" cy="112" rx="38" ry="22" fill="var(--art-fur)" />
      <path d="M24 85q26 14 52 0l3 10q-29 15-58 0Z" fill="var(--art-green)" />
      <path d="M33 89l-1 9M44 92v10M56 92v10M67 89l1 9" stroke="var(--art-snow)" strokeWidth="2.5" opacity=".7" {...line} />
    </>
  );
}

function Snowman() {
  return (
    <>
      <circle cx="50" cy="108" r="33" fill="var(--art-snow)" />
      <circle cx="50" cy="56" r="26" fill="var(--art-snow)" />
      <path d="M72 42a26 26 0 0 1-36 36 26 26 0 0 0 36-36Z" fill="var(--art-snow-shade)" />
      <path d="M33 8h34q2 0 2 2v22H31V10q0-2 2-2Z" fill="var(--art-slate)" />
      <rect x="31" y="22" width="38" height="8" fill="var(--art-red)" />
      <rect x="22" y="30" width="56" height="7" rx="3.5" fill="var(--art-slate)" />
      <Eyes y={51} gap={9} r={3.2} />
      <path d="M49 55.5 74 61 49 65.5q-4-5 0-10Z" fill="var(--art-carrot)" />
      <g fill="var(--art-ink)">
        <circle cx="38" cy="66" r="1.8" />
        <circle cx="43" cy="70" r="1.8" />
        <circle cx="50" cy="71.5" r="1.8" />
        <circle cx="57" cy="70" r="1.8" />
      </g>
      <path d="M27 76q23 13 46 0l3 9q-26 14-52 0Z" fill="var(--art-green)" />
      <path d="M60 84l14-3 4 19H65Z" fill="var(--art-green)" />
      <path d="M66 92l11-2" stroke="var(--art-gold)" strokeWidth="3" {...line} />
    </>
  );
}

function Gingerbread() {
  return (
    <>
      <ellipse cx="50" cy="108" rx="38" ry="28" fill="var(--art-cookie)" />
      <circle cx="50" cy="52" r="32" fill="var(--art-cookie)" />
      <path d="M78 37a32 32 0 0 1-44 43 32 32 0 0 0 44-43Z" fill="var(--art-fur)" opacity=".35" />
      <path d="M25 40q5-7 9-1t9-3 8 0 9 3 9 2 6 1" stroke="var(--art-snow)" strokeWidth="4" {...line} />
      <Eyes y={53} gap={11} r={3.4} />
      <Cheeks y={61} gap={19} r={4.5} />
      <path d="M39 62q11 12 22 0" stroke="var(--art-snow)" strokeWidth="4" {...line} />
      <path d="M50 88c-6-7-17-8-17 0s11 8 17 0c6 8 17 8 17 0s-11-7-17 0Z" fill="var(--art-red)" />
      <circle cx="50" cy="88" r="4" fill="var(--art-red-deep)" />
      <g fill="var(--art-snow)">
        <circle cx="31" cy="29" r="2" />
        <circle cx="50" cy="26" r="2" />
        <circle cx="69" cy="29" r="2" />
      </g>
    </>
  );
}

function Penguin() {
  return (
    <>
      <ellipse cx="50" cy="106" rx="36" ry="28" fill="var(--art-slate)" />
      <ellipse cx="50" cy="108" rx="22" ry="24" fill="var(--art-snow)" />
      <ellipse cx="50" cy="57" rx="28" ry="28" fill="var(--art-slate)" />
      <path d="M50 49c5-9 21-6 21 9 0 14-11 22-21 22s-21-8-21-22c0-15 16-18 21-9Z" fill="var(--art-snow)" />
      <path d="M24 45c0-17 12-26 26-26s26 9 26 26Z" fill="var(--art-red)" />
      <g stroke="var(--art-red-deep)" strokeWidth="2.5" opacity=".5" {...line}>
        <path d="M38 24v15M50 21v18M62 24v15" />
      </g>
      <rect x="20" y="38" width="60" height="10" rx="5" fill="var(--art-gold)" />
      <circle cx="50" cy="15" r="7.5" fill="var(--art-gold)" />
      <Eyes y={59} gap={10} r={3} />
      <Cheeks y={67} gap={16} r={3.6} />
      <path d="M43 64q7-4 14 0-3 8-7 8t-7-8Z" fill="var(--art-carrot)" />
    </>
  );
}

/** The star lantern that hangs outside homes across the Philippines at Christmas. */
function Parol() {
  return (
    <>
      <path d="M50 2v10" stroke="var(--art-ink)" strokeWidth="2.5" opacity=".5" {...line} />
      <g stroke="var(--art-red)" strokeWidth="3" {...line}>
        <path d="M29 77l-5 16M29 77l1 17M29 77l7 15" />
        <path d="M71 77l-7 15M71 77l-1 17M71 77l5 16" />
      </g>
      <circle cx="50" cy="49" r="34" fill="none" stroke="var(--art-green)" strokeWidth="3.5" />
      <path d="M50 10l11 25 28 3-21 18 6 27-24-14-24 14 6-27L11 38l28-3Z" fill="var(--art-gold)" stroke="var(--art-gold)" strokeWidth="4" strokeLinejoin="round" />
      <g fill="var(--art-red)" opacity=".85">
        <path d="M50 14v30l-10-8ZM86 39 58 48l3-12ZM72 79 55 56l12 0ZM28 79l5-27 9 9ZM14 39l26-2-5 12Z" />
      </g>
      <circle cx="50" cy="50" r="19" fill="var(--art-gold)" />
      <Eyes y={49} gap={7} />
      <Cheeks y={55} gap={12} r={3.2} />
      <path d="M44 55q6 6 12 0" stroke="var(--art-ink)" strokeWidth="2.2" {...line} />
    </>
  );
}

/** A Christmas goddess: a crown of ice, a halo of light and a blue gown trimmed with snow. */
function Goddess() {
  return (
    <>
      <circle cx="50" cy="43" r="41" fill="var(--art-blue-light)" />
      <path d="M19 24l1.8 5.2L26 31l-5.2 1.8L19 38l-1.8-5.2L12 31l5.2-1.8ZM81 24l1.8 5.2L88 31l-5.2 1.8L81 38l-1.8-5.2L74 31l5.2-1.8Z" fill="var(--art-gold)" />
      <path d="M50 14C32 14 27 27 27 40c0 14-11 18-9 33 2 11 11 15 20 13h24c9 2 18-2 20-13 2-15-9-19-9-33 0-13-5-26-23-26Z" fill="var(--art-hair)" />
      <path d="M44.5 55h11v12c10 2 18 5 20 13q-12 12-25.5 12T24.5 80c2-8 10-11 20-13Z" fill="var(--art-fair)" />
      <path d="M44.5 60.5q5.5 4.5 11 0V65q-5.5 4-11 0Z" fill="var(--art-skin-deep)" opacity=".7" />
      <path d="M22 79c8-5 17-3 22 3q6 4.5 12 0c5-6 14-8 22-3 5 8 8 20 8 33H14c0-13 3-25 8-33Z" fill="var(--art-blue)" />
      <path d="M44 84q6 4 12 0l7 28H37Z" fill="var(--art-blue-deep)" opacity=".45" />
      <path d="M22 79c8-5 17-3 22 3q6 4.5 12 0c5-6 14-8 22-3" stroke="var(--art-snow)" strokeWidth="5.5" {...line} />
      <path d="M50 78l2 4.3 4.7.6-3.5 3.2.9 4.7-4.1-2.3-4.1 2.3.9-4.7-3.5-3.2 4.7-.6Z" fill="var(--art-gold)" />
      <g fill="var(--art-snow)" opacity=".9">
        <circle cx="29" cy="92" r="1.7" />
        <circle cx="71" cy="92" r="1.7" />
        <circle cx="35" cy="100" r="1.7" />
        <circle cx="65" cy="100" r="1.7" />
      </g>
      <ellipse cx="50" cy="45" rx="17.5" ry="17.5" fill="var(--art-fair)" />
      <path d="M50 23C34 23 30 35 31 51c8-4 16-11 19-22 3 11 11 18 19 22 1-16-3-28-19-28Z" fill="var(--art-hair)" />
      <path d="M31 27l3-13 8 7 8-15 8 15 8-7 3 13q-19-8-38 0Z" fill="var(--art-snow)" />
      <path d="M50 12l3.6 6-3.6 6-3.6-6Z" fill="var(--art-blue)" />
      <Eyes y={47} gap={7.5} r={2.5} />
      <path d="M39.8 46.5 36.8 47.6M60.2 46.5l3 1.1" stroke="var(--art-ink)" strokeWidth="1.5" {...line} />
      <Cheeks y={53} gap={11.5} r={3.2} />
      <path d="M45.5 54.5q4.5 4 9 0" stroke="var(--art-red-deep)" strokeWidth="2" {...line} />
      <g fill="var(--art-snow)">
        <circle cx="25" cy="58" r="1.8" />
        <circle cx="75" cy="58" r="1.8" />
        <circle cx="23" cy="69" r="1.5" />
        <circle cx="77" cy="69" r="1.5" />
      </g>
    </>
  );
}

const DRAWINGS: Record<Avatar, () => ReactNode> = {
  santa: Santa,
  "mrs-claus": MrsClaus,
  elf: Elf,
  reindeer: Reindeer,
  snowman: Snowman,
  gingerbread: Gingerbread,
  penguin: Penguin,
  parol: Parol,
  goddess: Goddess,
};

/** Backgrounds chosen so each character stands out, the white ones most of all. */
const BACKDROPS: Record<Avatar, string> = {
  santa: "bg-accent-soft",
  "mrs-claus": "bg-gold",
  elf: "bg-ribbon-soft",
  reindeer: "bg-accent-soft",
  snowman: "bg-ribbon-soft",
  gingerbread: "bg-gold",
  penguin: "bg-accent-soft",
  parol: "bg-ribbon-soft",
  goddess: "bg-gold",
};

/** The bare drawing, 100 units wide, for placing inside a larger scene. */
export function CharacterDrawing({ avatar }: { avatar: Avatar }) {
  const Drawing = DRAWINGS[avatar];
  return <Drawing />;
}

export function CharacterFace({ avatar, className }: { avatar: Avatar; className?: string }) {
  const Drawing = DRAWINGS[avatar];
  return (
    <span className={cn("block aspect-square shrink-0 overflow-hidden rounded-full", BACKDROPS[avatar], className)}>
      <svg viewBox="-6 -4 112 112" className="size-full" aria-hidden="true">
        <Drawing />
      </svg>
    </span>
  );
}
