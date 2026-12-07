import { foodTotal, type CartLine } from "@/lib/cart";
import type { Coupon } from "@/lib/coupons";
import { platforms, type PlatformId } from "@/lib/platforms";
import type { Restaurant } from "@/lib/restaurants";
import { getSubscription, type Subscription } from "@/lib/subscriptions";

export type QuoteStatus = "ok" | "notSold" | "belowMin";

export type SkippedCoupon = {
  title: string;
  minOrder: number;
};

export type PlatformQuote = {
  platformId: PlatformId;
  status: QuoteStatus;
  menuPrice: number | null;
  minOrder: number | null;
  deliveryFee: number | null;
  subscriptionName: string | null;
  subscriptionApplied: boolean;
  subscriptionDiscount: number;
  couponTitle: string | null;
  couponDiscount: number;
  couponMinOrder: number | null;
  skippedCoupons: SkippedCoupon[];
  finalPrice: number | null;
  lowest: boolean;
};

export type SubscriptionTip = {
  names: string[];
  price: number;
};

type QuoteInput = {
  restaurant: Pick<Restaurant, "coupons" | "delivery">;
  lines: Pick<CartLine, "quantity" | "options" | "prices">[];
  enabled: readonly PlatformId[];
};

const emptyQuote = {
  subscriptionApplied: false,
  subscriptionDiscount: 0,
  couponTitle: null,
  couponDiscount: 0,
  couponMinOrder: null,
  skippedCoupons: [] as SkippedCoupon[],
  finalPrice: null,
  lowest: false,
};

// 구독이 켜져 있고 최소 금액을 넘으면 배달비에서 할인을 뺀다. 배달비는 0원 아래로 내려가지 않는다.
function applySubscription(
  subscription: Subscription | undefined,
  enabled: boolean,
  menuPrice: number,
  deliveryFee: number,
): { applied: boolean; discount: number; fee: number } {
  if (!subscription || !enabled || menuPrice < subscription.minOrder) {
    return { applied: false, discount: 0, fee: deliveryFee };
  }

  const discount =
    subscription.deliveryDiscountType === "free"
      ? deliveryFee
      : subscription.deliveryDiscountType === "amount"
        ? Math.min(subscription.deliveryDiscountValue, deliveryFee)
        : Math.min(
            deliveryFee,
            Math.floor((deliveryFee * subscription.deliveryDiscountValue) / 100),
          );

  return { applied: true, discount, fee: deliveryFee - discount };
}

function couponBase(coupon: Coupon, menuPrice: number, deliveryFee: number): number {
  if (coupon.deliveryOnly) {
    return deliveryFee;
  }

  if (coupon.appliesTo === "menuAndDelivery") {
    return menuPrice + deliveryFee;
  }

  return menuPrice;
}

function couponDiscount(coupon: Coupon, base: number): number {
  if (base <= 0) {
    return 0;
  }

  if (coupon.discountType === "amount") {
    return Math.min(coupon.discountValue, base);
  }

  return Math.floor((base * coupon.discountValue) / 100);
}

// 한 앱에서 최종 금액이 가장 낮은 쿠폰 하나. 쿠폰은 서로 겹쳐 쓰지 않는다.
function pickCoupon(
  coupons: Coupon[],
  platformId: PlatformId,
  menuPrice: number,
  deliveryFee: number,
  subscriptionApplied: boolean,
): {
  coupon: Coupon | null;
  discount: number;
  finalPrice: number;
  skipped: SkippedCoupon[];
} {
  let best = {
    coupon: null as Coupon | null,
    discount: 0,
    finalPrice: menuPrice + deliveryFee,
  };
  const skipped: SkippedCoupon[] = [];

  for (const coupon of coupons) {
    if (coupon.platformId !== platformId) {
      continue;
    }

    const minOrder = coupon.minOrder ?? 0;

    if (menuPrice < minOrder) {
      skipped.push({ title: coupon.title, minOrder });
      continue;
    }

    if (subscriptionApplied && coupon.stackableWithSubscription === false) {
      continue;
    }

    const discount = Math.min(
      couponDiscount(coupon, couponBase(coupon, menuPrice, deliveryFee)),
      menuPrice + deliveryFee,
    );
    const finalPrice = menuPrice + deliveryFee - discount;

    if (finalPrice < best.finalPrice) {
      best = { coupon, discount, finalPrice };
    }
  }

  return { ...best, skipped };
}

