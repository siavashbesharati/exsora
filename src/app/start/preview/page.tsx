import { Suspense } from "react";
import { PreviewFinalizeHandler } from "@/components/wizard/PreviewFinalizeHandler";
import { PreviewStoreExperience } from "@/components/wizard/PreviewStoreExperience";
import { requireOnboardingAtStep } from "@/lib/onboarding/guard";
import { ensurePreviewPrices } from "@/lib/onboarding/preview-prices";
import { refreshTenantProfileImageIfNeeded } from "@/lib/onboarding/refresh-profile-image";

export default async function PreviewPage() {
  const state = await requireOnboardingAtStep("preview");
  await ensurePreviewPrices(state.tenant.id);
  await refreshTenantProfileImageIfNeeded(state.tenant.id);

  const stateFresh = await requireOnboardingAtStep("preview");
  const cards = stateFresh.products.map((p) => ({
    id: p.id,
    title: p.title,
    coverUrl: p.coverUrl,
    status: p.status,
    priceTomanLabel: p.priceTomanLabel,
    priceToman: p.priceToman,
    slug: stateFresh.tenant.slug,
    showIncomplete: false,
  }));

  return (
    <>
      <Suspense fallback={null}>
        <PreviewFinalizeHandler
          activationToman={stateFresh.activation.amountToman}
        />
      </Suspense>
      <PreviewStoreExperience
      displayName={stateFresh.tenant.displayName}
      username={stateFresh.tenant.instagramUsername}
      biography={stateFresh.tenant.biography}
      profileImageUrl={stateFresh.tenant.profileImageUrl}
      productCount={stateFresh.stats.total}
      products={cards}
      activationToman={stateFresh.activation.amountToman}
    />
    </>
  );
}