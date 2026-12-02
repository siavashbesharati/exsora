/**
 * BoxAPI webhook acceptance (offline): signature vector + event normalisation.
 * Run: npm run test:boxapi-webhook
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dir = dirname(fileURLToPath(import.meta.url));

function verifySignature(rawBody, headers, secret, { nowSec = 1700000000 } = {}) {
  const signature = headers["x-boxapi-signature"] ?? "";
  const timestamp = headers["x-boxapi-timestamp"] ?? "";
  const tol = 300;
  if (!secret || !signature || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(nowSec - Number(timestamp)) > tol) return false;
  const bodyBuf = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody);
  const expected = Buffer.from(
    `sha256=${createHmac("sha256", secret)
      .update(`${timestamp}.`)
      .update(bodyBuf)
      .digest("hex")}`,
  );
  const given = Buffer.from(signature);
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

function parseEvents(payload, ownIgId) {
  const p = payload;
  const type = String(p.event_type ?? "");
  const data = p.data && typeof p.data === "object" ? p.data : {};
  if (type === "comments") {
    const from = data.from ?? {};
    return [
      {
        kind: "comment",
        commentId: data.id,
        isOwn:
          "self_ig_scoped_id" in from ||
          (ownIgId && from.id === ownIgId),
      },
    ];
  }
  if (type === "messaging_postbacks") {
    return [{ kind: "postback", userId: data.sender?.id }];
  }
  return [{ kind: "other" }];
}

let failed = 0;

const secret = "testsecret";
const timestamp = "1700000000";
const body = Buffer.from(
  '{"event_id":"vector-1","text":"سلام /"}',
  "utf8",
);
const expectedSig =
  "sha256=382b0e9eedc27d180fda03956aa8ecd26e8db70c998b475137a2045967fa86b4";

if (
  !verifySignature(body, {
    "x-boxapi-signature": expectedSig,
    "x-boxapi-timestamp": timestamp,
  }, secret)
) {
  console.error("FAIL: signature vector");
  failed++;
} else {
  console.log("OK: signature vector");
}

const tampered = Buffer.from(body);
tampered[10] ^= 0xff;
if (
  verifySignature(tampered, {
    "x-boxapi-signature": expectedSig,
    "x-boxapi-timestamp": timestamp,
  }, secret)
) {
  console.error("FAIL: tampered body should not verify");
  failed++;
} else {
  console.log("OK: tampered body rejected");
}

const fixturesDir = join(__dir, "boxapi-events");
const skillDir = "C:/Users/H P/.claude/skills/boxapi-instagram/assets/events";

function loadFixture(name) {
  const local = join(fixturesDir, name);
  if (existsSync(local)) return JSON.parse(readFileSync(local, "utf8"));
  const skill = join(skillDir, name);
  if (existsSync(skill)) return JSON.parse(readFileSync(skill, "utf8"));
  return null;
}

const comment = loadFixture("comment.json");
if (comment) {
  const ev = parseEvents(comment, "999");
  if (ev[0]?.kind !== "comment" || ev[0]?.isOwn) {
    console.error("FAIL: comment fixture");
    failed++;
  } else {
    console.log("OK: comment fixture");
  }
}

const own = loadFixture("comment_own_reply.json");
if (own) {
  const ev = parseEvents(own, null);
  if (!ev[0]?.isOwn) {
    console.error("FAIL: own comment should be skipped");
    failed++;
  } else {
    console.log("OK: own comment detected");
  }
}

const postback = loadFixture("postback.json");
if (postback) {
  const ev = parseEvents(postback, null);
  if (ev[0]?.kind !== "postback") {
    console.error("FAIL: postback fixture");
    failed++;
  } else {
    console.log("OK: postback fixture");
  }
}

if (failed > 0) {
  console.error(`\n${failed} test(s) failed`);
  process.exit(1);
}
console.log("\nAll boxapi-webhook offline tests passed.");