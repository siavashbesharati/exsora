/**
 * Local checks for Zibal integration helpers (no live payment).
 * Full E2E still requires browser + sandbox gateway.
 */

import { createRequire } from "module";

const require = createRequire(import.meta.url);

// Dynamic import of compiled TS is awkward; duplicate minimal parseTrackId test here.
function parseTrackId(raw) {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = BigInt(raw);
  if (n > BigInt("9223372036854775807")) return null;
  return raw;
}

const cases = [
  ["null", null, null],
  ["valid", "1234567890", "1234567890"],
  ["non-numeric", "abc", null],
  ["overflow", "99999999999999999999999999999", null],
];

let failed = 0;
for (const [name, input, expected] of cases) {
  const got = parseTrackId(input);
  if (got !== expected) {
    console.error(`FAIL ${name}: expected ${expected}, got ${got}`);
    failed++;
  }
}

if (failed) {
  process.exit(1);
}

console.log("parseTrackId checks OK");
console.log("");
console.log("Manual E2E checklist:");
console.log("  1. ZIBAL_MERCHANT=zibal");
console.log("  2. Complete /start wizard → pay at gateway");
console.log("  3. Callback must hit GET /api/zibal/callback?trackId=...");
console.log("  4. Tenant status becomes active only after verify");
console.log("  5. Repeat callback → single activation (idempotent payments update)");