import { redirect } from "next/navigation";

export default async function PaymentStepRedirect({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const { result } = await searchParams;
  if (result === "failed" || result === "invalid" || result === "pending") {
    redirect("/start/preview");
  }
  redirect("/start/preview?finalize=1");
}