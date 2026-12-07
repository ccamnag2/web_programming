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
  // 세 앱이 같이 쓰는 메뉴 가격. 없으면 null.
  price: number | null;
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

export type MenuListPrice = {
  id: number;
  price: number | null;
};

// 카트에 가격이 없어도 지금 가게 메뉴 가격으로 채운다. 목록에 없는 메뉴는 카트 값을 쓴다.
export function applyMenuPrices(lines: CartLine[], menuPrices: MenuListPrice[]): CartLine[] {
  const prices = new Map(menuPrices.map((menu) => [menu.id, menu.price]));

  return lines.map((line) => {
    const listed = prices.get(line.menuId);
    const price = listed !== undefined ? listed : line.price;

    return { ...line, price: typeof price === "number" ? price : null };
  });
}

// 카트 메뉴에 가격이 모두 있으면 메뉴+선택 항목 합계. 하나라도 없으면 null.
export function foodTotal(
  lines: Pick<CartLine, "quantity" | "options" | "price">[],
): number | null {
  let total = 0;

  for (const line of lines) {
    if (typeof line.price !== "number") {
      return null;
    }

    for (const option of line.options) {
      if (typeof option.price !== "number") {
        return null;
      }
    }

    total += (line.price + optionsTotal(line)) * line.quantity;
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
