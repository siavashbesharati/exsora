import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import {
  onboardingSessions,
  products,
  tenants,
} from "@/db/schema";
import {
  fetchInstagramMedia,
  fetchInstagramProfile,
} from "@/lib/instagram/boxapi";
import { parseInstagramUsername } from "@/lib/instagram/parse";
import { logCurl, logStep } from "@/lib/debug/http-log";
import { pathForStep } from "@/lib/onboarding/paths";
import { ensurePreviewPrices } from "@/lib/onboarding/preview-prices";
import {
  getOnboardingSession,
  onboardingExpiresAt,
  refreshOnboardingSessionInRoute,
  setOnboardingCookie,
} from "@/lib/onboarding/session";
import { ONBOARDING_COOKIE, type WizardStepKey } from "@/lib/constants";
import { cookies } from "next/headers";

const bodySchema = z.object({
  instagramUrl: z.string().min(1),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "لینک نامعتبر" }, { status: 400 });
  }

  const username = parseInstagramUsername(parsed.data.instagramUrl);
  if (!username) {
    return NextResponse.json(
      { error: "لینک یا نام کاربری اینستاگرام را درست وارد کنید" },
      { status: 400 },
    );
  }

  const appUrl = process.env.APP_URL ?? "http://localhost:3100";
  logCurl("Your app — POST /api/onboarding/instagram (same as browser button)", {
    method: "POST",
    url: `${appUrl}/api/onboarding/instagram`,
    headers: { "Content-Type": "application/json" },
    body: { instagramUrl: parsed.data.instagramUrl },
  });
  logStep("parsed instagram username", {
    input: parsed.data.instagramUrl,
    username,
  });

  try {
    const activeSession = await getOnboardingSession();
    if (activeSession) {
      const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.id, activeSession.tenantId))
        .limit(1);
      if (
        tenant?.slug === username &&
        tenant.status !== "active" &&
        tenant.status !== "suspended"
      ) {
        const jar = await cookies();
        const token = jar.get(ONBOARDING_COOKIE)?.value;
        if (token) {
          await refreshOnboardingSessionInRoute(activeSession.id, token);
        }
        logStep("resume existing onboarding", {
          slug: username,
          step: activeSession.currentStep,
        });
        return NextResponse.json({
          resumed: true,
          tenantId: tenant.id,
          slug: username,
          currentStep: activeSession.currentStep,
          redirect: pathForStep(
            activeSession.currentStep as WizardStepKey,
          ),
        });
      }
    }

    const profile = await fetchInstagramProfile(username);
    const media = await fetchInstagramMedia(username);

    logStep("boxapi ok, loading tenant", { slug: username });

    const existing = await db
      .select()
      .from(tenants)
      .where(eq(tenants.slug, username))
      .limit(1);
    let tenantId: string;

    if (existing[0]) {
      tenantId = existing[0].id;
      await db
        .update(tenants)
        .set({
          displayName: profile.displayName,
          biography: profile.biography,
          profileImageUrl: profile.profileImageUrl,
          externalUrl: profile.externalUrl,
          status: "preview",
          updatedAt: new Date(),
        })
        .where(eq(tenants.id, tenantId));
      await db.delete(products).where(eq(products.tenantId, tenantId));
    } else {
      const [row] = await db
        .insert(tenants)
        .values({
          slug: username,
          instagramUsername: username,
          displayName: profile.displayName,
          biography: profile.biography,
          profileImageUrl: profile.profileImageUrl,
          externalUrl: profile.externalUrl,
          status: "preview",
        })
        .returning({ id: tenants.id });
      tenantId = row.id;
    }

    if (media.length) {
      await db.insert(products).values(
        media.map((m) => ({
          tenantId,
          title: m.title,
          description: m.description,
          coverUrl: m.coverUrl,
          instagramMediaId: m.instagramMediaId,
          sortOrder: m.sortOrder,
          status: "incomplete" as const,
        })),
      );
    }

    await ensurePreviewPrices(tenantId);

    const token = nanoid(32);
    const expiresAt = onboardingExpiresAt();
    await db.insert(onboardingSessions).values({
      token,
      tenantId,
      currentStep: "preview",
      expiresAt,
    });

    await setOnboardingCookie(token);

    return NextResponse.json({
      tenantId,
      slug: username,
      productCount: media.length,
    });
  } catch (e) {
    console.error("[onboarding/instagram] error", e);
    const message =
      e instanceof Error ? e.message : "خطا در دریافت اطلاعات اینستاگرام";
    const detail =
      e && typeof e === "object" && "message" in e
        ? String((e as { message?: string }).message)
        : String(e);
    return NextResponse.json(
      {
        error: message,
        ...(process.env.DEBUG_HTTP === "true" ||
        process.env.NODE_ENV !== "production"
          ? { debug: detail }
          : {}),
      },
      { status: 502 },
    );
  }
}