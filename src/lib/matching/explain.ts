import { allowedChoices, largestMatching, type Pair } from "./graph";

/** A group of givers who, between them, may only draw a smaller set of people. */
export type BlockedGroup = { givers: string[]; choices: string[] };

/**
 * Finds the reason a draw is impossible. Starting from a giver who couldn't be placed, it collects
 * everyone they could bump and everyone those people could bump. That group always has one more
 * giver than it has choices (Hall's theorem), so loosening one of its rules is what helps.
 */
export function findBlockedGroup(ids: readonly string[], rules: readonly Pair[]): BlockedGroup | null {
  const allowed = allowedChoices(ids, rules);
  const { giverOf, unmatched } = largestMatching(allowed);
  if (unmatched === null) return null;

  const givers = new Set([unmatched]);
  const choices = new Set<string>();
  for (const giver of givers) {
    for (const recipient of allowed.get(giver) ?? []) {
      choices.add(recipient);
      const holder = giverOf.get(recipient);
      if (holder !== undefined) givers.add(holder);
    }
  }
  return { givers: [...givers], choices: [...choices] };
}
