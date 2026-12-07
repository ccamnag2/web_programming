import type { PlatformId } from "@/lib/platforms";

export type Review = {
  id: number;
  restaurantId: number;
  // 이 리뷰를 쓴 주문에 들어 있던 메뉴들. 메뉴정보 탭은 이 값으로 그 메뉴 리뷰만 고른다.
  menuIds: number[];
  platformId: PlatformId;
  // 1~5점
  rating: number;
  content: string;
  // ISO 8601 문자열
  createdAt: string;
};

export type ReviewSort = "high" | "low" | "latest";

// 처음 들어갈 때의 정렬.
export const DEFAULT_REVIEW_SORT: ReviewSort = "high";

// 정렬 버튼 순서와 이름.
export const reviewSortOptions: { value: ReviewSort; label: string }[] = [
  { value: "high", label: "별점 높은순" },
  { value: "low", label: "별점 낮은순" },
  { value: "latest", label: "최신순" },
];

export function parseReviewSort(value: string | undefined): ReviewSort {
  return reviewSortOptions.find((option) => option.value === value)?.value
    ?? DEFAULT_REVIEW_SORT;
}

// 화면 확인용 테스트 리뷰. 테스트 가게(id 1)에만 있다.
// 별점이 같은 리뷰와 날짜가 섞인 리뷰를 일부러 넣어 정렬을 확인한다.
// 실제 데이터가 들어오면 지운다.
const reviews: Review[] = [
  { id: 1, restaurantId: 1, menuIds: [1], platformId: "baemin", rating: 5, content: "양이 많고 맛있어요. (테스트 리뷰)", createdAt: "2026-11-30T12:10:00+09:00" },
  { id: 2, restaurantId: 1, menuIds: [1, 3], platformId: "coupangeats", rating: 5, content: "배달이 빨랐어요. (테스트 리뷰)", createdAt: "2026-11-28T19:30:00+09:00" },
  { id: 3, restaurantId: 1, menuIds: [2], platformId: "yogiyo", rating: 3, content: "보통이에요. (테스트 리뷰)", createdAt: "2026-11-29T21:00:00+09:00" },
  { id: 4, restaurantId: 1, menuIds: [2, 4], platformId: "baemin", rating: 4, content: "다시 시킬 것 같아요. (테스트 리뷰)", createdAt: "2026-11-25T13:00:00+09:00" },
  { id: 5, restaurantId: 1, menuIds: [1], platformId: "coupangeats", rating: 2, content: "조금 식어서 왔어요. (테스트 리뷰)", createdAt: "2026-11-30T09:20:00+09:00" },
  { id: 6, restaurantId: 1, menuIds: [3], platformId: "yogiyo", rating: 5, content: "가격 대비 최고예요. (테스트 리뷰)", createdAt: "2026-11-20T18:45:00+09:00" },
  { id: 7, restaurantId: 1, menuIds: [2], platformId: "baemin", rating: 1, content: "주문과 다르게 왔어요. (테스트 리뷰)", createdAt: "2026-11-27T22:10:00+09:00" },
  { id: 8, restaurantId: 1, menuIds: [1, 4], platformId: "coupangeats", rating: 4, content: "포장이 깔끔해요. (테스트 리뷰)", createdAt: "2026-11-29T08:00:00+09:00" },
  { id: 9, restaurantId: 1, menuIds: [2, 3], platformId: "yogiyo", rating: 4, content: "맛은 좋은데 조금 짜요. (테스트 리뷰)", createdAt: "2026-11-26T20:15:00+09:00" },
];

// 최신순이 모든 정렬의 바탕이다. 별점이 같으면 더 최근 리뷰가 앞에 온다.
function compareLatest(a: Review, b: Review): number {
  return (
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
    b.id - a.id
  );
}

// 아직 데이터베이스가 없다. 나중에 이 함수 안만 SQLite 조회로 바꾼다.
// 세 배달사의 리뷰를 모두 한 목록으로 돌려준다.
export function getReviews(
  restaurantId: number,
  sort: ReviewSort,
  // 주면 그 메뉴를 주문한 사람들의 리뷰만 돌려준다.
  menuId?: number,
): Review[] {
  const list = reviews.filter(
    (review) =>
      review.restaurantId === restaurantId &&
      (menuId === undefined || review.menuIds.includes(menuId)),
  );

  switch (sort) {
    case "high":
      return list.sort((a, b) => b.rating - a.rating || compareLatest(a, b));
    case "low":
      return list.sort((a, b) => a.rating - b.rating || compareLatest(a, b));
    case "latest":
      return list.sort(compareLatest);
  }
}