function quotePlatform(
  platformId: PlatformId,
  input: QuoteInput,
): PlatformQuote {
  const menuPrice = foodTotal(input.lines, platformId);
  const subscription = getSubscription(platformId);
  const delivery = input.restaurant.delivery[platformId];

  if (menuPrice === null) {
    return {
      platformId,
      status: "notSold",
      menuPrice: null,
      minOrder: delivery?.minOrder ?? null,
      deliveryFee: delivery?.fee ?? null,
      subscriptionName: subscription?.name ?? null,
      ...emptyQuote,
    };
  }

  const deliveryFee = delivery?.fee ?? 0;
  const minOrder = delivery?.minOrder ?? 0;

  if (menuPrice < minOrder) {
    return {
      platformId,
      status: "belowMin",
      menuPrice,
      minOrder,
      deliveryFee,
      subscriptionName: subscription?.name ?? null,
      ...emptyQuote,
    };
  }

  const subscriptionResult = applySubscription(
    subscription,
    input.enabled.includes(platformId),
    menuPrice,
    deliveryFee,
  );
  const picked = pickCoupon(
    input.restaurant.coupons,
    platformId,
    menuPrice,
    subscriptionResult.fee,
    subscriptionResult.applied,
  );

  return {
    platformId,
    status: "ok",
    menuPrice,
    minOrder,
    deliveryFee,
    subscriptionName: subscription?.name ?? null,
    subscriptionApplied: subscriptionResult.applied,
    subscriptionDiscount: subscriptionResult.discount,
    couponTitle: picked.coupon?.title ?? null,
    couponDiscount: picked.discount,
    couponMinOrder: picked.coupon?.minOrder ?? null,
    skippedCoupons: picked.skipped,
    finalPrice: picked.finalPrice,
    lowest: false,
  };
}

// 카트 전체의 배달사별 결제 금액. 켜진 구독만 그 앱 배달비에 반영한다.
export function quoteOrder(input: QuoteInput): PlatformQuote[] {
  const quotes = platforms.map((platform) => quotePlatform(platform.id, input));
  const available = quotes
    .map((quote) => quote.finalPrice)
    .filter((price): price is number => price !== null);
  const lowest = available.length > 0 ? Math.min(...available) : null;

  return quotes.map((quote) => ({
    ...quote,
    lowest: lowest !== null && quote.finalPrice === lowest,
  }));
}

// 지금 켜 둔 구독보다, 꺼 둔 구독 하나를 더 켰을 때 그 앱이 더 싸지면 그 구독을 알린다.
export function getSubscriptionTip(input: QuoteInput): SubscriptionTip | null {
  const current = quoteOrder(input)
    .map((quote) => quote.finalPrice)
    .filter((price): price is number => price !== null);
  const currentBest = current.length > 0 ? Math.min(...current) : null;

  if (currentBest === null) {
    return null;
  }

  const candidates: { name: string; price: number }[] = [];

  for (const platform of platforms) {
    if (input.enabled.includes(platform.id)) {
      continue;
    }

    const subscription = getSubscription(platform.id);

    if (!subscription) {
      continue;
    }

    const next = quoteOrder({
      ...input,
      enabled: [...input.enabled, platform.id],
    }).find((quote) => quote.platformId === platform.id);

    if (
      next?.status === "ok" &&
      next.finalPrice !== null &&
      next.finalPrice < currentBest
    ) {
      candidates.push({ name: subscription.name, price: next.finalPrice });
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  const bestPrice = Math.min(...candidates.map((candidate) => candidate.price));

  return {
    names: candidates
      .filter((candidate) => candidate.price === bestPrice)
      .map((candidate) => candidate.name),
    price: bestPrice,
  };
}
