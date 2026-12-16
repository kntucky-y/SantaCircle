import { describe, expect, it } from "vitest";
import { generateMatching, type Pair } from "@/lib/matching/generate";
import { findBlockedGroup } from "@/lib/matching/explain";
import { isValidMatching } from "@/lib/matching/validate";

const people = (count: number) => Array.from({ length: count }, (_, i) => `p${i}`);

function expectValid(ids: string[], rules: Pair[] = []) {
  const matching = generateMatching(ids, rules);
  expect(matching).not.toBeNull();
  expect(isValidMatching(matching!, ids, rules)).toBe(true);
}

describe("generateMatching", () => {
  it("has no answer for zero, one or duplicate people", () => {
    expect(generateMatching([], [])).toBeNull();
    expect(generateMatching(["a"], [])).toBeNull();
    expect(generateMatching(["a", "a", "b"], [])).toBeNull();
  });

  it("swaps two people and handles three", () => {
    expect(generateMatching(["a", "b"], [])).toEqual(new Map([["a", "b"], ["b", "a"]]));
    for (let i = 0; i < 50; i++) expectValid(people(3));
  });

  it("keeps couples apart in both directions", () => {
    const ids = people(6);
    const couples: Pair[] = [["p0", "p1"], ["p3", "p2"], ["p4", "p5"]];
    for (let i = 0; i < 200; i++) expectValid(ids, couples);
  });

  it("finds the answer when the rules leave very few", () => {
    // Forty people in a ring who may each draw only a neighbour: random shuffles almost never work.
    const ids = people(40);
    const rules: Pair[] = [];
    for (let i = 0; i < 40; i++) {
      for (let j = i + 1; j < 40; j++) {
        const gap = j - i;
        if (gap !== 1 && gap !== 39) rules.push([ids[i]!, ids[j]!]);
      }
    }
    for (let i = 0; i < 20; i++) expectValid(ids, rules);
  });

  it("says no when rules make it impossible, without hanging", () => {
    expect(generateMatching(people(3), [["p0", "p1"]])).toBeNull();

    const ids = people(100);
    const blockedFromAll = ids.slice(1).map((id): Pair => ["p0", id]);
    expect(generateMatching(ids, blockedFromAll)).toBeNull();
  });

  it("handles a hundred people", () => expectValid(people(100)));

  it("gives every possible outcome the same chance", () => {
    // Four people have exactly nine outcomes where nobody draws themselves.
    const rounds = 18_000;
    const seen = new Map<string, number>();
    for (let i = 0; i < rounds; i++) {
      const matching = generateMatching(people(4), [])!;
      const key = people(4).map((id) => matching.get(id)).join();
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }

    expect(seen.size).toBe(9);
    const expected = rounds / 9;
    const chiSquared = [...seen.values()].reduce((sum, n) => sum + (n - expected) ** 2 / expected, 0);
    // 8 degrees of freedom: a fair draw lands above 37.3 about once in 100,000 runs.
    expect(chiSquared).toBeLessThan(37.3);
  });
});

describe("isValidMatching", () => {
  const ids = ["a", "b", "c"];

  it.each<[string, Array<[string, string]>]>([
    ["someone draws themselves", [["a", "a"], ["b", "c"], ["c", "b"]]],
    ["a recipient repeats", [["a", "b"], ["b", "c"], ["c", "b"]]],
    ["a giver is missing", [["a", "b"], ["b", "a"]]],
    ["a stranger is included", [["a", "b"], ["b", "z"], ["c", "a"]]],
  ])("refuses a matching where %s", (_, pairs) => {
    expect(isValidMatching(new Map(pairs), ids, [])).toBe(false);
  });

  it("refuses a broken rule in either direction", () => {
    const matching = new Map([["a", "b"], ["b", "c"], ["c", "a"]]);
    expect(isValidMatching(matching, ids, [["b", "a"]])).toBe(false);
    expect(isValidMatching(matching, ids, [])).toBe(true);
  });
});

describe("findBlockedGroup", () => {
  it("returns nothing when a matching exists", () => {
    expect(findBlockedGroup(people(4), [["p0", "p1"]])).toBeNull();
  });

  it("names the people whose rules leave too few choices", () => {
    const group = findBlockedGroup(people(5), [["p0", "p1"], ["p0", "p2"], ["p0", "p3"], ["p0", "p4"]]);
    expect(group).toEqual({ givers: ["p0"], choices: [] });

    const tight = findBlockedGroup(people(3), [["p0", "p1"]]);
    expect(tight?.givers.slice().sort()).toEqual(["p0", "p1"]);
    expect(tight?.choices).toEqual(["p2"]);
  });
});
