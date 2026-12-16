import { randomInt } from "node:crypto";
import { allowedChoices, largestMatching, type Pair } from "./graph";
import { isValidMatching } from "./validate";

export type { Pair } from "./graph";

const SHUFFLE_ATTEMPTS = 500;

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/**
 * Draws a recipient for everyone, or returns null when the rules make that impossible.
 *
 * Shuffling everyone and keeping the first shuffle that breaks no rule gives every valid outcome
 * the same chance. With no rules about one shuffle in three works. When the rules are so tight that
 * shuffling keeps missing, an exact search takes over: still random, though not perfectly even.
 */
export function generateMatching(ids: readonly string[], rules: readonly Pair[]): Map<string, string> | null {
  if (ids.length < 2 || new Set(ids).size !== ids.length) return null;

  for (let attempt = 0; attempt < SHUFFLE_ATTEMPTS; attempt++) {
    const recipients = shuffle(ids);
    const matching = new Map(ids.map((id, i) => [id, recipients[i]!]));
    if (isValidMatching(matching, ids, rules)) return matching;
  }

  const choices = allowedChoices(ids, rules);
  const { giverOf, unmatched } = largestMatching(new Map(shuffle(ids).map((id) => [id, shuffle(choices.get(id) ?? [])])));
  if (unmatched !== null) return null;

  const matching = new Map([...giverOf].map(([recipient, giver]) => [giver, recipient]));
  return isValidMatching(matching, ids, rules) ? matching : null;
}
