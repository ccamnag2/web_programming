type SearchBarProps = {
  query?: string;
};

export default function SearchBar({ query = "" }: SearchBarProps) {
  return (
    <form action="/search" method="get" role="search" className="flex gap-2">
      <label htmlFor="q" className="sr-only">
        음식점 또는 메뉴 검색
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={query}
        placeholder="음식점이나 메뉴를 검색하세요"
        className="min-w-0 flex-1 rounded-full border border-gray-400 px-4 py-3"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-full border border-gray-900 bg-gray-900 px-5 py-3 text-white"
      >
        검색
      </button>
    </form>
  );
}
