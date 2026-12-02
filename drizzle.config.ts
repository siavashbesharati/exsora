import { config } from "dotenv";
import { resolve } from "node:path";
import { defineConfig } from "drizzle-kit";

config({ path: resolve(process.cwd(), ".env") });

let url = process.env.DATABASE_URL;
if (url?.charCodeAt(0) === 0xfeff || url?.startsWith("\ufeff")) {
  url = url.replace(/^\uFEFF/, "");
}
if (!url?.trim()) {
  throw new Error(
    "DATABASE_URL is missing. Set it in .env (see .env.example).",
  );
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: url.trim() },
  schemaFilter: ["public"],
});