import type { PlatformId } from "@/lib/platforms";

export type CartOption = {
  groupId: number;
  optionId: number;
  name: string;
  price: number;
};

export type CartLine = {
  key: string;
  restaurantId: number;
  menuId: number;
  name: string;
  quantity: number;
  options: CartOption[];
  // 배달사별 메뉴 가격. 그 배달사에서 팔지 않으면 키가 없다.
  prices: Partial<Record<PlatformId, number>>;
};

export const CART_STORAGE_KEY = "delivery-compare-cart";

const MAX_QUANTITY = 99;

export function cartLineKey(
  line: Pick<CartLine, "restaurantId" | "menuId" | "options">,
): string {
  const options = [...line.options]
    .sort((a, b) => a.groupId - b.groupId || a.optionId - b.optionId)
    .map((option) => `${option.groupId}:${option.optionId}`)
    .join(",");

  return `${line.restaurantId}:${line.menuId}:${options}`;
}

export function optionsTotal(line: Pick<CartLine, "options">): number {
  return line.options.reduce((sum, option) => sum + option.price, 0);
}

// 그 배달사에서 카트 메뉴를 모두 팔면 메뉴+선택 항목 합계. 하나라도 없으면 null.
export function foodTotal(
  lines: Pick<CartLine, "quantity" | "options" | "prices">[],
  platformId: PlatformId,
): number | null {
  let total = 0;

  for (const line of lines) {
    const price = line.prices[platformId];

    if (price === undefined) {
      return null;
    }

    total += (price + optionsTotal(line)) * line.quantity;
  }

  return total;
}

export function mergeCartLine(lines: CartLine[], line: Omit<CartLine, "key">): CartLine[] {
  const next = { ...line, key: cartLineKey(line), quantity: Math.min(MAX_QUANTITY, line.quantity) };
  const sameStore = lines.every((item) => item.restaurantId === next.restaurantId);
  const base = sameStore ? lines : [];
  const existing = base.find((item) => item.key === next.key);

  if (!existing) {
    return [...base, next];
  }

  return base.map((item) =>
    item.key === next.key
      ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + next.quantity) }
      : item,
  );
}
