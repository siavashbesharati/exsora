const AUTOMATION_URL =
  process.env.BOXAPI_AUTOMATION_BASE ?? "https://api.sendbox.chat/api/v1";

type JsonObject = Record<string, unknown>;

export class BoxApiAutomationError extends Error {
  status?: number;
  body?: unknown;
  constructor(message: string, status?: number, body?: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

function clean(o: JsonObject): JsonObject {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== null),
  );
}

function apiKey(): string {
  const key = process.env.BOXAPI_API_KEY?.trim();
  if (!key) throw new BoxApiAutomationError("BOXAPI_API_KEY is not set");
  return key;
}

async function request(
  method: string,
  path: string,
  body?: JsonObject,
  query?: Record<string, string | number | undefined>,
): Promise<unknown> {
  const qs = new URLSearchParams(
    clean(query ?? {}) as Record<string, string>,
  ).toString();
  const url = AUTOMATION_URL.replace(/\/+$/, "") + path + (qs ? `?${qs}` : "");

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "exsora-commerce/1.0",
    "X-Api-Key": apiKey(),
  };
  if (body) headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(clean(body)) : undefined,
    redirect: "manual",
    signal: AbortSignal.timeout(30_000),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new BoxApiAutomationError(
      `HTTP ${res.status} from ${path}`,
      res.status,
      text,
    );
  }

  let out: { success?: boolean; message?: string; status_code?: number; data?: { event_id?: string; instagram_oauth_url?: string; accepted?: boolean } } & JsonObject;
  try {
    out = JSON.parse(text) as typeof out;
  } catch {
    throw new BoxApiAutomationError(`non-JSON from ${path}`, res.status, text);
  }

  if (out?.success === false) {
    throw new BoxApiAutomationError(
      String(out.message ?? "request failed"),
      out.status_code,
      out,
    );
  }

  return out;
}

export type BoxApiAccount = {
  id: string;
  username?: string;
  instagram_user_id?: string;
  is_active?: boolean;
  expires_at?: string | null;
  profile_photo?: string | null;
};

export async function boxApiInfo(): Promise<{
  instagram_oauth_url?: string;
  login_redirect_url?: string;
  accounts?: BoxApiAccount[];
}> {
  const out = (await request("GET", "/service/info")) as {
    data?: {
      instagram_oauth_url?: string;
      login_redirect_url?: string;
      accounts?: BoxApiAccount[];
    };
  };
  return out?.data ?? (out as { instagram_oauth_url?: string });
}

export async function boxApiAccounts(page = 1): Promise<BoxApiAccount[]> {
  const out = (await request("GET", "/service/accounts", undefined, {
    page,
  })) as {
    data?: BoxApiAccount[] | { data?: BoxApiAccount[] };
    pagination?: unknown;
  };
  const data = out?.data;
  if (Array.isArray(data)) return data;
  if (data && Array.isArray((data as { data?: BoxApiAccount[] }).data)) {
    return (data as { data: BoxApiAccount[] }).data;
  }
  return [];
}

export async function boxApiAction(
  name: string,
  body: JsonObject,
): Promise<string | null> {
  const out = (await request("POST", `/service/actions/${name}`, body)) as {
    data?: { event_id?: string };
  };
  return out?.data?.event_id ?? null;
}

export function privateReply(
  accountId: string,
  commentId: string,
  message: string,
  buttons?: JsonObject[],
) {
  return boxApiAction(
    "private_reply",
    clean({
      account_id: accountId,
      comment_id: commentId,
      message,
      buttons,
    }),
  );
}

export function sendMessage(
  accountId: string,
  recipientId: string,
  message: string,
  extra?: JsonObject,
) {
  return boxApiAction(
    "send_message",
    clean({
      account_id: accountId,
      recipient_id: recipientId,
      message,
      ...extra,
    }),
  );
}

export function followStatus(accountId: string, customerId: string) {
  return boxApiAction("follow_status", {
    account_id: accountId,
    customer_id: customerId,
  });
}

export function sendGenericTemplate(
  accountId: string,
  recipientId: string,
  elements: JsonObject[],
  extra?: JsonObject,
) {
  return boxApiAction(
    "send_generic_template",
    clean({
      account_id: accountId,
      recipient_id: recipientId,
      elements,
      ...extra,
    }),
  );
}

export async function setAccountActive(
  accountId: string,
  isActive: boolean,
): Promise<void> {
  await request("PUT", `/service/accounts/${accountId}`, { is_active: isActive });
}

export type BoxApiActionLogItem = {
  event_id?: string;
  event_type?: string;
  account_id?: string;
  status?: string;
  error_message?: string | null;
  processed_at?: string | null;
  failed_at?: string | null;
  dead_lettered_at?: string | null;
  created_at?: string;
  payload?: unknown;
};

export async function boxApiActionLogs(options?: {
  eventId?: string;
  page?: number;
}): Promise<BoxApiActionLogItem[]> {
  const out = (await request("GET", "/service/actions/logs", undefined, {
    event_id: options?.eventId,
    page: options?.page ?? 1,
  })) as {
    data?: BoxApiActionLogItem[] | { data?: BoxApiActionLogItem[] };
  };
  const data = out?.data;
  if (Array.isArray(data)) return data;
  if (data && Array.isArray((data as { data?: BoxApiActionLogItem[] }).data)) {
    return (data as { data: BoxApiActionLogItem[] }).data;
  }
  return [];
}