import Link from "next/link";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import MenuOrder from "@/components/MenuOrder";
import Photo from "@/components/Photo";
import { getMenu } from "@/lib/restaurants";
import { getRestaurant, getReviews } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

type MenuPageProps = {
  params: Promise<{ id: string; menuId: string }>;
};

// 메뉴정보 탭. 모든 메뉴가 이 화면 하나를 돌려 쓴다. 주소의 번호로 메뉴만 바뀐다.
export default async function MenuPage({ params }: MenuPageProps) {
  const { id, menuId } = await params;
  const restaurant = /^\d+$/.test(id) ? getRestaurant(Number(id)) : undefined;
  const menu =
    restaurant && /^\d+$/.test(menuId)
      ? getMenu(restaurant, Number(menuId))
      : undefined;

  if (!restaurant || !menu) {
    notFound();
  }

  const reviewCount = getReviews(restaurant.id, "latest", menu.id).length;

  return (
    // 아래에 붙는 카트 버튼에 내용이 가리지 않도록 아래 여백을 준다.
    <main className="space-y-6 pb-28">
      <nav>
        <BackButton fallbackHref={`/restaurants/${restaurant.id}`} />
      </nav>

      <header className="space-y-2">
        <div className="aspect-video overflow-hidden rounded-2xl border border-[#b5b5b5]">
          <Photo url={menu.photoUrl} alt={`${menu.name} 사진`} />
        </div>
        <h1 className="text-2xl font-bold">{menu.name}</h1>
        <p className="text-gray-700">
          {menu.description ?? "메뉴 정보가 없습니다"}
        </p>
        {/* 이 메뉴를 주문한 분들의 리뷰만 모은 리뷰 탭으로 간다. */}
        <Link
          href={`/restaurants/${restaurant.id}/reviews?menu=${menu.id}`}
          className="inline-block rounded-full border border-[#b5b5b5] bg-white px-3 py-1 text-sm"
        >
          리뷰 {reviewCount}개 &gt;
        </Link>
      </header>

      {/* menu를 바꿔 끼우면 수량과 선택 상태를 처음부터 다시 시작한다. */}
      <MenuOrder key={menu.id} restaurantId={restaurant.id} menu={menu} />
    </main>
  );
}
