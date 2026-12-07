import Link from "next/link";
import { formatDiscount, getBestCoupon } from "@/lib/coupons";
import { formatDistance } from "@/lib/format";
import { platformTone, platforms } from "@/lib/platforms";
import RestaurantPhoto from "@/components/RestaurantPhoto";
import { getAverageRating, type Restaurant } from "@/lib/restaurants";

type RestaurantCardProps = {
  restaurant: Restaurant;
};

// 카드 높이를 고정하고 위(사진) 5 : 아래(글자) 3으로 나눈다.
// 글자 영역은 7:3이던 때와 같은 115.2px(7.2rem)이 되도록 전체 높이를 19.2rem(=7.2rem x 8/3)로 맞췄다.
export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const rating = getAverageRating(restaurant);

  return (
    <Link
      href={`/restaurants/${restaurant.id}`}
      className="grid h-[19.2rem] grid-rows-[5fr_3fr] overflow-hidden rounded-2xl border border-[#b5b5b5] bg-white"
    >
      <div className="min-h-0">
        <RestaurantPhoto restaurant={restaurant} />
      </div>

      <div className="min-h-0 space-y-1 overflow-hidden p-2">
        <p className="truncate font-bold">{restaurant.name}</p>
        <p className="text-sm text-gray-500">
          {rating === null ? (
            "평점 없음"
          ) : (
            <span className="font-bold text-[#ff7a00]">★ {rating.toFixed(1)}</span>
          )}
          {" · "}
          {formatDistance(restaurant.distanceMeters)}
        </p>
        <ul className="grid grid-cols-3 gap-2 text-xs">
          {platforms.map((platform) => {
            const coupon = getBestCoupon(restaurant.coupons, platform.id);

            return (
              <li key={platform.id} className="min-w-0">
                <p className={`truncate text-[11px] font-bold ${platformTone[platform.id].text}`}>
                  {platform.name}
                </p>
                {coupon ? (
                  <p className="text-sm font-bold">{formatDiscount(coupon)}</p>
                ) : (
                  <p className="text-sm text-gray-400">쿠폰 없음</p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Link>
  );
}
