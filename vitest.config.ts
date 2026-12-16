import { defineConfig } from "vitest/config";

const alias = { "@": new URL("./src", import.meta.url).pathname };

export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: "unit", include: ["tests/unit/**/*.test.ts"] } },
      {
        resolve: { alias },
        // Needs the local database: run `npx supabase start` first.
        test: { name: "db", include: ["tests/db/**/*.test.ts"], testTimeout: 20_000, hookTimeout: 30_000 },
      },
    ],
  },
});
