import type { PlatformId } from "@/lib/platforms";
import { getCollectedCoupons, type CollectedCoupon } from "@/lib/snapshot";

export type Coupon = {
  id: number;
  platformId: PlatformId;
  title: string;
  // amount: 정액(원), percent: 정률(%)
  discountType: "amount" | "percent";
  discountValue: number;
  // 비율·정액을 적용하는 기준. 없으면 메뉴 가격만.
  appliesTo?: "menu" | "menuAndDelivery";
  // true면 배달비에서만 뺀다.
  deliveryOnly?: boolean;
  // 메뉴 가격이 이 금액보다 낮으면 쓰지 않는다.
  minOrder?: number;
  // false면 그 앱 구독이 켜진 주문에는 쓰지 않는다. 없으면 구독과 함께 쓸 수 있다.
  stackableWithSubscription?: boolean;
  // true면 그 앱 구독을 켰을 때만 쓴다.
  requiresSubscription?: boolean;
  // true면 같은 주문의 다른 쿠폰 하나와 함께 쓴다. 없으면 쿠폰은 하나만 고른다.
  stacksWithCoupons?: boolean;
};

export const TOP_COUPON_COUNT = 5;

// 정액과 정률 쿠폰을 같은 기준으로 비교하기 위한 주문 금액(원).
// 가격 데이터가 들어오면 실제 주문 금액으로 바꾼다. 비교 기준은 이 상수 하나뿐이다.
export const REFERENCE_ORDER_AMOUNT = 20000;

// 주문 금액에서 이 쿠폰으로 실제 깎이는 금액.
export function getDiscountAmount(
  coupon: Coupon,
  orderAmount: number = REFERENCE_ORDER_AMOUNT,
): number {
  if (coupon.discountType === "amount") {
    return Math.min(coupon.discountValue, orderAmount);
  }

  return Math.floor((orderAmount * coupon.discountValue) / 100);
}

// 화면에 보여 줄 문구. 5,000원 또는 10%.
export function formatDiscount(coupon: Coupon): string {
  return coupon.discountType === "amount"
    ? `${coupon.discountValue.toLocaleString("ko-KR")}원`
    : `${coupon.discountValue}%`;
}

// 더 많이 깎이는 쿠폰이 앞에 오도록 정렬하는 비교 함수.
function compareByDiscount(a: Coupon, b: Coupon): number {
  return getDiscountAmount(b) - getDiscountAmount(a);
}

// 주어진 쿠폰들 중 해당 배달사에서 가장 많이 깎이는 쿠폰. 없으면 null.
export function getBestCoupon(
  coupons: Coupon[],
  platformId: PlatformId,
): Coupon | null {
  return coupons
    .filter((coupon) => coupon.platformId === platformId)
    .reduce<Coupon | null>(
      (best, coupon) =>
        best === null || compareByDiscount(coupon, best) < 0 ? coupon : best,
      null,
    );
}

// 그 배달사 안에서 기준 주문 금액 대비 할인율이 큰 쿠폰이 1위다.
// 빈 자리는 null. 화면은 배달사마다 이 다섯 칸만 읽는다.
export function getRankedCoupons(platformId: PlatformId): Array<CollectedCoupon | null> {
  const ranked = getCollectedCoupons()
    .filter((entry) => entry.coupon.platformId === platformId)
    .sort((a, b) => compareByDiscount(a.coupon, b.coupon))
    .slice(0, TOP_COUPON_COUNT);

  return Array.from({ length: TOP_COUPON_COUNT }, (_, index) => ranked[index] ?? null);
}
