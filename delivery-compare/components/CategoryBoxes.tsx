import Link from "next/link";
import { categories } from "@/lib/categories";

export default function CategoryBoxes() {
  return (
    <nav aria-label="메뉴 분류">
      <ul className="grid grid-cols-5 gap-2">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/search?category=${encodeURIComponent(category.name)}`}
              className="flex h-16 items-center justify-center rounded-2xl border border-[#b5b5b5] bg-white text-sm font-bold"
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
