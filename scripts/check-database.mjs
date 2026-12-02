import { config } from "dotenv";
import { resolve } from "node:path";
import postgres from "postgres";

config({ path: resolve(process.cwd(), ".env") });

let url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL missing (drizzle.config.ts must load .env)");
  process.exit(1);
}
if (url.charCodeAt(0) === 0xfeff) url = url.slice(1);
if (url.startsWith("\ufeff")) url = url.replace(/^\uFEFF/, "");

const sql = postgres(url, { max: 1, connect_timeout: 10, idle_timeout: 5 });

try {
  const row = await sql`select current_database() as db, current_user as u`;
  console.log("OK", row[0]);
  const tables = await sql`
    select tablename from pg_tables
    where schemaname = 'public'
    order by tablename
    limit 20
  `;
  console.log(
    "tables sample:",
    tables.map((t) => t.tablename).join(", "),
  );
} catch (e) {
  console.error("FAIL", e instanceof Error ? e.message : e);
  process.exit(1);
} finally {
  await sql.end({ timeout: 5 });
}