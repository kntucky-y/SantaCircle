/** Two people who must not draw each other, in either direction. */
export type Pair = readonly [string, string];

/** Who each person is allowed to draw. */
export type Choices = ReadonlyMap<string, readonly string[]>;

export function allowedChoices(ids: readonly string[], rules: readonly Pair[]): Choices {
  const blocked = new Map(ids.map((id) => [id, new Set([id])]));
  for (const [a, b] of rules) {
    blocked.get(a)?.add(b);
    blocked.get(b)?.add(a);
  }
  return new Map(ids.map((id) => [id, ids.filter((other) => !blocked.get(id)?.has(other))]));
}

/**
 * Pairs up as many givers as possible. Each giver takes a free recipient, or asks whoever holds one
 * to move to another choice (Kuhn's algorithm). It runs in polynomial time, so unlike backtracking
 * it can't hang, and leaving someone out proves that no complete matching exists.
 */
export function largestMatching(choices: Choices): { giverOf: Map<string, string>; unmatched: string | null } {
  const giverOf = new Map<string, string>();

  const place = (giver: string, tried: Set<string>): boolean => {
    for (const recipient of choices.get(giver) ?? []) {
      if (tried.has(recipient)) continue;
      tried.add(recipient);
      const holder = giverOf.get(recipient);
      if (holder === undefined || place(holder, tried)) {
        giverOf.set(recipient, giver);
        return true;
      }
    }
    return false;
  };

  for (const giver of choices.keys()) {
    if (!place(giver, new Set())) return { giverOf, unmatched: giver };
  }
  return { giverOf, unmatched: null };
}
