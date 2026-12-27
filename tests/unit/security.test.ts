import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

describe("content security policy", () => {
  it("allows framing only by SantaCircle itself and the portfolio", async () => {
    const headers = await nextConfig.headers?.();
    const policy = headers
      ?.flatMap(({ headers }) => headers)
      .find(({ key }) => key === "Content-Security-Policy")?.value;
    const ancestors = policy?.split("; ").find((directive) => directive.startsWith("frame-ancestors "));

    expect(ancestors).toBe("frame-ancestors 'self' https://kentjester.vercel.app");
  });
});
