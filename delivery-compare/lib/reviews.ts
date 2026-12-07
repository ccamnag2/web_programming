import { bbqReviews } from "@/lib/bbq-reviews";
import type { PlatformId } from "@/lib/platforms";

// 빈 데이터베이스를 처음 만들 때 넣는 리뷰. 화면은 이 배열을 읽지 않고 SQLite를 읽는다.

export type OrderedMenu = {
  menuId: number;
  quantity: number;
};

export type Review = {
  id: number;
  restaurantId: number;
  // 이 리뷰를 쓴 주문에 들어 있던 메뉴와 수량. 메뉴정보 탭은 메뉴 번호로 그 메뉴 리뷰만 고른다.
  orderedMenus: OrderedMenu[];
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

export const seedReviews: Review[] = bbqReviews;

// 최신순이 모든 정렬의 바탕이다. 별점이 같으면 더 최근 리뷰가 앞에 온다.
function compareLatest(a: Review, b: Review): number {
  return (
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
    b.id - a.id
  );
}

export function sortReviews(list: Review[], sort: ReviewSort): Review[] {
  const copy = [...list];

  switch (sort) {
    case "high":
      return copy.sort((a, b) => b.rating - a.rating || compareLatest(a, b));
    case "low":
      return copy.sort((a, b) => a.rating - b.rating || compareLatest(a, b));
    case "latest":
      return copy.sort(compareLatest);
  }
}
