import type { DatabaseSync } from "node:sqlite";
import type { Coupon } from "@/lib/coupons";
import { platforms, type PlatformId } from "@/lib/platforms";
import type { Review } from "@/lib/reviews";
import type { Menu, Restaurant } from "@/lib/restaurants";
import type { Subscription } from "@/lib/subscriptions";

// 화면이 읽는 표의 내용. API 응답은 이 모양으로 맞춘 뒤 replaceSnapshot만 호출한다.
// 표에 없는 필드는 여기서 버리고, 응답에 없는 칸은 null로 둔다. 표 정의는 바꾸지 않는다.
export type CollectedSnapshot = {
  locationLabel: string;
  address: string;
  capturedAt: string;
  restaurants: Restaurant[];
  reviews: Review[];
  // 가게에 묶이지 않은 앱 쿠폰. 없으면 넣지 않는다.
  appCoupons?: Coupon[];
  // 없으면 구독 표는 그대로 둔다. 가게 수집이 구독 요금을 지우지 않게 한다.
  subscriptions?: Subscription[];
};

const platformIds = new Set<string>(platforms.map((platform) => platform.id));

function isPlatformId(value: string): value is PlatformId {
  return platformIds.has(value);
}

function menusIn(restaurant: Restaurant): Menu[] {
  const seen = new Set<number>();
  const menus: Menu[] = [];

  for (const menu of [
    ...restaurant.popularMenus,
    ...restaurant.tabs.flatMap((tab) => tab.menus),
  ]) {
    if (seen.has(menu.id)) {
      continue;
    }

    seen.add(menu.id);
    menus.push(menu);
  }

  return menus;
}

function assertUnique(label: string, ids: number[]): void {
  const seen = new Set<number>();

  for (const id of ids) {
    if (seen.has(id)) {
      throw new Error(`${label} 번호 ${id}가 겹칩니다. 기존 스냅샷은 유지합니다.`);
    }

    seen.add(id);
  }
}

function assertFits(snapshot: CollectedSnapshot): void {
  if (snapshot.restaurants.length === 0) {
    throw new Error("가게가 없어서 기존 스냅샷을 유지합니다.");
  }

  assertUnique(
    "가게",
    snapshot.restaurants.map((restaurant) => restaurant.id),
  );

  const menuIds: number[] = [];

  for (const restaurant of snapshot.restaurants) {
    assertUnique(
      `${restaurant.name} 메뉴 탭`,
      restaurant.tabs.map((tab) => tab.id),
    );

    for (const menu of menusIn(restaurant)) {
      menuIds.push(menu.id);
      assertUnique(
        `${menu.name} 선택 상자`,
        menu.optionGroups.map((group) => group.id),
      );

      for (const group of menu.optionGroups) {
        assertUnique(
          `${menu.name} ${group.name}`,
          group.options.map((option) => option.id),
        );
      }
    }
  }

  assertUnique("메뉴", menuIds);
  assertUnique(
    "쿠폰",
    [
      ...snapshot.restaurants.flatMap((restaurant) => restaurant.coupons),
      ...(snapshot.appCoupons ?? []),
    ].map((coupon) => coupon.id),
  );
  assertUnique(
    "리뷰",
    snapshot.reviews.map((review) => review.id),
  );

  if (snapshot.subscriptions) {
    const seen = new Set<string>();

    for (const subscription of snapshot.subscriptions) {
      if (seen.has(subscription.platformId)) {
        throw new Error(`구독 ${subscription.platformId}가 겹칩니다. 기존 스냅샷은 유지합니다.`);
      }

      seen.add(subscription.platformId);
    }
  }
}

