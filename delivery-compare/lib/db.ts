import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seedDatabase } from "@/lib/seed";

// 표 정의를 바꿀 때만 번호를 올린다. 번호가 다르면 파일을 지우고 코드의 스냅샷으로 다시 채운다.
// 7: 쿠팡이츠 배달비 4,000원을 비교용으로 넣는다. 최소 주문은 비운다.
// 가게, 리뷰, 쿠폰처럼 내용만 바뀔 때는 번호를 올리지 않고 replaceSnapshot으로 행만 바꾼다.
const SCHEMA_VERSION = 7;

const globalForDb = globalThis as unknown as { deliveryDb?: DatabaseSync };

function databasePath(): string {
  return path.join(process.cwd(), "data", "delivery.sqlite");
}

function createDatabase(file: string): DatabaseSync {
  const database = new DatabaseSync(file);
  database.exec("PRAGMA foreign_keys = ON");
  database.exec(`
    CREATE TABLE snapshot (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      location_label TEXT NOT NULL,
      address TEXT NOT NULL,
      captured_at TEXT NOT NULL
    );

    CREATE TABLE platforms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL
    );

    CREATE TABLE subscriptions (
      platform_id TEXT PRIMARY KEY REFERENCES platforms(id),
      name TEXT NOT NULL,
      monthly_fee INTEGER NOT NULL,
      benefit_label TEXT NOT NULL,
      delivery_discount_type TEXT NOT NULL,
      delivery_discount_value INTEGER NOT NULL,
      min_order INTEGER NOT NULL
    );

    CREATE TABLE stores (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      photo_url TEXT,
      distance_meters INTEGER NOT NULL,
      is_test INTEGER NOT NULL
    );

    CREATE TABLE store_platforms (
      store_id INTEGER NOT NULL REFERENCES stores(id),
      platform_id TEXT NOT NULL REFERENCES platforms(id),
      rating REAL,
      delivery_fee INTEGER,
      min_order INTEGER,
      PRIMARY KEY (store_id, platform_id)
    );

    CREATE TABLE menu_tabs (
      store_id INTEGER NOT NULL REFERENCES stores(id),
      id INTEGER NOT NULL,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      PRIMARY KEY (store_id, id)
    );

    CREATE TABLE menus (
      id INTEGER PRIMARY KEY,
      store_id INTEGER NOT NULL REFERENCES stores(id),
      tab_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      photo_url TEXT,
      is_popular INTEGER NOT NULL,
      popular_order INTEGER,
      sort_order INTEGER NOT NULL,
      price INTEGER,
      FOREIGN KEY (store_id, tab_id) REFERENCES menu_tabs(store_id, id)
    );

    CREATE TABLE menu_option_groups (
      menu_id INTEGER NOT NULL REFERENCES menus(id),
      id INTEGER NOT NULL,
      name TEXT NOT NULL,
      selection TEXT NOT NULL,
      required INTEGER NOT NULL,
      max_select INTEGER,
      sort_order INTEGER NOT NULL,
      PRIMARY KEY (menu_id, id)
    );

    CREATE TABLE menu_options (
      menu_id INTEGER NOT NULL,
      group_id INTEGER NOT NULL,
      id INTEGER NOT NULL,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      sort_order INTEGER NOT NULL,
      PRIMARY KEY (menu_id, group_id, id),
      FOREIGN KEY (menu_id, group_id) REFERENCES menu_option_groups(menu_id, id)
    );

    CREATE TABLE coupons (
      id INTEGER PRIMARY KEY,
      platform_id TEXT NOT NULL REFERENCES platforms(id),
      store_id INTEGER REFERENCES stores(id),
      title TEXT NOT NULL,
      discount_type TEXT NOT NULL,
      discount_value INTEGER NOT NULL,
      applies_to TEXT,
      delivery_only INTEGER NOT NULL,
      min_order INTEGER,
      stackable_with_subscription INTEGER,
      requires_subscription INTEGER,
      stacks_with_coupons INTEGER
    );

    CREATE TABLE reviews (
      id INTEGER PRIMARY KEY,
      store_id INTEGER NOT NULL REFERENCES stores(id),
      platform_id TEXT NOT NULL REFERENCES platforms(id),
      rating INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE review_menus (
      review_id INTEGER NOT NULL REFERENCES reviews(id),
      menu_id INTEGER NOT NULL REFERENCES menus(id),
      quantity INTEGER NOT NULL,
      PRIMARY KEY (review_id, menu_id)
    );
  `);
  seedDatabase(database);
  database.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  return database;
}

function openDatabase(): DatabaseSync {
  const file = databasePath();
  mkdirSync(path.dirname(file), { recursive: true });

  let database = new DatabaseSync(file);
  const version = database.prepare("PRAGMA user_version").get() as { user_version: number } | undefined;

  if (version?.user_version !== SCHEMA_VERSION) {
    database.close();
    rmSync(file, { force: true });
    database = createDatabase(file);
  } else {
    database.exec("PRAGMA foreign_keys = ON");
  }

  return database;
}

// 서버에서만 연다. 개발 서버가 모듈을 다시 불러도 연결은 하나다.
export function getDb(): DatabaseSync {
  const current = globalForDb.deliveryDb;

  if (current) {
    const row = current.prepare("PRAGMA user_version").get() as { user_version: number } | undefined;

    if (row?.user_version === SCHEMA_VERSION) {
      return current;
    }

    current.close();
    globalForDb.deliveryDb = undefined;
  }

  globalForDb.deliveryDb = openDatabase();
  return globalForDb.deliveryDb;
}
