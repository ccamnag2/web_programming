import type { Menu, MenuOptionGroup, Restaurant } from "@/lib/restaurants";

// 2026-12-07 저녁. 주소는 양산동 400(경기도 오산시 한신대학교 정문).
// 메뉴와 가격은 한 벌이다. 가격 기준은 쿠팡이츠이고, 거기서 읽어 배민과 같았던 판매가를 둔다.
// 쿠팡이츠에서 가격을 아직 못 본 메뉴는 배민 목록의 판매가를 같은 칸에 둔다.
// "나의 할인가"는 개인 쿠폰 1,000원이 빠진 값이라 넣지 않았다.
// 선택 상자는 메뉴를 열어 본 것만 있다. 열지 않은 메뉴는 목록 가격만 있다.

type PricedName = [string, number];

function group(
  id: number,
  name: string,
  selection: "single" | "multiple",
  required: boolean,
  options: PricedName[],
  maxSelect?: number,
): MenuOptionGroup {
  return {
    id,
    name,
    selection,
    required,
    ...(maxSelect === undefined ? {} : { maxSelect }),
    options: options.map(([optionName, price], index) => ({
      id: index + 1,
      name: optionName,
      price,
    })),
  };
}

function menu(
  id: number,
  name: string,
  price: number,
  optionGroups: MenuOptionGroup[] = [],
  description: string | null = null,
): Menu {
  return {
    id,
    name,
    description,
    photoUrl: null,
    price,
    optionGroups,
  };
}

const fullParts: PricedName[] = [
  ["한마리", 0],
  ["순살 변경 다리살 30% 가슴살 70%", 2000],
  ["닭다리 변경(10개)", 3000],
  ["윙&봉 변경", 3000],
  ["콤보 변경(닭다리5&윙5,봉5)", 4000],
];

const ppomParts: PricedName[] = [
  ["한마리", 0],
  ["순살 변경 다리살 30% 가슴살 70%", 2000],
  ["닭다리 변경 10개", 3000],
  ["윙&봉 변경", 3000],
  ["콤보 변경 닭다리5&윙5,봉5", 4000],
];

const halfParts: PricedName[] = [
  ["반마리", 0],
  ["닭다리 변경(5개)", 1500],
  ["윙&봉 변경", 1500],
];

const shortDrinks: PricedName[] = [
  ["콜라245ml추가 (1,000원)", 1000],
  ["콜라510ml추가 (2,000원)", 2000],
  ["콜라500ml추가 (2,000원)", 2000],
  ["콜라500ml추가 (2,500원)", 2500],
  ["콜라500ml추가 (3,000원)", 3000],
  ["콜라1.25L추가 (3,000원)", 3000],
  ["서비스 음료 미제공", 0],
  ["스파클링 레몬보이245ml추가 (1,000원)", 1000],
  ["스파클링 레몬보이500ml추가 (2,000원)", 2000],
  ["사이다1.25L추가 (3,000원)", 3000],
  ["사이다500ml추가 (2,000원)", 2000],
  ["사이다500ml추가 (2,500원)", 2500],
  ["스프라이트1.5L추가 (3,000원)", 3000],
  ["스프라이트500ml추가 (2,000원)", 2000],
  ["제로콜라1.25L추가 (3,000원)", 3000],
];

