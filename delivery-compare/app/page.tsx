import PlatformCouponColumns from "@/components/PlatformCouponColumns";
import SearchBar from "@/components/SearchBar";

export default function Home() {
  return (
    <main className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">배달 3사 가격 비교</h1>
        <p className="text-sm text-gray-600">기준 위치와 시각: 아직 정해지지 않음</p>
      </header>
      <SearchBar />
      <PlatformCouponColumns />
    </main>
  );
}
