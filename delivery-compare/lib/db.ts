import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { platforms } from "@/lib/platforms";

// 표가 없을 때만 빈 표를 만든다. 가게, 리뷰, 쿠폰, 구독은 코드에 없고 파일 안의 행만 읽는다.
const SCHEMA_VERSION = 7;

const globalForDb = globalThis as unknown as { deliveryDb?: DatabaseSync };

function databasePath(): string {
  return path.join(process.cwd(), "data", "delivery.sqlite");
}

function createDatabase(database: DatabaseSync): DatabaseSync {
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

  const insertPlatform = database.prepare(
    "INSERT INTO platforms (id, name) VALUES (?, ?)",
  );

  for (const platform of platforms) {
    insertPlatform.run(platform.id, platform.name);
  }

  database.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  return database;
}

function openDatabase(): DatabaseSync {
  const file = databasePath();
  mkdirSync(path.dirname(file), { recursive: true });

  const database = new DatabaseSync(file);
  database.exec("PRAGMA foreign_keys = ON");

  const storesTable = database.prepare(
    "SELECT 1 AS ok FROM sqlite_master WHERE type = 'table' AND name = 'stores'",
  ).get();

  if (!storesTable) {
    return createDatabase(database);
  }

  return database;
}

// 서버에서만 연다. 개발 서버가 모듈을 다시 불러도 연결은 하나다.
// 이미 연 파일은 지우지 않는다. 가게 내용은 이 파일에만 있다.
export function getDb(): DatabaseSync {
  if (!globalForDb.deliveryDb) {
    globalForDb.deliveryDb = openDatabase();
  }

  return globalForDb.deliveryDb;
}