const halfDrinks: PricedName[] = [
  ["콜라1.25L추가 (2,500원)", 2500],
  ["콜라1.25L추가 (3,000원)", 3000],
  ["콜라1.25L추가 (3,500원)", 3500],
  ["콜라245ml추가 (1,000원)", 1000],
  ["콜라245ml추가 (1,500원)", 1500],
  ["콜라245ml추가 (2,000원)", 2000],
  ["콜라355ml추가 (1,500원)", 1500],
  ["콜라355ml추가 (2,000원)", 2000],
  ["콜라355ml추가 (2,500원)", 2500],
  ["콜라510ml추가 (2,000원)", 2000],
  ["콜라510ml추가 (2,500원)", 2500],
  ["콜라500ml추가 (2,000원)", 2000],
  ["콜라500ml추가 (2,500원)", 2500],
  ["콜라510ml추가 (3,000원)", 3000],
  ["콜라500ml추가 (3,000원)", 3000],
  ["서비스 음료 미제공", 0],
  ["스파클링 레몬보이245ml추가 (1,000원)", 1000],
  ["스파클링 레몬보이500ml추가 (2,000원)", 2000],
  ["사이다1.25L추가 (2,500원)", 2500],
  ["사이다1.25L추가 (3,000원)", 3000],
  ["사이다1.25L추가 (3,500원)", 3500],
  ["사이다245ml추가 (1,000원)", 1000],
  ["사이다245ml추가 (1,500원)", 1500],
  ["사이다245ml추가 (2,000원)", 2000],
  ["사이다355ml추가 (1,500원)", 1500],
  ["사이다355ml추가 (2,000원)", 2000],
  ["사이다355ml추가 (2,500원)", 2500],
  ["사이다500ml추가 (2,000원)", 2000],
  ["사이다500ml추가 (2,500원)", 2500],
  ["사이다500ml추가 (3,000원)", 3000],
  ["스프라이트1.5L추가 (3,000원)", 3000],
  ["스프라이트355ml추가 (2,000원)", 2000],
  ["스프라이트500ml추가 (2,000원)", 2000],
  ["제로콜라1.25L추가 (3,000원)", 3000],
  ["제로콜라355ml추가 (2,000원)", 2000],
];

const saucesWithNone: PricedName[] = [
  ["기본 소스 미제공", 0],
  ["BBQ양념치킨딥소스(40g)", 1000],
  ["비비소스(12g)", 500],
  ["순살크래커 소스(25g)", 500],
  ["스모크소스(12g)", 500],
  ["파인마요소스(75g)", 2000],
  ["볼케이노 핫소스(150g)", 2000],
];

const saucesOnly: PricedName[] = saucesWithNone.slice(1);

const sides: PricedName[] = [
  ["뽐치킨 콘립(4개)", 5000],
  ["뽐치킨 감자튀김", 5000],
  ["뽐치킨 모둠감자튀김", 12000],
  ["뽐치킨 통새우 멘보샤(5개)", 7000],
  ["뽐치킨 오감볼", 9500],
  ["BBQ 고추킹(2개)", 9000],
  ["BBQ 떡볶이", 7000],
  ["BBQ 소떡(맹쇼크맛)", 3500],
  ["BBQ 소떡(양념맛)", 3500],
  ["BBQ 소떡(매운양념맛)", 3500],
  ["BBQ 소떡(자스민맛)", 3500],
  ["황올(닭다리) 2개 추가", 6000],
  ["자메이카통다리 1개 추가", 6500],
  ["타르타르 새우튀김(5개)", 10000],
  ["BBQ 감자튀김", 4000],
  ["황금알치즈볼(5개)", 5000],
  ["크림치즈볼(5개)", 5000],
  ["BBQ 모둠볼(6개)", 6000],
  ["BBQ 모둠볼(10개)", 9000],
  ["롱치즈스틱(1개)", 3500],
  ["통새우 멘보샤(5개)", 6000],
  ["오감볼", 8500],
  ["새우스틱(2개)", 5500],
  ["오징어튀김(3개)", 5000],
  ["BBQ 닭껍데기", 5000],
  ["모둠감자튀김", 11000],
  ["황홀한 닭발튀김", 7900],
];

const extras: PricedName[] = [
  ["미선택", 0],
  ["치킨무 추가", 1000],
  ["즉석밥(비조리) 추가", 2000],
  ["즉석밥(조리) 추가", 2000],
];

