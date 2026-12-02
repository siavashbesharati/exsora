import { config } from "dotenv";
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
import { join } from "node:path";

config({ path: resolve(process.cwd(), ".env") });

let url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL missing");
if (url.charCodeAt(0) === 0xfeff) url = url.slice(1);

const m = url.match(/:\/\/([^:/?#]+):([^@]+)@/);
if (!m) throw new Error("Could not parse DATABASE_URL");
const pass = decodeURIComponent(m[2]).replace(/'/g, "''");
const sqlPath = join(tmpdir(), `pg-sync-${process.pid}.sql`);
writeFileSync(sqlPath, `ALTER ROLE iranexpedia_commerce WITH PASSWORD '${pass}';\n`, "utf8");

try {
  execFileSync("sudo", ["-u", "postgres", "psql", "-d", "postgres", "-f", sqlPath], {
    stdio: "inherit",
  });
  console.log("OK: Postgres password synced with .env");
} finally {
  try {
    unlinkSync(sqlPath);
  } catch {
    /* ignore */
  }
}