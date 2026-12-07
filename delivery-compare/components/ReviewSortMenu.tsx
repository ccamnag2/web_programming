"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type SortOption = { value: string; label: string };

type ReviewSortMenuProps = {
  restaurantId: number;
  currentSort: string;
  options: SortOption[];
  // 특정 메뉴의 리뷰만 보고 있으면 그 메뉴 번호. 정렬을 바꿔도 유지한다.
  menuId?: number;
};

export default function ReviewSortMenu({
  restaurantId,
  currentSort,
  options,
  menuId,
}: ReviewSortMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentLabel =
    options.find((option) => option.value === currentSort)?.label ?? "";

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`리뷰 정렬: ${currentLabel}`}
        onClick={() => setOpen((value) => !value)}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-[#b5b5b5] bg-white px-4 py-2"
      >
        <span>{currentLabel}</span>
        <span aria-hidden="true">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <ul className="absolute left-0 top-full z-10 mt-1 min-w-full overflow-hidden rounded-2xl border border-[#b5b5b5] bg-white shadow-lg">
          {options.map((option) => {
            const active = option.value === currentSort;
            return (
              <li key={option.value}>
                <Link
                  href={`/restaurants/${restaurantId}/reviews?sort=${option.value}${
                    menuId === undefined ? "" : `&menu=${menuId}`
                  }`}
                  replace
                  aria-current={active ? "true" : undefined}
                  onClick={() => setOpen(false)}
                  className={`block whitespace-nowrap px-4 py-2 ${
                    active ? "bg-[#222] text-white" : "hover:bg-[#f6f6f6]"
                  }`}
                >
                  {option.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
