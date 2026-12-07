"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { goBack } from "@/components/BackButton";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";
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

  const total = menu.price === null ? null : (menu.price + optionsTotal) * quantity;

  function addToCart() {
    if (total === null) {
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
      price: menu.price,
    });
    goBack(router, `/restaurants/${restaurantId}`);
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
        className="space-y-3 rounded-2xl border border-[#b5b5b5] bg-white p-4"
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
              className="h-9 w-9 cursor-pointer rounded-full bg-[#eeeeee] disabled:cursor-default disabled:opacity-40"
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
              className="h-9 w-9 cursor-pointer rounded-full bg-[#eeeeee] disabled:cursor-default disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span>메뉴 가격</span>
          {total === null ? (
            <span className="text-gray-500">판매 안 함</span>
          ) : (
            <span className="font-bold">{formatPrice(total)}</span>
          )}
        </div>
        <p className="text-xs text-gray-500">
          메뉴 금액과 선택 항목의 합계입니다. 담으면 가게 메뉴 목록으로 돌아가고,
          화면 아래 주문하러가기에서 가격을 비교합니다.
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
                className="space-y-2 rounded-2xl border border-[#b5b5b5] bg-white p-4"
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
      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-[#f2f2f2] bg-white p-4">
        <button
          type="button"
          disabled={total === null}
          onClick={addToCart}
          className="w-full cursor-pointer rounded-xl bg-[#222] py-3.5 font-bold text-white disabled:cursor-default disabled:bg-gray-300"
        >
          {total === null
            ? "담을 수 없는 메뉴입니다"
            : `배달 카트에 담기 · ${formatPrice(total)}`}
        </button>
      </div>
    </>
  );
}
