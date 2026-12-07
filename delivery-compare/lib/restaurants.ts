import { bbqByeongjeom } from "@/lib/bbq";
import type { Coupon } from "@/lib/coupons";
import type { PlatformId } from "@/lib/platforms";

// 가게 주인이 정해 놓은 추가 선택 항목 하나(예: 순살로 변경 +2,000원).
export type MenuOption = {
  id: number;
  name: string;
  // 더해지는 금액. 0이면 추가 금액 없음. 지금은 배달사와 상관없이 같은 값을 쓴다.
  price: number;
};

// 추가 메뉴, 곱빼기처럼 가게 주인이 묶어 놓은 선택 상자 하나.
export type MenuOptionGroup = {
  id: number;
  name: string;
  // single: 하나만 고른다. multiple: 여러 개를 고를 수 있다.
  selection: "single" | "multiple";
  // single일 때만 뜻이 있다. true면 반드시 하나를 골라야 해서 "선택 안 함"이 없다.
  required: boolean;
  // multiple일 때 고를 수 있는 최대 개수. 없으면 제한 없음.
  maxSelect?: number;
  options: MenuOption[];
};

// 메뉴 하나의 정보. 모든 메뉴가 같은 메뉴정보 탭 화면을 돌려 쓴다.
export type Menu = {
  id: number;
  name: string;
  // 메뉴 설명. 없으면 null.
  description: string | null;
  photoUrl: string | null;
  // 세 앱이 같은 판매가. 기준은 쿠팡이츠다. 아직 가격을 못 읽으면 null.
  price: number | null;
  optionGroups: MenuOptionGroup[];
};

// 가게 주인이 정해 놓은 메뉴 탭 하나와 그 탭에 속한 메뉴들.
export type MenuTab = {
  id: number;
  name: string;
  menus: Menu[];
};

// 가게가 그 배달사에 올려 둔 배달 조건. 메뉴 가격은 Menu.price 하나다.
export type PlatformDelivery = {
  fee: number;
  // 확인하지 못했으면 없다. 없으면 최소 주문으로 막지 않는다.
  minOrder?: number;
};

export type Restaurant = {
  id: number;
  name: string;
  category: string;
  photoUrl: string | null;
  // 켜면 검색에 항상 포함하고 메인 쿠폰 순위에서는 뺀다.
  isTest?: boolean;
  // 기준 위치에서 가게까지 거리(미터).
  distanceMeters: number;
  // 배달사별 별점. 그 배달사에 이 가게가 없으면 키가 없다.
  ratings: Partial<Record<PlatformId, number>>;
  // 배달사별 배달비와 최소 주문 금액. 그 배달사에 가게가 없으면 키가 없다.
  // 지금은 메뉴와 상관없이 가게·배달사 단위다. 메뉴마다 달라지면 이 값을 메뉴로 옮긴다.
  delivery: Partial<Record<PlatformId, PlatformDelivery>>;
  // 이 가게에 해당하는 쿠폰들. 배달사별 최대 할인율은 getBestCoupon으로 구한다.
  coupons: Coupon[];
  popularMenus: Menu[];
  tabs: MenuTab[];
};

// 가게가 올라와 있는 배달사 별점의 평균. 별점이 하나도 없으면 null.
export function getAverageRating(restaurant: Restaurant): number | null {
  const ratings = Object.values(restaurant.ratings).filter(
    (rating): rating is number => typeof rating === "number",
  );

  if (ratings.length === 0) {
    return null;
  }

  const average =
    ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

  return Math.round(average * 10) / 10;
}

// 빈 데이터베이스를 처음 만들 때 넣는 가게. 화면은 이 배열을 읽지 않고 SQLite를 읽는다.
export const seedRestaurants: Restaurant[] = [bbqByeongjeom];

// 가게의 메뉴 하나. 인기 메뉴나 탭 어디에 있든 번호로 찾는다.
export function getMenu(
  restaurant: Restaurant,
  menuId: number,
): Menu | undefined {
  const all = [
    ...restaurant.popularMenus,
    ...restaurant.tabs.flatMap((tab) => tab.menus),
  ];
  return all.find((menu) => menu.id === menuId);
}
