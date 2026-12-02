/** Log outbound/inbound HTTP as copy-paste curl in the dev server console. */
export function debugHttpEnabled(): boolean {
  return (
    process.env.DEBUG_HTTP === "true" ||
    process.env.NODE_ENV !== "production"
  );
}

function shellEscapeSingleQuoted(value: string): string {
  return value.replace(/'/g, `'\\''`);
}

export function logCurl(
  label: string,
  opts: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: unknown;
  },
): void {
  if (!debugHttpEnabled()) return;

  const parts: string[] = [`\n# --- ${label} ---`, `curl -X ${opts.method} '${opts.url}'`];

  for (const [key, value] of Object.entries(opts.headers ?? {})) {
    parts.push(`  -H '${shellEscapeSingleQuoted(`${key}: ${value}`)}'`);
  }

  if (opts.body !== undefined) {
    const json = JSON.stringify(opts.body);
    parts.push(`  -d '${shellEscapeSingleQuoted(json)}'`);
  }

  console.log(parts.join(" \\\n"));
}

export function logSql(label: string, query: string, params: unknown[]): void {
  if (!debugHttpEnabled()) return;
  console.log(`\n# --- ${label} (postgres via Drizzle) ---`);
  console.log(query);
  console.log("params:", params);
}

export function logStep(label: string, detail: Record<string, unknown>): void {
  if (!debugHttpEnabled()) return;
  console.log(`\n[onboarding] ${label}`, detail);
}