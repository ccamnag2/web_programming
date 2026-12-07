import type { Coupon } from "@/lib/coupons";
import { getDb } from "@/lib/db";
import type { PlatformId } from "@/lib/platforms";
import {
  sortReviews,
  type Review,
  type ReviewSort,
} from "@/lib/reviews";
import type {
  Menu,
  MenuOption,
  MenuOptionGroup,
  MenuTab,
  PlatformDelivery,
  Restaurant,
} from "@/lib/restaurants";
import type { Subscription } from "@/lib/subscriptions";

export type Snapshot = {
  locationLabel: string;
  address: string;
  capturedAt: string;
};

export type CollectedCoupon = {
  coupon: Coupon;
  restaurantName: string;
};

type StoreRow = {
  id: number;
  name: string;
  category: string;
  photo_url: string | null;
  distance_meters: number;
};

type MenuRow = {
  id: number;
  tab_id: number | null;
  name: string;
  description: string | null;
  photo_url: string | null;
  is_popular: number;
  popular_order: number | null;
  sort_order: number;
  price: number | null;
};

type GroupRow = {
  menu_id: number;
  id: number;
  name: string;
  selection: "single" | "multiple";
  required: number;
  max_select: number | null;
  sort_order: number;
};

type OptionRow = {
  menu_id: number;
  group_id: number;
  id: number;
  name: string;
  price: number;
  sort_order: number;
};

type CouponRow = {
  id: number;
  platform_id: PlatformId;
  store_id: number | null;
  title: string;
  discount_type: "amount" | "percent";
  discount_value: number;
  applies_to: "menu" | "menuAndDelivery" | null;
  delivery_only: number;
  min_order: number | null;
  stackable_with_subscription: number | null;
  requires_subscription: number | null;
  stacks_with_coupons: number | null;
  store_name: string | null;
};

function couponFrom(row: CouponRow): Coupon {
  const coupon: Coupon = {
    id: row.id,
    platformId: row.platform_id,
    title: row.title,
    discountType: row.discount_type,
    discountValue: row.discount_value,
  };

  if (row.applies_to) {
    coupon.appliesTo = row.applies_to;
  }

  if (row.delivery_only === 1) {
    coupon.deliveryOnly = true;
  }

  if (row.min_order !== null) {
    coupon.minOrder = row.min_order;
  }

  if (row.stackable_with_subscription === 0) {
    coupon.stackableWithSubscription = false;
  }

  if (row.requires_subscription === 1) {
    coupon.requiresSubscription = true;
  }

  if (row.stacks_with_coupons === 1) {
    coupon.stacksWithCoupons = true;
  }

  return coupon;
}

