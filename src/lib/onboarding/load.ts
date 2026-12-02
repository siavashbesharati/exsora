import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  activationAmountRials,
  onboardingSessions,
  products,
  type Product,
  tenants,
} from "@/db/schema";
import { getUserSession } from "@/lib/auth/session";
import { serializeProduct, type SerializedProduct } from "@/lib/format/money";
import { getTenantOwnerUser } from "@/lib/tenants/queries";
import { getOnboardingSession } from "@/lib/onboarding/session";
import type { WizardStepKey } from "@/lib/constants";

export type OnboardingState = {
  session: {
    id: string;
    currentStep: WizardStepKey;
    tenantId: string;
    expiresAt: string;
  };
  tenant: {
    id: string;
    slug: string;
    status: string;
    displayName: string;
    biography: string;
    profileImageUrl: string | null;
    instagramUsername: string;
    phoneVerified: boolean;
  };
  products: SerializedProduct<Product>[];
  stats: {
    total: number;
    ready: number;
    incomplete: number;
  };
  activation: {
    amountToman: number;
  };
  owner: {
    firstName: string | null;
    lastName: string | null;
  } | null;
  authenticated: boolean;
};

export async function loadOnboardingState(): Promise<OnboardingState | null> {
  const session = await getOnboardingSession({ touchDb: true });
  if (!session) return null;

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, session.tenantId))
    .limit(1);
  if (!tenant) return null;

  const productRows = await db
    .select()
    .from(products)
    .where(eq(products.tenantId, tenant.id))
    .orderBy(asc(products.sortOrder));

  const ready = productRows.filter((p) => p.status === "ready").length;
  const auth = await getUserSession();
  const owner =
    auth?.tenantId === tenant.id ? await getTenantOwnerUser(tenant.id) : null;

  const amount = activationAmountRials();

  return {
    session: {
      id: session.id,
      currentStep: session.currentStep as WizardStepKey,
      tenantId: session.tenantId,
      expiresAt: session.expiresAt.toISOString(),
    },
    tenant: {
      id: tenant.id,
      slug: tenant.slug,
      status: tenant.status,
      displayName: tenant.displayName,
      biography: tenant.biography,
      profileImageUrl: tenant.profileImageUrl,
      instagramUsername: tenant.instagramUsername,
      phoneVerified: tenant.phoneVerified,
    },
    products: productRows.map(serializeProduct),
    stats: {
      total: productRows.length,
      ready,
      incomplete: productRows.length - ready,
    },
    activation: {
      amountToman: Number(amount / BigInt(10)),
    },
    owner: owner
      ? { firstName: owner.firstName, lastName: owner.lastName }
      : null,
    authenticated: Boolean(auth && auth.tenantId === tenant.id),
  };
}

const STEP_ORDER: WizardStepKey[] = [
  "instagram",
  "preview",
  "products",
  "phone",
  "owner",
  "payment",
  "success",
];

export function stepIndex(step: WizardStepKey) {
  return STEP_ORDER.indexOf(step);
}

export async function advanceOnboardingStep(target: WizardStepKey) {
  const state = await loadOnboardingState();
  if (!state) return { ok: false as const, error: "نشست منقضی شده" };

  const currentIdx = stepIndex(state.session.currentStep);
  const targetIdx = stepIndex(target);
  if (targetIdx < 0) return { ok: false as const, error: "مرحله نامعتبر" };
  if (targetIdx < currentIdx) {
    return { ok: false as const, error: "بازگشت به مرحله قبلی مجاز نیست" };
  }

  if (target === "owner" && !state.tenant.phoneVerified) {
    return { ok: false as const, error: "ابتدا موبایل را تأیید کنید" };
  }

  if (target === "payment") {
    if (!state.tenant.phoneVerified) {
      return { ok: false as const, error: "ابتدا موبایل را تأیید کنید" };
    }
    if (!state.owner?.firstName || !state.owner?.lastName) {
      return { ok: false as const, error: "نام مالک ثبت نشده است" };
    }
  }

  if (target === "success" && state.tenant.status !== "active") {
    return { ok: false as const, error: "فروشگاه هنوز فعال نشده" };
  }

  if (targetIdx > currentIdx + 1) {
    return { ok: false as const, error: "مراحل را به‌ترتیب طی کنید" };
  }

  if (targetIdx === currentIdx) {
    return { ok: true as const };
  }

  await db
    .update(onboardingSessions)
    .set({ currentStep: target })
    .where(eq(onboardingSessions.id, state.session.id));

  return { ok: true as const };
}