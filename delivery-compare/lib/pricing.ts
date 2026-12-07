import { foodTotal, type CartLine } from "@/lib/cart";
import type { Coupon } from "@/lib/coupons";
import { platforms, type PlatformId } from "@/lib/platforms";
import type { Restaurant } from "@/lib/restaurants";
import type { Subscription } from "@/lib/subscriptions";

export type QuoteStatus = "ok" | "notSold" | "belowMin" | "noFee";

export type AppliedCoupon = {
  title: string;
  discount: number;
  minOrder: number | null;
};

export type SkippedCoupon = {
  title: string;
  reason: string;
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
  appliedCoupons: AppliedCoupon[];
  couponDiscount: number;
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
  lines: Pick<CartLine, "quantity" | "options" | "price">[];
  enabled: readonly PlatformId[];
  subscriptions: readonly Subscription[];
};

function subscriptionFor(input: QuoteInput, platformId: PlatformId): Subscription | undefined {
  return input.subscriptions.find((subscription) => subscription.platformId === platformId);
}

const emptyQuote = {
  subscriptionApplied: false,
  subscriptionDiscount: 0,
  appliedCoupons: [] as AppliedCoupon[],
  couponDiscount: 0,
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

function blockReason(
  coupon: Coupon,
  menuPrice: number,
  subscriptionEnabled: boolean,
): string | null {
  const minOrder = coupon.minOrder ?? 0;

  if (menuPrice < minOrder) {
    return `메뉴 ${minOrder.toLocaleString("ko-KR")}원 이상`;
  }

  if (coupon.requiresSubscription && !subscriptionEnabled) {
    return "구독을 켜야 쓸 수 있습니다";
  }

  if (subscriptionEnabled && coupon.stackableWithSubscription === false) {
    return "구독과 함께 쓸 수 없습니다";
  }

  return null;
}

// 조건에 맞는 쿠폰 중 일반 쿠폰은 가장 많이 깎이는 하나, 중복 쿠폰은 그 위에 더한다.
function pickCoupons(
  coupons: Coupon[],
  platformId: PlatformId,
  menuPrice: number,
  deliveryFee: number,
  subscriptionEnabled: boolean,
): {
  applied: AppliedCoupon[];
  discount: number;
  finalPrice: number;
  skipped: SkippedCoupon[];
} {
  const skipped: SkippedCoupon[] = [];
  const exclusive: Coupon[] = [];
  const stacking: Coupon[] = [];

  for (const coupon of coupons) {
    if (coupon.platformId !== platformId) {
      continue;
    }

    const reason = blockReason(coupon, menuPrice, subscriptionEnabled);

    if (reason) {
      skipped.push({ title: coupon.title, reason });
      continue;
    }

    if (coupon.stacksWithCoupons) {
      stacking.push(coupon);
    } else {
      exclusive.push(coupon);
    }
  }

  const payable = menuPrice + deliveryFee;
  const discountOf = (coupon: Coupon, room: number) =>
    Math.min(couponDiscount(coupon, couponBase(coupon, menuPrice, deliveryFee)), room);

  let chosen: Coupon | null = null;
  let chosenDiscount = 0;

  for (const coupon of exclusive) {
    const discount = discountOf(coupon, payable);

    if (chosen === null || discount > chosenDiscount) {
      chosen = coupon;
      chosenDiscount = discount;
    }
  }

  const applied: AppliedCoupon[] = [];
  let remaining = payable;

  if (chosen && chosenDiscount > 0) {
    applied.push({
      title: chosen.title,
      discount: chosenDiscount,
      minOrder: chosen.minOrder ?? null,
    });
    remaining -= chosenDiscount;
  }

  const stackingBySize = [...stacking].sort(
    (a, b) => discountOf(b, payable) - discountOf(a, payable),
  );

  for (const coupon of stackingBySize) {
    const discount = discountOf(coupon, remaining);

    if (discount <= 0) {
      continue;
    }

    applied.push({
      title: coupon.title,
      discount,
      minOrder: coupon.minOrder ?? null,
    });
    remaining -= discount;
  }

  return {
    applied,
    discount: payable - remaining,
    finalPrice: remaining,
    skipped,
  };
}

function quotePlatform(
  platformId: PlatformId,
  input: QuoteInput,
): PlatformQuote {
  const menuPrice = foodTotal(input.lines);
  const subscription = subscriptionFor(input, platformId);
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

  const subscriptionEnabled = input.enabled.includes(platformId);

  if (!delivery) {
    const picked = pickCoupons(
      input.restaurant.coupons,
      platformId,
      menuPrice,
      0,
      subscriptionEnabled,
    );

    return {
      platformId,
      status: "noFee",
      menuPrice,
      minOrder: null,
      deliveryFee: null,
      subscriptionName: subscription?.name ?? null,
      subscriptionApplied: false,
      subscriptionDiscount: 0,
      appliedCoupons: picked.applied,
      couponDiscount: picked.discount,
      skippedCoupons: picked.skipped,
      finalPrice: null,
      lowest: false,
    };
  }

  const deliveryFee = delivery.fee;
  const minOrder = delivery.minOrder ?? null;

  if (minOrder !== null && menuPrice < minOrder) {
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
  const picked = pickCoupons(
    input.restaurant.coupons,
    platformId,
    menuPrice,
    subscriptionResult.fee,
    subscriptionEnabled,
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
    appliedCoupons: picked.applied,
    couponDiscount: picked.discount,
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

    const subscription = subscriptionFor(input, platform.id);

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
