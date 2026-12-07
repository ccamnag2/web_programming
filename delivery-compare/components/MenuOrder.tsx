"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";
import { platforms } from "@/lib/platforms";
import type { Menu } from "@/lib/restaurants";

const MAX_QUANTITY = 99;

type MenuOrderProps = {
  restaurantId: number;
  menu: Menu;
};

// 메뉴정보 탭의 아래쪽: 가격과 수량, 가게가 정한 선택 항목, 화면 아래에 붙어 있는 카트 버튼.
// 어떤 메뉴든 이 컴포넌트 하나를 돌려 쓴다.
export default function MenuOrder({ restaurantId, menu }: MenuOrderProps) {
  const router = useRouter();
  const { addLine } = useCart();
  const [quantity, setQuantity] = useState(1);
  // 선택 항목 상자(그룹) 번호 -> 고른 항목 번호들. 필수 상자는 첫 항목을 미리 골라 둔다.
  const [selected, setSelected] = useState<Record<number, number[]>>(() =>
    Object.fromEntries(
      menu.optionGroups.map((group) => [
        group.id,
        group.selection === "single" && group.required && group.options.length > 0
          ? [group.options[0].id]
          : [],
      ]),
    ),
  );

  const optionsTotal = menu.optionGroups.reduce((sum, group) => {
    const chosen = selected[group.id] ?? [];
    return (
      sum +
      group.options
        .filter((option) => chosen.includes(option.id))
        .reduce((groupSum, option) => groupSum + option.price, 0)
    );
  }, 0);

  const totals = platforms.map((platform) => {
    const price = menu.prices[platform.id];
    return {
      platform,
      total: price === undefined ? null : (price + optionsTotal) * quantity,
    };
  });
  const availableTotals = totals
    .map((row) => row.total)
    .filter((total): total is number => total !== null);
  const lowestTotal =
    availableTotals.length > 0 ? Math.min(...availableTotals) : null;

  function addToCart() {
    if (lowestTotal === null) {
      return;
    }

    const options = menu.optionGroups.flatMap((group) => {
      const chosen = selected[group.id] ?? [];

      return group.options
        .filter((option) => chosen.includes(option.id))
        .map((option) => ({
          groupId: group.id,
          optionId: option.id,
          name: option.name,
          price: option.price,
        }));
    });

    addLine({
      restaurantId,
      menuId: menu.id,
      name: menu.name,
      quantity,
      options,
      prices: menu.prices,
    });
    router.push(`/restaurants/${restaurantId}/compare`);
  }

  function changeQuantity(next: number) {
    setQuantity(Math.min(MAX_QUANTITY, Math.max(1, next)));
  }

  function selectSingle(groupId: number, optionId: number | null) {
    setSelected((current) => ({
      ...current,
      [groupId]: optionId === null ? [] : [optionId],
    }));
  }

  function toggleMultiple(groupId: number, optionId: number) {
    setSelected((current) => {
      const chosen = current[groupId] ?? [];
      return {
        ...current,
        [groupId]: chosen.includes(optionId)
          ? chosen.filter((id) => id !== optionId)
          : [...chosen, optionId],
      };
    });
  }

  return (
    <>
      <section
        aria-labelledby="price-heading"
        className="space-y-3 rounded-lg border border-gray-300 p-3"
      >
        <h2 id="price-heading" className="text-lg font-bold">
          가격과 수량
        </h2>

        <div className="flex items-center justify-between">
          <span>수량</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="수량 줄이기"
              disabled={quantity <= 1}
              onClick={() => changeQuantity(quantity - 1)}
              className="h-9 w-9 cursor-pointer rounded-full border border-gray-400 disabled:cursor-default disabled:opacity-40"
            >
              −
            </button>
            <span aria-live="polite" className="w-6 text-center font-bold">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="수량 늘리기"
              disabled={quantity >= MAX_QUANTITY}
              onClick={() => changeQuantity(quantity + 1)}
              className="h-9 w-9 cursor-pointer rounded-full border border-gray-400 disabled:cursor-default disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>

        <ul className="space-y-1">
          {totals.map(({ platform, total }) => (
            <li key={platform.id} className="flex items-center justify-between">
              <span>{platform.name}</span>
              {total === null ? (
                <span className="text-gray-500">판매 안 함</span>
              ) : (
                <span className={total === lowestTotal ? "font-bold" : ""}>
                  {total === lowestTotal && (
                    <span className="mr-2 rounded bg-gray-900 px-1.5 py-0.5 text-xs text-white">
                      최저
                    </span>
                  )}
                  {formatPrice(total)}
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-500">
          메뉴 금액과 선택 항목의 합계입니다. 담으면 카트에 있는 메뉴로 가격을
          비교합니다.
        </p>
      </section>

      {menu.optionGroups.length > 0 && (
        <div className="space-y-3">
          {menu.optionGroups.map((group) => {
            const chosen = selected[group.id] ?? [];
            const limitReached =
              group.selection === "multiple" &&
              group.maxSelect !== undefined &&
              chosen.length >= group.maxSelect;

            return (
              <fieldset
                key={group.id}
                className="space-y-2 rounded-lg border border-gray-300 p-3"
              >
                <legend className="px-1 font-bold">
                  {group.name}
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    {group.selection === "single"
                      ? group.required
                        ? "필수 · 1개 선택"
                        : "선택 · 1개"
                      : group.maxSelect !== undefined
                        ? `선택 · 최대 ${group.maxSelect}개`
                        : "선택 · 여러 개"}
                  </span>
                </legend>

                {group.selection === "single" && !group.required && (
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name={`group-${group.id}`}
                      checked={chosen.length === 0}
                      onChange={() => selectSingle(group.id, null)}
                    />
                    <span>선택 안 함</span>
                  </label>
                )}

                {group.options.map((option) => {
                  const checked = chosen.includes(option.id);
                  const disabled =
                    group.selection === "multiple" && limitReached && !checked;

                  return (
                    <label
                      key={option.id}
                      className={`flex items-center gap-2 ${
                        disabled
                          ? "cursor-default text-gray-400"
                          : "cursor-pointer"
                      }`}
                    >
                      <input
                        type={group.selection === "single" ? "radio" : "checkbox"}
                        name={`group-${group.id}`}
                        checked={checked}
                        disabled={disabled}
                        onChange={() =>
                          group.selection === "single"
                            ? selectSingle(group.id, option.id)
                            : toggleMultiple(group.id, option.id)
                        }
                      />
                      <span>{option.name}</span>
                      <span className="ml-auto text-sm text-gray-600">
                        {option.price > 0 ? `+${formatPrice(option.price)}` : ""}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            );
          })}
        </div>
      )}

      {/* 스크롤과 상관없이 화면 맨 아래에 계속 붙어 있다. */}
      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-gray-300 bg-white p-4">
        <button
          type="button"
          disabled={lowestTotal === null}
          onClick={addToCart}
          className="w-full cursor-pointer rounded-lg bg-gray-900 py-3 font-bold text-white disabled:cursor-default disabled:bg-gray-400"
        >
          {lowestTotal === null
            ? "담을 수 없는 메뉴입니다"
            : `배달 카트에 담기 · ${formatPrice(lowestTotal)}~`}
        </button>
      </div>
    </>
  );
}
