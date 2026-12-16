import "server-only";

import { createHash } from "node:crypto";

/** A short stand-in for some data. It changes when the data does, and can't be turned back into it. */
export function fingerprint(data: unknown): string {
  return createHash("sha256").update(JSON.stringify(data)).digest("base64url").slice(0, 22);
}
