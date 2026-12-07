import Link from "next/link";
import RestaurantCard from "@/components/RestaurantCard";
import SearchBar from "@/components/SearchBar";
import { searchRestaurants } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const restaurants = searchRestaurants(query);

  return (
    <main className="space-y-6">
      <nav>
        <Link href="/" className="text-sm text-gray-600 underline">
          처음으로
        </Link>
      </nav>
      <SearchBar query={query} />
      <section aria-live="polite" className="space-y-3">
        <h1 className="text-lg font-bold">
          {query ? `‘${query}’ 검색 결과` : "검색 결과"}
        </h1>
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
