import type { Logger } from "drizzle-orm";
import { logSql } from "@/lib/debug/http-log";

export const debugDrizzleLogger: Logger = {
  logQuery(query, params) {
    logSql("drizzle", query, params);
  },
};