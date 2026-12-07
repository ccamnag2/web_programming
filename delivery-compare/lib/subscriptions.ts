import type { PlatformId } from "@/lib/platforms";

export type Subscription = {
  platformId: PlatformId;
  name: string;
  // 월 요금. 한 끼 결제 금액에는 넣지 않고 화면에는 따로 적는다.
  monthlyFee: number;
  // 체크란 아래에 보여줄 혜택 문구. 계산은 아래 배달비 할인으로 한다.
  benefitLabel: string;
  // free: 배달비를 0원으로. amount: 배달비에서 정액. percent: 배달비에서 정률.
  deliveryDiscountType: "free" | "amount" | "percent";
  deliveryDiscountValue: number;
  // 메뉴 가격이 이 금액 이상일 때만 적용한다. 0이면 구독 자체 최소 금액은 없다.
  minOrder: number;
};

// 구독 이름, 월 요금, 배달비 혜택은 subscriptions 표에 있다. 화면은 그 행을 읽는다.

export function formatSubscriptionBenefit(subscription: Subscription): string {
  if (subscription.minOrder <= 0) {
    return subscription.benefitLabel;
  }

  return `${subscription.benefitLabel} · 메뉴 ${subscription.minOrder.toLocaleString("ko-KR")}원 이상`;
}
