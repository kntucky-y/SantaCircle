import { CharacterDrawing } from "./characters";

function FlyingReindeer({ x, y, redNose = false }: { x: number; y: number; redNose?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g stroke="var(--art-fur-deep)" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M-16 6-30 22M-11 9-20 28M14 8l14 10M18 4l17 5" />
        <path d="M29-34C25-43 27-50 23-57M27-46l9-6M25-52l-8-3" strokeWidth="3" />
      </g>
      <path d="M-25-4c-6-4-9-2-10 2 3 3 7 3 11 1Z" fill="var(--art-fur-light)" />
      <ellipse rx="25" ry="13" fill="var(--art-fur)" />
      <path d="M10-6C18-14 20-24 25-31l12 8C32-12 28-2 20 6Z" fill="var(--art-fur)" />
      <path d="M22-29c3-8 12-8 18-3l9 7c3 4 0 8-5 8-9 1-19-1-22-12Z" fill="var(--art-fur)" />
      <path d="M22-30c-6-1-9-5-9-8 5-1 10 1 12 5Z" fill="var(--art-fur-light)" />
      <circle cx="37" cy="-27" r="2" fill="var(--art-ink)" />
      <circle cx="50" cy="-21" r={redNose ? 4.5 : 3} fill={redNose ? "var(--art-red)" : "var(--art-ink)"} />
      <path d="M-8-13q8-3 14 1l2 14q-9 5-18 1Z" fill="var(--art-green)" />
      <path d="M13-9q8 2 13 10" stroke="var(--art-red)" strokeWidth="4" fill="none" />
    </g>
  );
}

/** Santa, his sack and two reindeer, flying to the right. */
export function Sleigh() {
  return (
    <svg viewBox="0 0 330 140" className="block w-full overflow-visible" aria-hidden="true">
      <path d="M150 84Q190 92 214 66T290 46" fill="none" stroke="var(--art-gold)" strokeWidth="2.5" />
      <FlyingReindeer x={206} y={68} />
      <FlyingReindeer x={270} y={50} redNose />
      <path d="M14 84C2 50 18 24 42 26c24 0 38 26 28 60Z" fill="var(--art-tan-deep)" />
      <path d="M30 28q12 6 26 1l-4-10q-9 4-18 0Z" fill="var(--art-tan-deep)" />
      <path d="M30 28q12 6 26 1" fill="none" stroke="var(--art-gold)" strokeWidth="4" strokeLinecap="round" />
      <g transform="translate(64 12) scale(.78)">
        <CharacterDrawing avatar="santa" />
      </g>
      <path d="M6 70c16 10 34 12 54 12h62c18 0 30-6 38-22 6 30-6 54-36 54H54C26 114 4 102 6 70Z" fill="var(--art-red)" />
      <path d="M6 70c16 10 34 12 54 12h62c18 0 30-6 38-22" fill="none" stroke="var(--art-gold)" strokeWidth="5" strokeLinecap="round" />
      <path d="M44 114v14M118 114v14" stroke="var(--art-gold-deep)" strokeWidth="5" />
      <path d="M22 129h126c16 0 24-10 20-24" fill="none" stroke="var(--art-gold)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
