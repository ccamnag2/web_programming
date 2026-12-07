"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  CART_STORAGE_KEY,
  mergeCartLine,
  type CartLine,
} from "@/lib/cart";

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  addLine: (line: Omit<CartLine, "key">) => void;
  removeLine: (key: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartLine[] {
  try {
    const raw = sessionStorage.getItem(CART_STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (line): line is CartLine =>
        typeof line === "object" &&
        line !== null &&
        typeof line.key === "string" &&
        typeof line.restaurantId === "number",
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const value: CartContextValue = {
    lines,
    ready,
    addLine: (line) => setLines((current) => mergeCartLine(current, line)),
    removeLine: (key) => setLines((current) => current.filter((line) => line.key !== key)),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const cart = useContext(CartContext);

  if (!cart) {
    throw new Error("배달 카트는 CartProvider 안에서만 쓸 수 있습니다.");
  }

  return cart;
}
