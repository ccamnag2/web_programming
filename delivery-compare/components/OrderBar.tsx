"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { applyMenuPrices, foodTotal, type MenuListPrice } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

type OrderBarProps = {
  restaurantId: number;
  menuPrices: MenuListPrice[];
};

// 가게정보 맨 아래. 이 가게 카트에 메뉴가 있을 때만 붙고, 누르면 가격 비교로 간다.
export default function OrderBar({ restaurantId, menuPrices }: OrderBarProps) {
  const { lines, ready } = useCart();
  const barRef = useRef<HTMLAnchorElement>(null);
  const [barHeight, setBarHeight] = useState(0);
  const mine = applyMenuPrices(
    lines.filter((line) => line.restaurantId === restaurantId),
    menuPrices,
  );
  const total = foodTotal(mine);

  useEffect(() => {
    const bar = barRef.current;

    if (!bar) {
      return;
    }

    const update = () => setBarHeight(bar.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [lines, restaurantId]);

  if (!ready || mine.length === 0) {
    return null;
  }

  const totalLabel = total === null ? "가격 확인 전" : formatPrice(total);

  return (
    <>
      <div aria-hidden="true" style={{ height: barHeight }} />
      <Link
        ref={barRef}
        href={`/restaurants/${restaurantId}/compare`}
        aria-label={`주문하러가기, 메뉴 합계 ${totalLabel}`}
        className="fixed bottom-0 left-1/2 z-20 block w-full max-w-md -translate-x-1/2 border-t border-[#f2f2f2] bg-white p-4"
      >
        <div className="rounded-xl bg-[#222] px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold">주문하러가기</span>
            <span className="font-bold">{totalLabel}</span>
          </div>
        </div>
      </Link>
    </>
  );
}
