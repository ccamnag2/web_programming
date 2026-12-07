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

// 이용약관은 월 요금 숫자를 앱 안내로 넘긴다. 아래 금액과 혜택은 회사가 공개한 규정이다.
// 배민클럽: 2026-10-01 월 3,990원. 알뜰배달 배달팁 0원. 한집배달은 일부 할인이라 이 계산에는 넣지 않는다.
// 쿠팡 와우: 쿠팡 뉴스룸 FAQ의 매 주문 무료배달. 월 7,890원은 2024년 4월 인상 이후 금액이다.
// 요기패스: 2026-12-01 개편의 정상가 월 2,900원, 배지 가게 무료배달. 12월 가입 기념가는 1,900원이다.
// 세 구독 모두 구독 자체 최소 금액은 없고, 가게 최소 주문 금액만 넘기면 배달비를 무료로 계산한다.
export const subscriptions: Subscription[] = [
  {
    platformId: "baemin",
    name: "배민클럽",
    monthlyFee: 3990,
    benefitLabel: "알뜰배달 배달팁 무료",
    deliveryDiscountType: "free",
    deliveryDiscountValue: 0,
    minOrder: 0,
  },
  {
    platformId: "coupangeats",
    name: "쿠팡 와우",
    monthlyFee: 7890,
    benefitLabel: "무료배달 적용 매장 배달비 무료",
    deliveryDiscountType: "free",
    deliveryDiscountValue: 0,
    minOrder: 0,
  },
  {
    platformId: "yogiyo",
    name: "요기패스",
    monthlyFee: 2900,
    benefitLabel: "배지 가게 배달비 무료",
    deliveryDiscountType: "free",
    deliveryDiscountValue: 0,
    minOrder: 0,
  },
];

export function formatSubscriptionBenefit(subscription: Subscription): string {
  if (subscription.minOrder <= 0) {
    return subscription.benefitLabel;
  }

  return `${subscription.benefitLabel} · 메뉴 ${subscription.minOrder.toLocaleString("ko-KR")}원 이상`;
}
