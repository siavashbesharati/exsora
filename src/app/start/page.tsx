import { InstagramStartForm } from "@/components/wizard/InstagramStartForm";
import { redirectIfOnboardingInProgress } from "@/lib/onboarding/guard";

export default async function StartPage() {
  await redirectIfOnboardingInProgress();
  return <InstagramStartForm />;
}