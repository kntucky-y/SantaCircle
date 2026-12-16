// Points .env.local at the local Supabase stack. Run it after `npx supabase start`.
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";

if (existsSync(".env.local")) {
  console.error(".env.local already exists, so it was left alone. Delete it first to make a new one.");
  process.exit(1);
}

const status = execFileSync("npx", ["supabase", "status", "-o", "env"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "ignore"],
});
const read = (key: string) => status.match(new RegExp(`^${key}="?([^"\\n]+)"?$`, "m"))?.[1] ?? "";

const lines = [
  "NEXT_PUBLIC_APP_URL=http://localhost:3000",
  `NEXT_PUBLIC_SUPABASE_URL=${read("API_URL")}`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${read("PUBLISHABLE_KEY")}`,
  `SUPABASE_SECRET_KEY=${read("SECRET_KEY")}`,
];
writeFileSync(".env.local", `${lines.join("\n")}\n`, { mode: 0o600 });
console.log("Wrote .env.local for the local stack.");