function loadRestaurant(id: number): Restaurant | undefined {
  const database = getDb();
  const store = database.prepare(`
    SELECT id, name, category, photo_url, distance_meters
    FROM stores
    WHERE id = ?
  `).get(id) as StoreRow | undefined;

  if (!store) {
    return undefined;
  }

  const platformRows = database.prepare(`
    SELECT platform_id, rating, delivery_fee, min_order
    FROM store_platforms
    WHERE store_id = ?
  `).all(id) as {
    platform_id: PlatformId;
    rating: number | null;
    delivery_fee: number | null;
    min_order: number | null;
  }[];
  const ratings: Restaurant["ratings"] = {};
  const delivery: Restaurant["delivery"] = {};

  for (const row of platformRows) {
    if (row.rating !== null) {
      ratings[row.platform_id] = row.rating;
    }

    if (row.delivery_fee !== null && !delivery[row.platform_id]) {
      const fee: PlatformDelivery = { fee: row.delivery_fee };

      if (row.min_order !== null) {
        fee.minOrder = row.min_order;
      }

      delivery[row.platform_id] = fee;
    }
  }

  const tabRows = database.prepare(`
    SELECT id, name
    FROM menu_tabs
    WHERE store_id = ?
    ORDER BY sort_order
  `).all(id) as { id: number; name: string }[];
  const menuRows = database.prepare(`
    SELECT id, tab_id, name, description, photo_url, is_popular, popular_order, sort_order, price
    FROM menus
    WHERE store_id = ?
    ORDER BY sort_order, id
  `).all(id) as MenuRow[];
  const menuIds = menuRows.map((row) => row.id);
  const groupRows = menuIds.length === 0
    ? []
    : database.prepare(`
        SELECT menu_id, id, name, selection, required, max_select, sort_order
        FROM menu_option_groups
        WHERE menu_id IN (${menuIds.map(() => "?").join(",")})
        ORDER BY sort_order, id
      `).all(...menuIds) as GroupRow[];
  const optionRows = menuIds.length === 0
    ? []
    : database.prepare(`
        SELECT menu_id, group_id, id, name, price, sort_order
        FROM menu_options
        WHERE menu_id IN (${menuIds.map(() => "?").join(",")})
        ORDER BY sort_order, id
      `).all(...menuIds) as OptionRow[];
  const couponRows = database.prepare(`
    SELECT
      id, platform_id, store_id, title, discount_type, discount_value,
      applies_to, delivery_only, min_order, stackable_with_subscription,
      requires_subscription, stacks_with_coupons,
      NULL AS store_name
    FROM coupons
    WHERE store_id = ?
    ORDER BY id
  `).all(id) as CouponRow[];

  const optionsByGroup = new Map<string, MenuOption[]>();

  for (const row of optionRows) {
    const key = `${row.menu_id}:${row.group_id}`;
    const options = optionsByGroup.get(key) ?? [];
    options.push({ id: row.id, name: row.name, price: row.price });
    optionsByGroup.set(key, options);
  }

  const groupsByMenu = new Map<number, MenuOptionGroup[]>();

  for (const row of groupRows) {
    const groups = groupsByMenu.get(row.menu_id) ?? [];
    const group: MenuOptionGroup = {
      id: row.id,
      name: row.name,
      selection: row.selection,
      required: row.required === 1,
      options: optionsByGroup.get(`${row.menu_id}:${row.id}`) ?? [],
    };

    if (row.max_select !== null) {
      group.maxSelect = row.max_select;
    }

    groups.push(group);
    groupsByMenu.set(row.menu_id, groups);
  }

  const menus = new Map<number, Menu>();

  for (const row of menuRows) {
    menus.set(row.id, {
      id: row.id,
      name: row.name,
      description: row.description,
      photoUrl: row.photo_url,
      price: row.price,
      optionGroups: groupsByMenu.get(row.id) ?? [],
    });
  }

  const tabs: MenuTab[] = tabRows.map((tab) => ({
    id: tab.id,
    name: tab.name,
    menus: menuRows
      .filter((row) => row.tab_id === tab.id)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((row) => menus.get(row.id)!),
  }));
  const popularMenus = menuRows
    .filter((row) => row.is_popular === 1)
    .sort((a, b) => (a.popular_order ?? 0) - (b.popular_order ?? 0))
    .map((row) => menus.get(row.id)!);

  return {
    id: store.id,
    name: store.name,
    category: store.category,
    photoUrl: store.photo_url,
    distanceMeters: store.distance_meters,
    ratings,
    delivery,
    coupons: couponRows.map(couponFrom),
    popularMenus,
    tabs,
  };
}

export function getSnapshot(): Snapshot {
  const row = getDb().prepare(`
    SELECT location_label, address, captured_at
    FROM snapshot
    WHERE id = 1
  `).get() as
    | { location_label: string; address: string; captured_at: string }
    | undefined;

  if (!row) {
    return {
      locationLabel: "등록된 기준 위치가 없습니다",
      address: "",
      capturedAt: "",
    };
  }

  return {
    locationLabel: row.location_label,
    address: row.address,
    capturedAt: row.captured_at,
  };
}