function sideGroup(id: number): MenuOptionGroup {
  return group(id, "사이드 추가선택", "multiple", false, sides, 3);
}

function extraGroup(id: number): MenuOptionGroup {
  return group(id, "기타 선택", "multiple", false, extras, 2);
}

function radishGroup(id: number): MenuOptionGroup {
  return group(id, "기본제공 품목제외", "multiple", false, [["치킨무 미제공", 0]], 1);
}

const olive = menu(
  101,
  "황금올리브치킨™",
  24000,
  [
    group(1, "황올 부분육 선택", "single", true, fullParts),
    group(2, "음료 추가선택(2)", "single", true, shortDrinks),
    group(3, "소스 추가선택", "single", true, saucesWithNone),
    sideGroup(4),
    radishGroup(5),
    extraGroup(6),
  ],
  "겉은 바삭 육즙 가득한 부드러운 속살이 환상적인 치킨 비비큐의 시그니처 메뉴 후라이드의 대명사 황금올리브치킨™ [땅콩 알러지 주의]",
);

const halfHalf = menu(102, "[황.양.반] 황올 반+양념 반", 25000);
const hotCrispy = menu(103, "황금올리브치킨™핫크리스피", 25000);
const jamaica = menu(104, "자메이카 통다리구이", 25000, [
  group(1, "자메이카 조각수 선택", "single", true, [
    ["자메이카 4조각", 0],
    ["자메이카 5조각", 6500],
    ["자메이카 6조각", 13000],
  ]),
  group(2, "음료 추가선택(2)", "single", true, shortDrinks),
  sideGroup(3),
]);
const oliveSauce = menu(105, "황금올리브치킨™양념", 25500);

const basakan = menu(106, "바사칸 윙", 25000);
const inner = menu(
  107,
  "황금올리브치킨™속안심",
  20000,
  [
    group(1, "반반변경 선택", "single", true, [
      ["한마리", 0],
      ["반반 변경", 1000],
    ]),
    group(2, "음료 추가선택(2)", "single", true, shortDrinks),
    group(3, "소스 추가선택", "multiple", false, saucesOnly, 1),
    sideGroup(4),
    radishGroup(5),
    extraGroup(6),
  ],
);
const hotWing = menu(108, "황금올리브치킨™핫윙(VAP)", 25000);
const cracker = menu(109, "크런치 순살크래커", 21000);

const soyrum = menu(110, "[NEW] 쏘이룸", 24900);
const soyrumHalf = menu(111, "[NEW] 쏘이룸 반마리", 13500);
const soyrumWhole = menu(112, "[NEW] 쏘이룸 + BBQ 치킨 1마리", 47900);
const variety = menu(113, "[NEW] BBQ 베스트 버라이어티팩", 49900);

const street = menu(114, "BBQ 스트리트 사이드팩", 13000);
const sauceHalfBowl = menu(115, "BBQ 양념반마리", 15500);

const feel = menu(116, "필크런치", 27000);
const feelDouble = menu(117, "필크런치 더블 PICK 세트", 46000);
const feelTriple = menu(118, "필크런치 트리플 PICK 세트", 52000);

