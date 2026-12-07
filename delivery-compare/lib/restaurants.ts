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
  // 배달사별 메뉴 가격. 그 배달사에서 팔지 않으면 키가 없다.
  prices: Partial<Record<PlatformId, number>>;
  optionGroups: MenuOptionGroup[];
};

// 가게 주인이 정해 놓은 메뉴 탭 하나와 그 탭에 속한 메뉴들.
export type MenuTab = {
  id: number;
  name: string;
  menus: Menu[];
};

// 가게가 그 배달사에 올려 둔 배달 조건. 메뉴 가격은 Menu.prices에 있다.
export type PlatformDelivery = {
  fee: number;
  minOrder: number;
};

export type Restaurant = {
  id: number;
  name: string;
  category: string;
  photoUrl: string | null;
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

// 화면 확인용 테스트 메뉴. 가격, 설명, 선택 항목은 모두 지어낸 테스트 값이다.
// 콜라는 요기요 가격을 일부러 비워 "판매 안 함" 표시를 확인한다.
// 치킨 무는 선택 항목이 없고, 사이다는 가격이 하나도 없다.
const optionExtraMenus: MenuOptionGroup = {
  id: 3,
  name: "추가 메뉴",
  selection: "multiple",
  required: false,
  maxSelect: 3,
  options: [
    { id: 1, name: "치킨 무 추가", price: 500 },
    { id: 2, name: "콜라 1.25L", price: 2000 },
    { id: 3, name: "감자튀김 추가", price: 3000 },
    { id: 4, name: "소스 추가", price: 500 },
  ],
};

const chickenOptionGroups = (extraPortion: number): MenuOptionGroup[] => [
  {
    id: 1,
    name: "부위 선택",
    selection: "single",
    required: true,
    options: [
      { id: 1, name: "뼈 있는 치킨", price: 0 },
      { id: 2, name: "순살로 변경", price: 2000 },
    ],
  },
  {
    id: 2,
    name: "양 추가",
    selection: "single",
    required: false,
    options: [{ id: 1, name: "곱빼기", price: extraPortion }],
  },
  optionExtraMenus,
];

const menuFried: Menu = {
  id: 1,
  name: "후라이드 치킨",
  description: "바삭하게 튀긴 기본 치킨입니다. (테스트 설명)",
  photoUrl: null,
  prices: { baemin: 18000, coupangeats: 17500, yogiyo: 18500 },
  optionGroups: chickenOptionGroups(5000),
};

const menuSeasoned: Menu = {
  id: 2,
  name: "양념 치킨",
  description: "달콤매콤한 양념을 버무린 치킨입니다. (테스트 설명)",
  photoUrl: null,
  prices: { baemin: 19000, coupangeats: 19500, yogiyo: 19000 },
  optionGroups: chickenOptionGroups(6000),
};

const menuFries: Menu = {
  id: 3,
  name: "감자튀김",
  description: "겉은 바삭하고 속은 부드러운 감자튀김입니다. (테스트 설명)",
  photoUrl: null,
  prices: { baemin: 4000, coupangeats: 3500, yogiyo: 4500 },
  optionGroups: [
    {
      id: 1,
      name: "소스 선택",
      selection: "multiple",
      required: false,
      options: [
        { id: 1, name: "케첩", price: 0 },
        { id: 2, name: "치즈 소스", price: 500 },
      ],
    },
  ],
};

const menuRadish: Menu = {
  id: 4,
  name: "치킨 무",
  description: null,
  photoUrl: null,
  prices: { baemin: 500, coupangeats: 500, yogiyo: 700 },
  optionGroups: [],
};

const menuCola: Menu = {
  id: 5,
  name: "콜라",
  description: "시원한 탄산음료입니다. (테스트 설명)",
  photoUrl: null,
  prices: { baemin: 2000, coupangeats: 1800 },
  optionGroups: [],
};

const menuCider: Menu = {
  id: 6,
  name: "사이다",
  description: null,
  photoUrl: null,
  prices: {},
  optionGroups: [],
};

// 화면 확인용 테스트 가게. 모든 검색 결과에 항상 나온다.
// 실제 데이터가 들어오면 이 가게와 아래 searchRestaurants의 합치는 줄을 지운다.
// 메뉴 가격과 선택 항목은 위의 지어낸 테스트 값이다.
// 별점, 거리, 쿠폰은 카드 표시를 확인하기 위한 테스트 값이다. 요기요 쿠폰은 일부러 비워 둔다.
const testRestaurant: Restaurant = {
  id: 1,
  name: "테스트 가게",
  category: "테스트",
  photoUrl: null,
  distanceMeters: 350,
  ratings: { baemin: 4.5, coupangeats: 4.0, yogiyo: 3.5 },
  // 배달비와 최소 주문도 화면 확인용으로 지어 둔 값이다.
  delivery: {
    baemin: { fee: 3000, minOrder: 15000 },
    coupangeats: { fee: 2500, minOrder: 12000 },
    yogiyo: { fee: 4000, minOrder: 14000 },
  },
  coupons: [
    { id: 1, platformId: "baemin", title: "테스트 쿠폰 A", discountType: "amount", discountValue: 3000 },
    {
      id: 2,
      platformId: "baemin",
      title: "테스트 쿠폰 B",
      discountType: "amount",
      discountValue: 5000,
      // 구독이 적용되면 이 쿠폰은 건너뛰고, 겹쳐 쓸 수 있는 쿠폰 중 더 싼 쪽을 고른다.
      stackableWithSubscription: false,
      // 카트 메뉴 금액이 이 값보다 낮으면 쓰지 않는다.
      minOrder: 30000,
    },
    { id: 3, platformId: "baemin", title: "테스트 쿠폰 C", discountType: "percent", discountValue: 10 },
    {
      id: 4,
      platformId: "coupangeats",
      title: "테스트 쿠폰 D",
      discountType: "percent",
      discountValue: 20,
      minOrder: 30000,
    },
    { id: 5, platformId: "coupangeats", title: "테스트 쿠폰 E", discountType: "amount", discountValue: 3000 },
  ],
  popularMenus: [menuFried, menuSeasoned, menuFries, menuRadish, menuCola, menuCider],
  tabs: [
    { id: 1, name: "치킨", menus: [menuFried, menuSeasoned] },
    { id: 2, name: "사이드", menus: [menuFries, menuRadish] },
    // 메뉴가 없는 탭. "없음" 표시를 확인하기 위해 비워 둔다.
    { id: 3, name: "음료", menus: [] },
  ],
};

// 아직 데이터베이스가 없어서 테스트 가게 외에는 비어 있다.
// 나중에 아래 두 함수 안만 SQLite 조회로 바꾼다. 화면은 이 반환값만 읽는다.
const restaurants: Restaurant[] = [];

export function searchRestaurants(query: string): Restaurant[] {
  const keyword = query.trim();

  const matched = keyword
    ? restaurants.filter(
        (restaurant) =>
          restaurant.name.includes(keyword) ||
          restaurant.category.includes(keyword),
      )
    : [];

  return [testRestaurant, ...matched];
}

export function getRestaurant(id: number): Restaurant | undefined {
  return [testRestaurant, ...restaurants].find(
    (restaurant) => restaurant.id === id,
  );
}

// 가게의 메뉴 하나. 인기 메뉴나 탭 어디에 있든 번호로 찾는다.
// 나중에 이 함수 안만 SQLite 조회로 바꾼다.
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
