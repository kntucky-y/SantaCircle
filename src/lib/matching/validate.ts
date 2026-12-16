import type { Pair } from "./graph";

/** Checks a finished matching from scratch, sharing no logic with the code that made it. */
export function isValidMatching(
  matching: ReadonlyMap<string, string>,
  ids: readonly string[],
  rules: readonly Pair[],
): boolean {
  const everyone = new Set(ids);
  const recipients = new Set(matching.values());
  if (matching.size !== everyone.size || recipients.size !== everyone.size) return false;

  for (const [giver, recipient] of matching) {
    if (giver === recipient || !everyone.has(giver) || !everyone.has(recipient)) return false;
  }
  return rules.every(([a, b]) => matching.get(a) !== b && matching.get(b) !== a);
}
