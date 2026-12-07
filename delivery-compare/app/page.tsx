import CategoryBoxes from "@/components/CategoryBoxes";
import PlatformCouponColumns from "@/components/PlatformCouponColumns";
import SearchBar from "@/components/SearchBar";
import { getSnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default function Home() {
  const snapshot = getSnapshot();

  return (
    <main className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-bold text-[#00988c]">배달 3사 가격 비교</p>
        <h1 className="text-lg font-bold leading-snug">{snapshot.locationLabel}</h1>
        <p className="text-xs text-gray-500">{snapshot.capturedAt}</p>
      </header>
      <CategoryBoxes />
      <SearchBar />
      <PlatformCouponColumns />
    </main>
  );
}
