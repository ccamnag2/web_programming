import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import PriceCompare from "@/components/PriceCompare";
import { getRestaurant, getSubscriptions } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

type ComparePageProps = {
  params: Promise<{ id: string }>;
};

// 가격 비교 탭. 가게마다 화면을 따로 만들지 않고, 그 가게 카트만 바꿔 끼운다.
export default async function ComparePage({ params }: ComparePageProps) {
  const { id } = await params;
  const restaurant = /^\d+$/.test(id) ? getRestaurant(Number(id)) : undefined;

  if (!restaurant) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <nav>
        <BackButton fallbackHref={`/restaurants/${restaurant.id}`} />
      </nav>

      <header className="space-y-1">
        <h1 className="text-2xl font-bold">{restaurant.name} 가격 비교</h1>
        <p className="text-sm text-gray-600">
          배달 카트에 담은 메뉴로 배달비, 쿠폰, 구독을 계산합니다.
        </p>
      </header>

      <PriceCompare restaurant={restaurant} subscriptions={getSubscriptions()} />
    </main>
  );
}