// 표 안의 가게, 메뉴, 쿠폰, 리뷰를 받은 내용으로 바꾼다.
// 번호가 겹치거나 가게가 없으면 예외를 던지고 기존 행은 그대로 둔다.
// 모르는 앱, 없는 가게를 가리키는 쿠폰, 없는 메뉴를 가리키는 리뷰 연결은 그 줄만 뺀다.
export function replaceSnapshot(
  database: DatabaseSync,
  snapshot: CollectedSnapshot,
): void {
  assertFits(snapshot);

  const storeIds = new Set(snapshot.restaurants.map((restaurant) => restaurant.id));
  const menuIds = new Set(
    snapshot.restaurants.flatMap((restaurant) => menusIn(restaurant).map((menu) => menu.id)),
  );
  const insertStore = database.prepare(`
    INSERT INTO stores (id, name, category, photo_url, distance_meters, is_test)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertStorePlatform = database.prepare(`
    INSERT INTO store_platforms (store_id, platform_id, rating, delivery_fee, min_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertTab = database.prepare(`
    INSERT INTO menu_tabs (store_id, id, name, sort_order) VALUES (?, ?, ?, ?)
  `);
  const insertMenu = database.prepare(`
    INSERT INTO menus (
      id, store_id, tab_id, name, description, photo_url,
      is_popular, popular_order, sort_order, price
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertGroup = database.prepare(`
    INSERT INTO menu_option_groups (
      menu_id, id, name, selection, required, max_select, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOption = database.prepare(`
    INSERT INTO menu_options (menu_id, group_id, id, name, price, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertCoupon = database.prepare(`
    INSERT INTO coupons (
      id, platform_id, store_id, title, discount_type, discount_value,
      applies_to, delivery_only, min_order, stackable_with_subscription,
      requires_subscription, stacks_with_coupons
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertReview = database.prepare(`
    INSERT INTO reviews (id, store_id, platform_id, rating, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertReviewMenu = database.prepare(`
    INSERT INTO review_menus (review_id, menu_id, quantity) VALUES (?, ?, ?)
  `);
  const insertSubscription = database.prepare(`
    INSERT INTO subscriptions (
      platform_id, name, monthly_fee, benefit_label,
      delivery_discount_type, delivery_discount_value, min_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  database.exec("BEGIN");

  try {
    if (snapshot.subscriptions) {
      database.exec("DELETE FROM subscriptions");
    }

    database.exec(`
      DELETE FROM review_menus;
      DELETE FROM reviews;
      DELETE FROM coupons;
      DELETE FROM menu_options;
      DELETE FROM menu_option_groups;
      DELETE FROM menus;
      DELETE FROM menu_tabs;
      DELETE FROM store_platforms;
      DELETE FROM stores;
    `);
    database.prepare(`
      INSERT INTO snapshot (id, location_label, address, captured_at)
      VALUES (1, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        location_label = excluded.location_label,
        address = excluded.address,
        captured_at = excluded.captured_at
    `).run(snapshot.locationLabel, snapshot.address, snapshot.capturedAt);

    for (const restaurant of snapshot.restaurants) {
      insertStore.run(
        restaurant.id,
        restaurant.name,
        restaurant.category,
        restaurant.photoUrl,
        restaurant.distanceMeters,
        restaurant.isTest ? 1 : 0,
      );

      const seenPlatforms = new Set<PlatformId>();

      for (const platformId of [
        ...Object.keys(restaurant.ratings),
        ...Object.keys(restaurant.delivery),
      ]) {
        if (!isPlatformId(platformId) || seenPlatforms.has(platformId)) {
          continue;
        }

        seenPlatforms.add(platformId);
        const delivery = restaurant.delivery[platformId];
        insertStorePlatform.run(
          restaurant.id,
          platformId,
          restaurant.ratings[platformId] ?? null,
          delivery?.fee ?? null,
          delivery?.minOrder ?? null,
        );
      }

      restaurant.tabs.forEach((tab, index) => {
        insertTab.run(restaurant.id, tab.id, tab.name, index);
      });

      for (const menu of menusIn(restaurant)) {
        const tab = restaurant.tabs.find((item) =>
          item.menus.some((itemMenu) => itemMenu.id === menu.id),
        );
        const popularOrder = restaurant.popularMenus.findIndex(
          (item) => item.id === menu.id,
        );
        const sortOrder = tab
          ? tab.menus.findIndex((item) => item.id === menu.id)
          : 0;

        insertMenu.run(
          menu.id,
          restaurant.id,
          tab?.id ?? null,
          menu.name,
          menu.description,
          menu.photoUrl,
          popularOrder >= 0 ? 1 : 0,
          popularOrder >= 0 ? popularOrder : null,
          sortOrder,
          menu.price,
        );

        menu.optionGroups.forEach((group, groupIndex) => {
          insertGroup.run(
            menu.id,
            group.id,
            group.name,
            group.selection,
            group.required ? 1 : 0,
            group.maxSelect ?? null,
            groupIndex,
          );

          group.options.forEach((option, optionIndex) => {
            insertOption.run(
              menu.id,
              group.id,
              option.id,
              option.name,
              option.price,
              optionIndex,
            );
          });
        });
      }

      for (const coupon of restaurant.coupons) {
        writeCoupon(insertCoupon, coupon, restaurant.id);
      }
    }

    for (const coupon of snapshot.appCoupons ?? []) {
      writeCoupon(insertCoupon, coupon, null);
    }

    for (const review of snapshot.reviews) {
      if (!storeIds.has(review.restaurantId) || !isPlatformId(review.platformId)) {
        continue;
      }

      insertReview.run(
        review.id,
        review.restaurantId,
        review.platformId,
        review.rating,
        review.content,
        review.createdAt,
      );

      for (const item of review.orderedMenus) {
        if (!menuIds.has(item.menuId)) {
          continue;
        }

        insertReviewMenu.run(review.id, item.menuId, item.quantity);
      }
    }

    for (const subscription of snapshot.subscriptions ?? []) {
      if (!isPlatformId(subscription.platformId)) {
        continue;
      }

      insertSubscription.run(
        subscription.platformId,
        subscription.name,
        subscription.monthlyFee,
        subscription.benefitLabel,
        subscription.deliveryDiscountType,
        subscription.deliveryDiscountValue,
        subscription.minOrder,
      );
    }

    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

function writeCoupon(
  insertCoupon: { run: (...values: (string | number | null)[]) => unknown },
  coupon: Coupon,
  storeId: number | null,
): void {
  if (
    !isPlatformId(coupon.platformId) ||
    (coupon.discountType !== "amount" && coupon.discountType !== "percent")
  ) {
    return;
  }

  insertCoupon.run(
    coupon.id,
    coupon.platformId,
    storeId,
    coupon.title,
    coupon.discountType,
    coupon.discountValue,
    coupon.appliesTo ?? null,
    coupon.deliveryOnly ? 1 : 0,
    coupon.minOrder ?? null,
    coupon.stackableWithSubscription === false ? 0 : null,
    coupon.requiresSubscription ? 1 : null,
    coupon.stacksWithCoupons ? 1 : null,
  );
}
