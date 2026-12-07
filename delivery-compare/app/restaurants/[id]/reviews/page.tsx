import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import ReviewSortMenu from "@/components/ReviewSortMenu";
import { formatDate } from "@/lib/format";
import { getPlatformName, platformTone } from "@/lib/platforms";
import { getAverageRating, getMenu } from "@/lib/restaurants";
import { parseReviewSort, reviewSortOptions } from "@/lib/reviews";
import { getRestaurant, getReviews } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

type ReviewsPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    sort?: string | string[];
    // 있으면 그 메뉴를 주문한 사람들의 리뷰만 보여 준다.
    menu?: string | string[];
  }>;
};

export default async function ReviewsPage({
  params,
  searchParams,
}: ReviewsPageProps) {
  const { id } = await params;
  const { sort, menu: menuParam } = await searchParams;
  const restaurant = /^\d+$/.test(id) ? getRestaurant(Number(id)) : undefined;

  if (!restaurant) {
    notFound();
  }

  const currentSort = parseReviewSort(Array.isArray(sort) ? sort[0] : sort);
  // 없는 메뉴 번호는 무시하고 가게 전체 리뷰를 보여 준다.
  const menuText = Array.isArray(menuParam) ? menuParam[0] : menuParam;
  const menu =
    menuText && /^\d+$/.test(menuText)
      ? getMenu(restaurant, Number(menuText))
      : undefined;
  const reviews = getReviews(restaurant.id, currentSort, menu?.id);
  const rating = getAverageRating(restaurant);

  return (
    <main className="space-y-6">
      <nav>
        <BackButton
          fallbackHref={
            menu
              ? `/restaurants/${restaurant.id}/menus/${menu.id}`
              : `/restaurants/${restaurant.id}`
          }
        />
      </nav>

      <header className="space-y-1">
        {menu ? (
          <>
            <h1 className="text-2xl font-bold">{menu.name} 리뷰</h1>
            <p className="text-sm text-gray-600">
              {restaurant.name}에서 이 메뉴를 주문한 분들의 리뷰만 보여 줍니다.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold">{restaurant.name} 종합 리뷰</h1>
            <p className={rating === null ? "font-bold text-gray-500" : "font-bold text-[#ff7a00]"}>
              {rating === null ? "평점 없음" : `★ ${rating.toFixed(1)}`}
            </p>
            <p className="text-sm text-gray-600">
              배달의민족, 쿠팡이츠, 요기요 리뷰를 모두 보여 줍니다.
            </p>
          </>
        )}
      </header>

      <ReviewSortMenu
        restaurantId={restaurant.id}
        currentSort={currentSort}
        options={reviewSortOptions}
        menuId={menu?.id}
      />

      <section aria-labelledby="review-list-heading" className="space-y-2">
        <h2 id="review-list-heading" className="text-lg font-bold">
          리뷰 {reviews.length}개
        </h2>
        {reviews.length === 0 ? (
          <p className="text-gray-500">리뷰가 없습니다</p>
        ) : (
          <ul className="space-y-2">
            {reviews.map((review) => {
              const orderedMenus = review.orderedMenus.flatMap((item) => {
                const menu = getMenu(restaurant, item.menuId);
                return menu
                  ? [{ menuId: item.menuId, name: menu.name, quantity: item.quantity }]
                  : [];
              });

              return (
                <li
                  key={review.id}
                  className="space-y-2 rounded-2xl border border-[#b5b5b5] bg-white p-4"
                >
                  <p className="flex items-center gap-2 text-sm">
                    <span className="font-bold text-[#ff7a00]">★ {review.rating}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold text-white ${platformTone[review.platformId].solid}`}
                    >
                      {getPlatformName(review.platformId)}
                    </span>
                    <time
                      dateTime={review.createdAt}
                      className="ml-auto text-gray-500"
                    >
                      {formatDate(review.createdAt)}
                    </time>
                  </p>
                  {orderedMenus.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5">
                      {orderedMenus.map((item) => (
                        <li
                          key={item.menuId}
                          className="inline-flex items-center rounded-full border border-[#b5b5b5] bg-white text-sm"
                        >
                          <span className="px-3 py-1">{item.name}</span>
                          <span className="border-l border-[#f0f0f0] px-2.5 py-1 font-bold">
                            {item.quantity}개
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p>{review.content}</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