const setMaengCola = menu(119, "맹쇼크 + 콜라1.25L", 29500);
const setMaengZero = menu(120, "맹쇼크 + 제로콜라1.25L", 29500);
const setMapCola = menu(121, "맵소디 + 콜라1.25L", 29000);
const setMapZero = menu(122, "맵소디 + 제로콜라1.25L", 29000);
const setOliveCola = menu(123, "황금올리브치킨 + 콜라1.25L", 26500);
const setOliveZero = menu(124, "황금올리브치킨 + 제로콜라1.25L", 26500);
const setHotCola = menu(125, "황금올리브치킨 핫크리스피 + 콜라1.25L", 27500);
const setHotZero = menu(126, "황금올리브치킨 핫크리스피 + 제로콜라1.25L", 27500);
const setTop1 = menu(127, "TOP3세트메뉴 Set1", 30000);
const setTop2 = menu(128, "TOP3세트메뉴 Set2", 31000);
const setTop3 = menu(129, "TOP3세트메뉴 Set3", 31500);
const setOliveSausage = menu(130, "황금올리브치킨 + BBQ 소떡", 27500);
const setOliveCheese = menu(131, "황금올리브치킨 + 롱치즈스틱", 27500);
const setHotFries = menu(132, "황금올리브 핫 크리스피 + BBQ 감자튀김", 29000);
const setHotKimmari = menu(133, "황금올리브 핫 크리스피 + 롱김말이(1개)", 27000);
const setPpomSausage = menu(134, "뽐치킨 + BBQ 소떡", 29500);
const setPpomCola = menu(
  135,
  "뽐치킨 + 콜라1.25L",
  28500,
  [
    group(1, "뽐치킨 부분육 선택", "single", true, ppomParts),
    sideGroup(2),
    radishGroup(3),
    extraGroup(4),
  ],
  "한입 가득 풍부 퍼지는 치즈의 폭동, 네 가지 치즈가 겹겹이 불어나는 압도적인 풍미의 끝판왕 뽐치킨 치킨 + 콜라 1.25L",
);
const setPpomZero = menu(136, "뽐치킨 + 제로콜라1.25L", 28500);

const ppom = menu(137, "뽐치킨", 26000);
const blackPepper = menu(138, "황금올리브치킨 블랙페퍼", 25000);
const butter = menu(139, "크런치버터치킨", 25000);

const maeng = menu(140, "맹쇼크", 27000);
const mapsody = menu(141, "맵소디", 26500);
const jamaicaSausage = menu(142, "자메이카 소떡만나치킨", 26000);
const spicySauce = menu(143, "황금올리브치킨 매운양념", 26000);

const hotBake = menu(
  144,
  "핫베이크 윙",
  26000,
  [],
  "튀르키예 이스탄불 지역의 이국적인 매운맛을 모티브로 삼아, 발효 숙성 요거트와 고추 페이스트로 염지하여 깊은 풍미와 인위적이지 않은 매운맛을 구현한 핫베이크 윙 [땅콩 알러지 주의]",
);
const smoke = menu(145, "스모크치킨(5조각)", 24000);

const oliveHalf = menu(146, "황금올리브치킨™반마리", 13500, [
  group(1, "반마리 부분육 선택(1)", "single", true, halfParts),
  group(2, "음료 추가선택(3)", "single", true, halfDrinks),
  group(3, "소스 추가선택", "single", true, saucesWithNone),
  sideGroup(4),
  extraGroup(5),
]);
const hotHalf = menu(147, "황금올리브치킨™핫크리스피 반마리", 14000);
const pepperHalf = menu(148, "황금올리브치킨™블랙페퍼 반마리", 14000);
const sauceHalf = menu(149, "황금올리브치킨™양념 반마리", 14500);
const spicyHalf = menu(150, "황금올리브치킨™매운양념 반마리", 14500);
const jamaicaHalf = menu(151, "자메이카 통다리구이 반마리", 14000);
const smokeHalf = menu(152, "스모크치킨 반마리(3조각)", 15000);

