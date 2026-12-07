import Link from "next/link";
import RestaurantCard from "@/components/RestaurantCard";
import SearchBar from "@/components/SearchBar";
import { findCategory } from "@/lib/categories";
import { searchRestaurants } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    category?: string | string[];
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q, category } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const categoryName = findCategory(
    (Array.isArray(category) ? category[0] : category)?.trim(),
  );
  const matched = searchRestaurants(query);
  const restaurants = categoryName
    ? matched.filter((restaurant) => restaurant.category === categoryName)
    : matched;
  const heading = categoryName
    ? query
      ? `${categoryName} · ‘${query}’`
      : categoryName
    : query
      ? `‘${query}’ 검색 결과`
      : "검색 결과";

  return (
    <main className="space-y-6">
      <nav>
        <Link href="/" className="text-sm text-gray-500">
          처음으로
        </Link>
      </nav>
      <SearchBar query={query} />
      <section aria-live="polite" className="space-y-3">
        <h1 className="text-lg font-bold">{heading}</h1>
        {restaurants.length === 0 ? (
          <p className="text-gray-500">음식점이 없습니다</p>
        ) : (
          <ul className="space-y-2">
            {restaurants.map((restaurant) => (
              <li key={restaurant.id}>
                <RestaurantCard restaurant={restaurant} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
