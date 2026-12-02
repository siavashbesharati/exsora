import { redirect } from "next/navigation";

export default function OwnerStepRedirect() {
  redirect("/start/preview");
}