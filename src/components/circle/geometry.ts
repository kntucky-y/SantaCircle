/** Positions are percentages of the circle's box, so it scales with whatever holds it. */
export type Point = { x: number; y: number };

/** More seats than this turn into specks on a phone, so the rest are only counted. */
export const MAX_SEATS = 24;

/** Names fit under this many seats. Past that they show when a seat is tapped or focused. */
export const MAX_LABELS = 10;

export function seatSize(count: number): number {
  if (count <= 6) return 19;
  if (count <= 9) return 17;
  if (count <= 14) return 14;
  return 10;
}

const ringRadius = (count: number) => 48 - seatSize(count) / 2;

/** The thread stays outside this, so whatever sits in the middle never covers it. */
const clearRadius = (count: number) => ringRadius(count) - seatSize(count) / 2 - 8;

/** A point some distance from the middle, counted in seats around the ring from the top. */
function pointAt(seat: number, count: number, distance: number): Point {
  const angle = (seat / count) * Math.PI * 2 - Math.PI / 2;
  // Rounded, so the server and the browser print exactly the same numbers.
  const round = (value: number) => Math.round(value * 100) / 100;
  return { x: round(50 + distance * Math.cos(angle)), y: round(50 + distance * Math.sin(angle)) };
}

export function seatPosition(index: number, count: number): Point {
  return pointAt(index, count, ringRadius(count));
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * One closed thread through every seat, drawn by always skipping the same number of seats and bowing
 * outwards where a straight line would cross the middle. It is
 * decoration worked out from the seat count alone, so it can never hint at who drew whom.
 */
export function threadPath(count: number, pattern: number): string {
  if (count < 3) return "";
  const steps = Array.from({ length: count }, (_, i) => i).filter(
    (step) => step > 1 && step < count / 2 && gcd(step, count) === 1,
  );
  const step = steps.length > 0 ? steps[pattern % steps.length]! : 1;
  const straight = ringRadius(count) * Math.cos((Math.PI * step) / count);
  // A quadratic curve passes halfway between its chord and its control point.
  const pull = 2 * Math.max(straight, clearRadius(count)) - straight;
  const start = seatPosition(0, count);
  const curves = Array.from({ length: count }, (_, i) => {
    const bend = pointAt(i * step + step / 2, count, pull);
    const end = seatPosition(((i + 1) * step) % count, count);
    return `Q${bend.x} ${bend.y} ${end.x} ${end.y}`;
  });
  return `M${start.x} ${start.y}${curves.join("")}Z`;
}