const ball = menu(
  153,
  "뽐치킨 BBQ볼(5개)",
  6000,
  [],
  "BBQ만의 쫄깃한 치즈볼에 뽐치킨 시즈닝을 더해, 한 입 베어 무는 순간 입안 가득 퍼지는 진한 치즈 풍미",
);
const corn = menu(
  154,
  "뽐치킨 콘립(4개)",
  5000,
  [],
  "바삭하게 튀긴 콘립에 뽐치킨 시즈닝을 더해 깊고 부드러운 풍미와 고소한 단맛을 한번에 느낄 수 있는 메뉴",
);
const ppomFries = menu(
  155,
  "뽐치킨 감자튀김",
  5000,
  [],
  "바삭한 감자튀김에 뽐치킨 시즈닝을 더해 짭짤하고 중독적인 풍미를 살린 메뉴",
);
const ppomMixFries = menu(
  156,
  "뽐치킨 모둠감자튀김",
  12000,
  [],
  "다양한 맛과 모양의 모둠감자튀김에 뽐치킨 시즈닝을 더해 골라 먹는 재미가 있는 감자튀김",
);
const shrimp = menu(
  157,
  "뽐치킨 통새우 멘보샤(5개)",
  7000,
  [],
  "통새우 가득 멘보샤에 뽐치킨 시즈닝을 입힌 바삭한 뽐치킨 멘보샤",
);
const ogam = menu(
  158,
  "뽐치킨 오감볼",
  9500,
  [],
  "한입 사이즈 오징어와 팝감자에 뽐치킨 시즈닝을 입힌 바삭 촉촉 간식",
);

const dip = menu(159, "BBQ양념치킨딥소스(40g)", 1000);
const bbqSauce = menu(160, "BBQ 소스", 500);
const dipping = menu(161, "BBQ 디핑소스", 2000);
const riceSauce = menu(162, "BBQ 치밥소스", 700);
const seasoning = menu(163, "BBQ 시즈닝", 1000);
const radish = menu(164, "치킨무", 1000);
const riceRaw = menu(165, "즉석밥(비조리)", 2000);
const riceCooked = menu(166, "즉석밥(조리)", 2000);

const sparklingNote =
  "천연 전통 운남성 란창고차의 고급 보이차를 레몬과 스파클링으로 건강하고 깔끔하게 만든 음료";
const cola245 = menu(167, "콜라245ml", 1000);
const cola510 = menu(168, "콜라510ml", 2000);
const cola500a = menu(169, "콜라500ml", 2000);
const cola500b = menu(170, "콜라500ml", 2500);
const cola500c = menu(171, "콜라500ml", 3000);
const cola125 = menu(172, "콜라1.25L", 3000);
const sparkling245 = menu(173, "스파클링 레몬보이245ml", 1000, [], sparklingNote);
const sparkling500 = menu(174, "스파클링 레몬보이500ml", 2000, [], sparklingNote);
const zero355 = menu(175, "제로콜라355ml", 2000);
const zero125 = menu(176, "제로콜라1.25L", 3000);
const sprite500 = menu(177, "스프라이트500ml", 2000);
const sprite15 = menu(178, "스프라이트1.5L", 3000);

const beerDraft = menu(179, "생맥주(카스) 1,000ml", 7000);
const jinro = menu(180, "진로", 4000);
const saero = menu(181, "새로", 4000);
const cheoeum = menu(182, "처음처럼", 4000);
const chamisul = menu(183, "참이슬(후레쉬)", 4000);
const terra = menu(184, "병맥주(테라)", 4000);
const cass = menu(185, "병맥주(카스)", 4000);

export const bbqMenuIds = {
  olive: olive.id,
  halfHalf: halfHalf.id,
  hotCrispy: hotCrispy.id,
  jamaica: jamaica.id,
  oliveSauce: oliveSauce.id,
  inner: inner.id,
  soyrum: soyrum.id,
  setTop2: setTop2.id,
  hotHalf: hotHalf.id,
  oliveHalf: oliveHalf.id,
  sauceHalf: sauceHalf.id,
  jamaicaHalf: jamaicaHalf.id,
  corn: corn.id,
  hotWing: hotWing.id,
  cola125: cola125.id,
};

