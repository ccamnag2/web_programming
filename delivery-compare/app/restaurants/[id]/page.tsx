import Link from "next/link";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import MenuTabs from "@/components/MenuTabs";
import RestaurantPhoto from "@/components/RestaurantPhoto";
import { getAverageRating, getRestaurant } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

type RestaurantPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RestaurantPage({ params }: RestaurantPageProps) {
  const { id } = await params;
  const restaurant = /^\d+$/.test(id) ? getRestaurant(Number(id)) : undefined;

  if (!restaurant) {
    notFound();
  }

  const rating = getAverageRating(restaurant);

  return (
    <main className="space-y-6">
      <nav>
        <BackButton />
      </nav>

      <header className="space-y-1">
        <div className="pb-2">
          <div className="aspect-video overflow-hidden rounded-lg">
            <RestaurantPhoto restaurant={restaurant} />
          </div>
        </div>
        <h1 className="text-2xl font-bold">{restaurant.name}</h1>
        <div className="flex items-center gap-3">
          <p className="font-bold">
            {rating === null ? "평점 없음" : `★ ${rating.toFixed(1)}`}
          </p>
          <Link
            href={`/restaurants/${restaurant.id}/reviews`}
            className="rounded-full border border-gray-400 px-3 py-1 text-sm"
          >
            종합 리뷰 &gt;
          </Link>
        </div>
        <p className="text-sm text-gray-600">{restaurant.category}</p>
      </header>

      <section aria-labelledby="popular-heading" className="space-y-2">
        <h2 id="popular-heading" className="text-lg font-bold">
          인기 메뉴
        </h2>
        {restaurant.popularMenus.length === 0 ? (
          <p className="text-gray-500">없음</p>
        ) : (
          <ul className="flex gap-3 overflow-x-auto pb-2">
            {restaurant.popularMenus.map((menu) => (
              <li key={menu.id} className="w-36 shrink-0">
                <Link
                  href={`/restaurants/${restaurant.id}/menus/${menu.id}`}
                  className="block h-full rounded-lg border border-gray-300 p-3"
                >
                  {menu.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {restaurant.tabs.length === 0 ? (
        <p className="text-gray-500">없음</p>
      ) : (
        <>
          <MenuTabs
            tabs={restaurant.tabs.map((tab) => ({ id: tab.id, name: tab.name }))}
          />

          {restaurant.tabs.map((tab) => (
            <section
              key={tab.id}
              id={`tab-${tab.id}`}
              aria-labelledby={`tab-${tab.id}-heading`}
              className="scroll-mt-16 space-y-2"
            >
              <h2 id={`tab-${tab.id}-heading`} className="text-lg font-bold">
                {tab.name}
              </h2>
              {tab.menus.length === 0 ? (
                <p className="text-gray-500">없음</p>
              ) : (
                <ul className="space-y-2">
                  {tab.menus.map((menu) => (
                    <li key={menu.id}>
                      <Link
                        href={`/restaurants/${restaurant.id}/menus/${menu.id}`}
                        className="block rounded-lg border border-gray-300 p-3"
                      >
                        {menu.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </>
      )}
    </main>
  );
}
