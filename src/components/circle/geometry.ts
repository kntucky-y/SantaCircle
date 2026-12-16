export const SIZE = 320;
const CENTER = SIZE / 2;

/** More seats than this turn into specks on a phone, so the rest are only counted. */
export const MAX_SEATS = 24;

export function seatRadius(count: number): number {
  if (count <= 8) return 26;
  if (count <= 14) return 20;
  return 14;
}

/** Rounded, so the server and the browser print exactly the same numbers. */
export function seatPosition(index: number, count: number): { x: number; y: number } {
  const ring = CENTER - seatRadius(count) - 6;
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  const round = (value: number) => Math.round(value * 10) / 10;
  return { x: round(CENTER + ring * Math.cos(angle)), y: round(CENTER + ring * Math.sin(angle)) };
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * One closed thread through every seat, drawn by always skipping the same number of seats. It is
 * decoration worked out from the seat count alone, so it can never hint at who drew whom.
 */
export function threadPath(count: number, pattern: number): string {
  if (count < 3) return "";
  const steps = Array.from({ length: count }, (_, i) => i).filter((step) => step > 1 && step < count / 2 && gcd(step, count) === 1);
  const step = steps.length > 0 ? steps[pattern % steps.length]! : 1;
  const points = Array.from({ length: count }, (_, i) => {
    const { x, y } = seatPosition((i * step) % count, count);
    return `${x} ${y}`;
  });
  return `M${points.join("L")}Z`;
}
