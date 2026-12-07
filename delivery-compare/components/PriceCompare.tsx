"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";
import { getSubscriptionTip, quoteOrder, type PlatformQuote } from "@/lib/pricing";
import { getPlatformName, platformTone, platforms, type PlatformId } from "@/lib/platforms";
import type { Restaurant } from "@/lib/restaurants";
import { applyMenuPrices, foodTotal, type CartLine } from "@/lib/cart";
import {
  formatSubscriptionBenefit,
  type Subscription,
} from "@/lib/subscriptions";

type PriceCompareProps = {
  restaurant: Restaurant;
  subscriptions: Subscription[];
};

function currentLines(restaurant: Restaurant, lines: CartLine[]): CartLine[] {
  return applyMenuPrices(lines, [
    ...restaurant.popularMenus,
    ...restaurant.tabs.flatMap((tab) => tab.menus),
  ]);
}

function hasBatchim(word: string): boolean {
  const code = word.charCodeAt(word.length - 1);
  return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0;
}

function withSubject(word: string): string {
  return `${word}${hasBatchim(word) ? "이" : "가"}`;
}

function CouponLines({ quote }: { quote: PlatformQuote }) {
  if (quote.appliedCoupons.length === 0) {
    return (
      <div className="flex justify-between gap-3">
        <dt>쿠폰</dt>
        <dd>없음</dd>
      </div>
    );
  }

  return (
    <>
      {quote.appliedCoupons.map((coupon) => (
        <div key={coupon.title} className="flex justify-between gap-3">
          <dt>{coupon.title}</dt>
          <dd className="text-right">
            -{formatPrice(coupon.discount)}
            {coupon.minOrder ? (
              <span className="mt-0.5 block text-xs text-gray-500">
                {formatPrice(coupon.minOrder)} 이상
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </>
  );
}

function lowestSentence(names: string[]): string {
  if (names.length === 1) {
    return `지금은 ${withSubject(names[0])} 가장 쌉니다.`;
  }

  const last = names[names.length - 1];
  const rest = names.slice(0, -1).join(", ");
  const pair = hasBatchim(names[0]) ? "과" : "와";

  return names.length === 2
    ? `지금은 ${names[0]}${pair} ${withSubject(last)} 가장 쌉니다.`
    : `지금은 ${rest}, ${withSubject(last)} 가장 쌉니다.`;
}

export default function PriceCompare({ restaurant, subscriptions }: PriceCompareProps) {
  const { lines, ready, removeLine } = useCart();
  const [enabled, setEnabled] = useState<PlatformId[]>([]);
  const cart = currentLines(
    restaurant,
    lines.filter((line) => line.restaurantId === restaurant.id),
  );

  function toggleSubscription(platformId: PlatformId) {
    setEnabled((current) =>
      current.includes(platformId)
        ? current.filter((id) => id !== platformId)
        : [...current, platformId],
    );
  }

  if (!ready) {
    return null;
  }

  if (cart.length === 0) {
    return <p className="text-gray-500">배달 카트에 담긴 메뉴가 없습니다.</p>;
  }

  const quotes = quoteOrder({ restaurant, lines: cart, enabled, subscriptions });
  const tip = getSubscriptionTip({ restaurant, lines: cart, enabled, subscriptions });
  const lowest = quotes.filter((quote) => quote.lowest);

  return (
    <div className="space-y-6">
      <section aria-labelledby="cart-heading" className="space-y-2">
        <h2 id="cart-heading" className="text-lg font-bold">
          담긴 메뉴
        </h2>
        <ul className="space-y-2">
          {cart.map((line) => {
            const lineTotal = foodTotal([line]);

            return (
              <li
                key={line.key}
                className="space-y-1 rounded-2xl border border-[#b5b5b5] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <p>
                    <span className="font-bold">
                      {line.name} × {line.quantity}
                    </span>
                    <span className="mt-0.5 block font-bold">
                      {lineTotal === null ? "가격 확인 전" : formatPrice(lineTotal)}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => removeLine(line.key)}
                    className="cursor-pointer text-sm text-gray-600 underline"
                  >
                    빼기
                  </button>
                </div>
                {line.options.length > 0 && (
                  <ul className="text-sm text-gray-600">
                    {line.options.map((option) => (
                      <li key={`${option.groupId}-${option.optionId}`}>{option.name}</li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <fieldset className="space-y-3 rounded-2xl border border-[#b5b5b5] bg-white p-4">
        <legend className="px-1 font-bold">구독</legend>
        {subscriptions.map((subscription) => (
          <label
            key={subscription.platformId}
            className="flex cursor-pointer items-start gap-2"
          >
            <input
              type="checkbox"
              className="mt-1"
              checked={enabled.includes(subscription.platformId)}
              onChange={() => toggleSubscription(subscription.platformId)}
            />
            <span>
              <span className="font-bold">{subscription.name}</span>
              <span className="mt-0.5 block text-sm text-gray-600">
                월 {formatPrice(subscription.monthlyFee)} ·{" "}
                {formatSubscriptionBenefit(subscription)}
              </span>
            </span>
          </label>
        ))}
        <p className="text-sm text-gray-600">
          월 요금은 이번 주문 금액에 넣지 않습니다. 켠 앱의 배달비와 구독 쿠폰을 다시 계산합니다.
        </p>
      </fieldset>

      <section aria-labelledby="compare-result-heading" className="space-y-3">
        <h2 id="compare-result-heading" className="text-lg font-bold">
          결제 금액
        </h2>
        <p className="font-bold">
          {lowest.length === 0
            ? "주문할 수 있는 배달사가 없습니다."
            : lowestSentence(lowest.map((quote) => getPlatformName(quote.platformId)))}
        </p>

        {tip && (
          <p className="rounded-2xl border border-[#b5b5b5] bg-[#f2fbfa] p-4" role="status">
            <span className="font-bold">
              {tip.names.join(" 또는 ")} 구독을 하면 가장 싸게 드실 수 있습니다.
            </span>
            <span className="mt-1 block text-sm text-gray-700">
              그 구독을 켜면 이 주문은 {formatPrice(tip.price)}입니다.
            </span>
          </p>
        )}

        <ul className="space-y-3">
          {quotes.map((quote) => {
            const platformName = getPlatformName(quote.platformId);
            const tone = platformTone[quote.platformId];

            return (
              <li
                key={quote.platformId}
                className={`space-y-2 rounded-2xl border border-[#b5b5b5] border-l-4 bg-white p-4 ${tone.bar}`}
              >
                <p className="flex items-center justify-between font-bold">
                  <span className={tone.text}>{platformName}</span>
                  {quote.lowest && (
                    <span className={`rounded-full px-2 py-0.5 text-xs text-white ${tone.solid}`}>
                      최저
                    </span>
                  )}
                </p>

                {quote.status === "notSold" ? (
                  <p className="text-gray-500">판매 안 함</p>
                ) : quote.status === "noFee" ? (
                  <dl className="space-y-1 text-sm text-[#222]">
                    <div className="flex justify-between">
                      <dt>메뉴 가격</dt>
                      <dd>{formatPrice(quote.menuPrice ?? 0)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>배달비</dt>
                      <dd>확인 전</dd>
                    </div>
                    <CouponLines quote={quote} />
                    <p className="text-gray-500">배달비를 확인하지 못해 최종 금액은 계산하지 않습니다.</p>
                  </dl>
                ) : quote.status === "belowMin" ? (
                  <p className="text-gray-600">
                    주문 불가. 메뉴 {formatPrice(quote.menuPrice ?? 0)}이 최소 주문{" "}
                    {formatPrice(quote.minOrder ?? 0)}보다 낮습니다.
                  </p>
                ) : (
                  <dl className="space-y-1 text-sm text-[#222]">
                    <div className="flex justify-between">
                      <dt>메뉴 가격</dt>
                      <dd>{formatPrice(quote.menuPrice ?? 0)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>배달비</dt>
                      <dd>{formatPrice(quote.deliveryFee ?? 0)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>{quote.subscriptionName ?? "구독"}</dt>
                      <dd>
                        {quote.subscriptionApplied
                          ? quote.subscriptionDiscount > 0
                            ? `-${formatPrice(quote.subscriptionDiscount)}`
                            : "이미 0원"
                          : enabled.includes(quote.platformId)
                            ? "조건 미달"
                            : "꺼짐"}
                      </dd>
                    </div>
                    <CouponLines quote={quote} />
                    {quote.skippedCoupons.length > 0 && (
                      <div>
                        <dt className="text-gray-500">조건 미달 쿠폰</dt>
                        {quote.skippedCoupons.map((coupon) => (
                          <dd key={coupon.title} className="text-gray-500">
                            {coupon.title} · {coupon.reason}
                          </dd>
                        ))}
                      </div>
                    )}
                    <div className={`flex justify-between border-t border-black/5 pt-2 text-base font-bold ${tone.text}`}>
                      <dt>최종</dt>
                      <dd>{formatPrice(quote.finalPrice ?? 0)}</dd>
                    </div>
                  </dl>
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-gray-500">
          {platforms.map((platform) => platform.name).join(", ")} 순서로
          보여 줍니다. 같은 금액이면 모두 최저입니다.
        </p>
      </section>
    </div>
  );
}
