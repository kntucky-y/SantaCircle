import { describe, expect, it } from "vitest";
import { seatPosition, seatSize, threadPath } from "@/components/circle/geometry";

const ends = (path: string) =>
  [...path.matchAll(/Q([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)/g)].map((match) => match.slice(1).map(Number) as [number, number, number, number]);

describe("threadPath", () => {
  it("draws nothing until three people are in", () => {
    expect([0, 1, 2].map((count) => threadPath(count, 0))).toEqual(["", "", ""]);
  });

  it.each([3, 4, 5, 6, 7, 8, 9, 12, 17, 24])("visits each of %i seats once and leaves the middle clear", (count) => {
    for (let pattern = 0; pattern < 4; pattern++) {
      const curves = ends(threadPath(count, pattern));
      const visited = new Set(curves.map(([, , x, y]) => `${x} ${y}`));
      expect(visited).toEqual(new Set(Array.from({ length: count }, (_, i) => `${seatPosition(i, count).x} ${seatPosition(i, count).y}`)));

      const seat = seatPosition(0, count);
      const edge = 50 - seat.y - seatSize(count) / 2;
      let { x: fromX, y: fromY } = seat;
      for (const [bendX, bendY, x, y] of curves) {
        const middle = Math.hypot(fromX / 4 + bendX / 2 + x / 4 - 50, fromY / 4 + bendY / 2 + y / 4 - 50);
        expect(middle).toBeGreaterThan(count === 3 ? 18 : edge - 8.1);
        [fromX, fromY] = [x, y];
      }
    }
  });
});
