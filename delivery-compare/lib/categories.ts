// 이번 수집에서 가져올 메뉴 분류만 둔다.
export const categories = [
  { id: "korean", name: "한식" },
  { id: "chicken", name: "치킨" },
  { id: "burger", name: "버거" },
  { id: "bunsik", name: "분식" },
  { id: "pizza", name: "피자" },
] as const;

export type CategoryName = (typeof categories)[number]["name"];

export function findCategory(name: string | undefined): CategoryName | undefined {
  return categories.find((category) => category.name === name)?.name;
}
