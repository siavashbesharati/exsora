import { LoadingBlock } from "@/components/ui/Loading";

export default function StoreLoading() {
  return (
    <div className="min-h-dvh bg-white px-4 py-16">
      <LoadingBlock label="بارگذاری فروشگاه…" minHeight="12rem" />
    </div>
  );
}