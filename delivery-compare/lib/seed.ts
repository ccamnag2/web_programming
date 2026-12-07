import type { DatabaseSync } from "node:sqlite";
import { platforms } from "@/lib/platforms";
import { replaceSnapshot } from "@/lib/replace-snapshot";
import { seedReviews } from "@/lib/reviews";
import { seedRestaurants } from "@/lib/restaurants";
import { subscriptions } from "@/lib/subscriptions";

// 빈 데이터베이스에 앱 목록과 지금 코드의 스냅샷을 넣는다.
// 이후 수집이나 API 응답은 replaceSnapshot으로 내용만 바꾼다.
export function seedDatabase(database: DatabaseSync): void {
  const insertPlatform = database.prepare(
    "INSERT INTO platforms (id, name) VALUES (?, ?)",
  );

  for (const platform of platforms) {
    insertPlatform.run(platform.id, platform.name);
  }

  replaceSnapshot(database, {
    locationLabel: "경기도 오산시 한신대학교 정문",
    address: "양산동 400",
    capturedAt: "2026-12-07 21:00",
    restaurants: seedRestaurants,
    reviews: seedReviews,
    subscriptions,
  });
}
