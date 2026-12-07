import type { PlatformId } from "@/lib/platforms";

export type Subscription = {
  platformId: PlatformId;
  name: string;
  // 월 요금. 한 끼 결제 금액에는 넣지 않고 화면에는 따로 적는다.
  monthlyFee: number;
  // free: 배달비를 0원으로. amount: 배달비에서 정액. percent: 배달비에서 정률.
  deliveryDiscountType: "free" | "amount" | "percent";
  deliveryDiscountValue: number;
  // 메뉴 가격이 이 금액 이상일 때만 적용한다.
  minOrder: number;
};

// 화면 확인용 구독 규칙. 실제 앱에서 확인한 값으로 바꾼다.
export const subscriptions: Subscription[] = [
  {
    platformId: "baemin",
    name: "배민클럽",
    monthlyFee: 3990,
    deliveryDiscountType: "free",
    deliveryDiscountValue: 0,
    minOrder: 15000,
  },
  {
    platformId: "coupangeats",
    name: "쿠팡 와우",
    monthlyFee: 7890,
    deliveryDiscountType: "free",
    deliveryDiscountValue: 0,
    minOrder: 10000,
  },
  {
    platformId: "yogiyo",
    name: "요기패스",
    monthlyFee: 4900,
    deliveryDiscountType: "amount",
    deliveryDiscountValue: 2000,
    minOrder: 12000,
  },
];

export function getSubscription(platformId: PlatformId): Subscription | undefined {
  return subscriptions.find((subscription) => subscription.platformId === platformId);
}

export function formatSubscriptionBenefit(subscription: Subscription): string {
  const benefit =
    subscription.deliveryDiscountType === "free"
      ? "배달비 무료"
      : subscription.deliveryDiscountType === "amount"
        ? `배달비 ${subscription.deliveryDiscountValue.toLocaleString("ko-KR")}원 할인`
        : `배달비 ${subscription.deliveryDiscountValue}% 할인`;

  if (subscription.minOrder <= 0) {
    return benefit;
  }

  return `${benefit} · 메뉴 ${subscription.minOrder.toLocaleString("ko-KR")}원 이상`;
}