export function getSubscriptions(): Subscription[] {
  const rows = getDb().prepare(`
    SELECT
      platform_id, name, monthly_fee, benefit_label,
      delivery_discount_type, delivery_discount_value, min_order
    FROM subscriptions
  `).all() as {
    platform_id: PlatformId;
    name: string;
    monthly_fee: number;
    benefit_label: string;
    delivery_discount_type: Subscription["deliveryDiscountType"];
    delivery_discount_value: number;
    min_order: number;
  }[];

  return rows.map((row) => ({
    platformId: row.platform_id,
    name: row.name,
    monthlyFee: row.monthly_fee,
    benefitLabel: row.benefit_label,
    deliveryDiscountType: row.delivery_discount_type,
    deliveryDiscountValue: row.delivery_discount_value,
    minOrder: row.min_order,
  }));
}

export function searchRestaurants(query: string): Restaurant[] {
  const database = getDb();
  const testIds = database.prepare(`
    SELECT id FROM stores WHERE is_test = 1 ORDER BY id
  `).all() as { id: number }[];
  const storeIds = database.prepare(`
    SELECT id FROM stores WHERE is_test = 0 ORDER BY id
  `).all() as { id: number }[];
  const keyword = query.trim();
  const matched = storeIds
    .map((row) => loadRestaurant(row.id))
    .filter((restaurant): restaurant is Restaurant => restaurant !== undefined)
    .filter((restaurant) =>
      keyword === "" ||
      restaurant.name.includes(keyword) ||
      restaurant.category.includes(keyword),
    );
  const tests = testIds
    .map((row) => loadRestaurant(row.id))
    .filter((restaurant): restaurant is Restaurant => restaurant !== undefined);

  return [...tests, ...matched];
}

export function getRestaurant(id: number): Restaurant | undefined {
  return loadRestaurant(id);
}

// is_test 가게 쿠폰은 빼다. 가게가 없는 앱 전체 쿠폰은 남긴다.
export function getCollectedCoupons(): CollectedCoupon[] {
  const rows = getDb().prepare(`
    SELECT
      coupons.id, coupons.platform_id, coupons.store_id, coupons.title,
      coupons.discount_type, coupons.discount_value, coupons.applies_to,
      coupons.delivery_only, coupons.min_order, coupons.stackable_with_subscription,
      coupons.requires_subscription, coupons.stacks_with_coupons,
      stores.name AS store_name
    FROM coupons
    LEFT JOIN stores ON stores.id = coupons.store_id
    WHERE coupons.store_id IS NULL OR stores.is_test = 0
    ORDER BY coupons.id
  `).all() as CouponRow[];

  return rows.map((row) => ({
    coupon: couponFrom(row),
    restaurantName: row.store_name ?? "전체 매장",
  }));
}

export function getReviews(
  restaurantId: number,
  sort: ReviewSort,
  menuId?: number,
): Review[] {
  const database = getDb();
  const reviewRows = database.prepare(`
    SELECT id, store_id, platform_id, rating, content, created_at
    FROM reviews
    WHERE store_id = ?
  `).all(restaurantId) as {
    id: number;
    store_id: number;
    platform_id: PlatformId;
    rating: number;
    content: string;
    created_at: string;
  }[];

  if (reviewRows.length === 0) {
    return [];
  }

  const ordered = database.prepare(`
    SELECT review_id, menu_id, quantity
    FROM review_menus
    WHERE review_id IN (${reviewRows.map(() => "?").join(",")})
  `).all(...reviewRows.map((row) => row.id)) as {
    review_id: number;
    menu_id: number;
    quantity: number;
  }[];
  const menusByReview = new Map<number, Review["orderedMenus"]>();

  for (const row of ordered) {
    const items = menusByReview.get(row.review_id) ?? [];
    items.push({ menuId: row.menu_id, quantity: row.quantity });
    menusByReview.set(row.review_id, items);
  }

  const list = reviewRows
    .map((row) => ({
      id: row.id,
      restaurantId: row.store_id,
      orderedMenus: menusByReview.get(row.id) ?? [],
      platformId: row.platform_id,
      rating: row.rating,
      content: row.content,
      createdAt: row.created_at,
    }))
    .filter((review) =>
      menuId === undefined ||
      review.orderedMenus.some((item) => item.menuId === menuId),
    );

  return sortReviews(list, sort);
}