export const bbqByeongjeom: Restaurant = {
  id: 2,
  name: "BBQ 병점2호점",
  category: "치킨",
  photoUrl: "/bbq/hero.png",
  distanceMeters: 2700,
  ratings: { baemin: 5, coupangeats: 4.9 },
  // 배달비 0원은 배민의 배달비 0원 프로모션이다. 최소 주문 23,000원은 그때 읽은 값이다.
  // 쿠팡이츠 4,000원은 비교가 되게 우선 넣은 값이다. 화면에서 확인한 일반 회원 배달비가 아니다.
  delivery: {
    baemin: { fee: 0, minOrder: 23000 },
    coupangeats: { fee: 4000 },
  },
  // 메뉴 가격은 위 메뉴의 price 하나다. 앱마다 다시 넣지 않는다.
  // 화면에는 "3,500원 쿠폰 추가 적용 가능"만 보였고, 조건은 로그인 창에 가려 없었다.
  // 쿠팡이츠 최소 주문은 확인하지 못해 비워 두었다.
  coupons: [
    {
      id: 7,
      platformId: "baemin",
      title: "1,000원 중복 쿠폰",
      discountType: "amount",
      discountValue: 1000,
      // 조건이 없고, 배민클럽 쿠폰과 함께 쓴다.
      stacksWithCoupons: true,
    },
    {
      id: 8,
      platformId: "baemin",
      title: "배민클럽 5,000원 쿠폰",
      discountType: "amount",
      discountValue: 5000,
      requiresSubscription: true,
    },
    {
      id: 6,
      platformId: "coupangeats",
      title: "3,500원 쿠폰 추가 적용 가능",
      discountType: "amount",
      discountValue: 3500,
    },
  ],
  popularMenus: [olive, halfHalf, hotCrispy, jamaica, oliveSauce],
  tabs: [
    { id: 1, name: "인기 메뉴", menus: [olive, halfHalf, hotCrispy, jamaica, oliveSauce] },
    { id: 2, name: "신메뉴", menus: [soyrum, soyrumHalf, soyrumWhole, variety] },
    { id: 3, name: "한그릇 메뉴", menus: [street, sauceHalfBowl] },
    { id: 4, name: "필리스 PICK", menus: [feel, feelDouble, feelTriple] },
    {
      id: 5,
      name: "세트메뉴",
      menus: [
        setMaengCola,
        setMaengZero,
        setMapCola,
        setMapZero,
        setOliveCola,
        setOliveZero,
        setHotCola,
        setHotZero,
        setTop1,
        setTop2,
        setTop3,
        setOliveSausage,
        setOliveCheese,
        setHotFries,
        setHotKimmari,
        setPpomSausage,
        setPpomCola,
        setPpomZero,
      ],
    },
    { id: 6, name: "후라이드", menus: [olive, basakan, inner, hotWing, hotCrispy, cracker] },
    { id: 7, name: "반반", menus: [halfHalf] },
    { id: 8, name: "시즈닝", menus: [ppom, blackPepper, butter] },
    { id: 9, name: "양념", menus: [maeng, mapsody, oliveSauce, jamaicaSausage, spicySauce] },
    { id: 10, name: "구이", menus: [hotBake, jamaica, smoke] },
    {
      id: 11,
      name: "1인분 메뉴",
      menus: [oliveHalf, hotHalf, pepperHalf, sauceHalf, spicyHalf, jamaicaHalf, smokeHalf],
    },
    { id: 12, name: "사이드메뉴", menus: [ball, corn, ppomFries, ppomMixFries, shrimp, ogam] },
    {
      id: 13,
      name: "소스&시즈닝&치킨무",
      menus: [dip, bbqSauce, dipping, riceSauce, seasoning, radish, riceRaw, riceCooked],
    },
    {
      id: 14,
      name: "음료",
      menus: [
        cola245,
        cola510,
        cola500a,
        cola500b,
        cola500c,
        cola125,
        sparkling245,
        sparkling500,
        zero355,
        zero125,
        sprite500,
        sprite15,
      ],
    },
    {
      id: 15,
      name: "주류메뉴",
      menus: [beerDraft, jinro, saero, cheoeum, chamisul, terra, cass],
    },
  ],
};
